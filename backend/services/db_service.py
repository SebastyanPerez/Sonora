import os
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from functools import wraps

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

DEFAULT_DB_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/musicapp"
JWT_SECRET = os.getenv("JWT_SECRET_KEY", "prowler-local-dev-secret-2026")
JWT_ALGORITHM = "HS256"
JWT_EXP_DAYS = 7

_engine = None
_SessionLocal = None
_db_ready = False
_db_error: str | None = None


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
        _engine = create_engine(
            db_url,
            pool_pre_ping=True,
            future=True,
        )
        with _engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        Base.metadata.create_all(bind=_engine)
        _SessionLocal = sessionmaker(bind=_engine, autoflush=False, autocommit=False, expire_on_commit=False)
        _db_ready = True
        _db_error = None
        print("[DB] Conectado a PostgreSQL y tablas verificadas correctamente.")
        return True, None
    except Exception as exc:
        _db_ready = False
        _db_error = str(exc)
        print(
            "\n[DB WARNING] No se pudo conectar a PostgreSQL.\n"
            f"  Detalle: {exc}\n"
            "  Revisa DATABASE_URL en backend/.env con tu usuario y contraseña de PostgreSQL.\n"
        )
        return False, _db_error


def is_db_ready() -> tuple[bool, str | None]:
    global _db_ready, _db_error
    if not _db_ready:
        return init_db()
    return _db_ready, _db_error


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
        ready, err = is_db_ready()
        if not ready:
            return (
                jsonify(
                    {
                        "error": "Base de datos PostgreSQL no disponible. Verifica tu contraseña en backend/.env (DATABASE_URL).",
                        "details": err,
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
    if isinstance(exc, OperationalError):
        return (
            jsonify(
                {
                    "error": "No se pudo conectar a PostgreSQL. Revisa DATABASE_URL en backend/.env.",
                    "details": str(exc),
                }
            ),
            503,
        )
    if isinstance(exc, SQLAlchemyError):
        return jsonify({"error": "Error en la consulta de base de datos.", "details": str(exc)}), 500
    return jsonify({"error": str(exc)}), 500
