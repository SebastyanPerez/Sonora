import logging
import os
import secrets
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from functools import wraps
from threading import Lock

import jwt
import psycopg
from dotenv import load_dotenv
from flask import g, jsonify, request
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.exc import OperationalError, SQLAlchemyError
from sqlalchemy.orm import sessionmaker

from models import Base

load_dotenv()

logger = logging.getLogger(__name__)

DEFAULT_DB_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/musicapp"
_INSECURE_JWT_PREFIXES = ("prowler-local-dev-secret", "change_me", "secret")


def _load_jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET_KEY", "").strip()
    is_placeholder = any(secret.lower().startswith(p) for p in _INSECURE_JWT_PREFIXES)
    if len(secret) >= 32 and not is_placeholder:
        return secret

    if os.getenv("FLASK_ENV", "").strip().lower() == "development":
        logger.warning(
            "[AUTH WARNING] JWT_SECRET_KEY ausente o débil; usando clave efímera solo para desarrollo."
        )
        return secrets.token_hex(32)

    raise RuntimeError(
        "JWT_SECRET_KEY ausente o insegura. Define una clave aleatoria de al menos 32 caracteres en backend/.env."
    )


JWT_SECRET = _load_jwt_secret()
JWT_ALGORITHM = "HS256"
JWT_EXP_DAYS = int(os.getenv("JWT_EXP_DAYS", "7"))

_engine = None
_SessionLocal = None
_db_ready = False
_db_error: str | None = None
_db_init_lock = Lock()


def _normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://") and "+psycopg" not in url:
        url = "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


def get_database_url() -> str:
    return _normalize_database_url(os.getenv("DATABASE_URL", DEFAULT_DB_URL))


def _ensure_postgres_database_exists(db_url: str) -> None:
    """Create the target PostgreSQL database automatically if it does not exist yet."""
    parsed = make_url(db_url)
    target_db = parsed.database
    if not target_db:
        return

    admin_conninfo = (
        f"host={parsed.host or 'localhost'} "
        f"port={parsed.port or 5432} "
        f"dbname=postgres "
        f"user={parsed.username or 'postgres'} "
        f"password={parsed.password or ''}"
    )

    with psycopg.connect(admin_conninfo, autocommit=True, connect_timeout=4) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (target_db,))
            exists = cur.fetchone() is not None
            if not exists:
                safe_name = target_db.replace('"', '""')
                cur.execute(f'CREATE DATABASE "{safe_name}" ENCODING \'UTF8\'')
                print(f"[DB] Base de datos PostgreSQL '{target_db}' creada automáticamente.")


def init_db() -> tuple[bool, str | None]:
    global _engine, _SessionLocal, _db_ready, _db_error
    db_url = get_database_url()

    try:
        _ensure_postgres_database_exists(db_url)
        if _engine is not None:
            _engine.dispose()
        _engine = create_engine(
            db_url,
            pool_pre_ping=True,
            future=True,
        )
        with _engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        Base.metadata.create_all(bind=_engine)
        # Migración idempotente de columnas nuevas en instalaciones existentes
        with _engine.begin() as conn:
            conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS bio VARCHAR(180)"))
            conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS banner_url TEXT"))
        _SessionLocal = sessionmaker(bind=_engine, autoflush=False, autocommit=False, expire_on_commit=False)
        _db_ready = True
        _db_error = None
        print("[DB] Conectado a PostgreSQL y tablas verificadas correctamente.")
        return True, None
    except Exception as exc:
        _db_ready = False
        _db_error = str(exc)
        logger.warning("[DB WARNING] No se pudo conectar a PostgreSQL: %s", exc)
        return False, _db_error


def is_db_ready() -> tuple[bool, str | None]:
    if _db_ready:
        return True, None
    with _db_init_lock:
        if _db_ready:
            return True, None
        return init_db()


@contextmanager
def get_db_session():
    ready, err = is_db_ready()
    if not ready or _SessionLocal is None:
        raise OperationalError(
            "PostgreSQL connection unavailable",
            params=None,
            orig=Exception(err or "No hay conexión a PostgreSQL. Revisa DATABASE_URL en backend/.env."),
        )
    session = _SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def create_access_token(user_id: uuid.UUID, email: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "email": email,
        "iat": now,
        "exp": now + timedelta(days=JWT_EXP_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.PyJWTError:
        return None


def extract_bearer_user_id() -> uuid.UUID | None:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header[len("Bearer ") :].strip()
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    try:
        return uuid.UUID(payload["sub"])
    except ValueError:
        return None


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        ready, _ = is_db_ready()
        if not ready:
            return (
                jsonify(
                    {
                        "error": "Base de datos temporalmente no disponible. Intenta de nuevo en unos segundos.",
                    }
                ),
                503,
            )

        user_id = extract_bearer_user_id()
        if not user_id:
            return jsonify({"error": "Sesión no válida o expirada. Inicia sesión nuevamente."}), 401
        g.user_id = user_id
        return fn(*args, **kwargs)

    return wrapper


def db_error_response(exc: Exception):
    error_id = uuid.uuid4().hex[:8]
    logger.exception("[API_ERROR %s] %s", error_id, exc)
    if isinstance(exc, OperationalError):
        return (
            jsonify(
                {
                    "error": "Servicio de base de datos temporalmente no disponible.",
                    "error_id": error_id,
                }
            ),
            503,
        )
    if isinstance(exc, SQLAlchemyError):
        return (
            jsonify(
                {
                    "error": "No se pudo completar la operación en base de datos.",
                    "error_id": error_id,
                }
            ),
            500,
        )
    return (
        jsonify(
            {
                "error": "Ocurrió un error interno inesperado.",
                "error_id": error_id,
            }
        ),
        500,
    )
