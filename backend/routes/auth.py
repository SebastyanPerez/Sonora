import os
import re
import uuid
import bcrypt
from flask import Blueprint, g, jsonify, make_response, request, send_from_directory
from sqlalchemy import func, select

from models import LikedSong, Playlist, User, UserPreference
from services.db_service import (
    create_access_token,
    db_error_response,
    get_db_session,
    is_db_ready,
    require_auth,
)
from services.validation import (
    SlidingWindowRateLimiter,
    clamp_str,
    detect_image_extension,
    get_json_dict,
    sanitize_banner_value,
    sanitize_http_url,
)

auth_bp = Blueprint("auth", __name__)

UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))
MAX_MEDIA_BYTES = 4 * 1024 * 1024  # 4 MB
_SAFE_UPLOAD_FILENAME_RE = re.compile(r"^[a-f0-9]{32}\.(png|jpg|webp|gif)$")

# Hash dummy precalculado para igualar el costo de bcrypt cuando el correo no existe
_DUMMY_BCRYPT_HASH = bcrypt.hashpw(b"sonora-dummy-timing-guard", bcrypt.gensalt())
_auth_rate_limiter = SlidingWindowRateLimiter(max_requests=15, window_seconds=60)


def _client_rate_key(scope: str, identifier: str = "") -> str:
    ip = (request.remote_addr or "local").strip()
    return f"{scope}:{ip}:{identifier}"


def _build_auth_payload(session, user: User, issue_token: bool = True) -> dict:
    pref = session.get(UserPreference, user.id)
    if not pref:
        pref = UserPreference(user_id=user.id, favorite_genres=[], onboarding_completed=False)
        session.add(pref)
        session.flush()

    liked_count = session.scalar(
        select(func.count()).select_from(LikedSong).where(LikedSong.user_id == user.id)
    ) or 0
    playlists_count = session.scalar(
        select(func.count()).select_from(Playlist).where(Playlist.user_id == user.id)
    ) or 0

    payload = {
        "user": user.to_dict(),
        "preferences": pref.to_dict(),
        "stats": {
            "liked_tracks": liked_count,
            "playlists": playlists_count,
        },
    }
    if issue_token:
        payload["access_token"] = create_access_token(user.id, user.email)
    return payload


@auth_bp.route("/auth/register", methods=["POST"])
def register():
    ready, _ = is_db_ready()
    if not ready:
        return jsonify({"error": "Servicio de base de datos temporalmente no disponible."}), 503

    data = get_json_dict()
    if data is None:
        return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

    email = clamp_str(data.get("email"), 255).lower()
    password = data.get("password") if isinstance(data.get("password"), str) else ""
    full_name = clamp_str(data.get("full_name"), 120) or None

    allowed, retry_after = _auth_rate_limiter.is_allowed(_client_rate_key("register"))
    if not allowed:
        return (
            jsonify({"error": "Demasiados intentos de registro. Intenta nuevamente en unos segundos."}),
            429,
            {"Retry-After": str(retry_after)},
        )

    if not email or "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Ingresa un correo electrónico válido."}), 400
    pw_bytes = password.encode("utf-8")
    if len(password) < 6:
        return jsonify({"error": "La contraseña debe tener al menos 6 caracteres."}), 400
    if len(pw_bytes) > 72 or b"\x00" in pw_bytes:
        return jsonify({"error": "La contraseña no puede superar 72 bytes ni contener caracteres nulos."}), 400

    try:
        with get_db_session() as session:
            existing = session.scalar(select(User).where(User.email == email))
            if existing:
                return jsonify({"error": "Ya existe una cuenta registrada con ese correo."}), 409

            pw_hash = bcrypt.hashpw(pw_bytes, bcrypt.gensalt()).decode("utf-8")
            default_name = (full_name or email.split("@")[0])[:120]
            default_avatar = f"https://api.dicebear.com/7.x/avataaars/svg?seed={email}"

            user = User(
                email=email,
                password_hash=pw_hash,
                full_name=default_name,
                avatar_url=default_avatar,
            )
            session.add(user)
            session.flush()

            pref = UserPreference(
                user_id=user.id,
                favorite_genres=[],
                onboarding_completed=False,
            )
            session.add(pref)
            session.flush()

            payload = _build_auth_payload(session, user, issue_token=True)
            return jsonify(payload), 201
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/auth/login", methods=["POST"])
def login():
    ready, _ = is_db_ready()
    if not ready:
        return jsonify({"error": "Servicio de base de datos temporalmente no disponible."}), 503

    data = get_json_dict()
    if data is None:
        return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

    email = clamp_str(data.get("email"), 255).lower()
    password = data.get("password") if isinstance(data.get("password"), str) else ""

    allowed, retry_after = _auth_rate_limiter.is_allowed(_client_rate_key("login", email))
    if not allowed:
        return (
            jsonify({"error": "Demasiados intentos de inicio de sesión. Espera unos segundos."}),
            429,
            {"Retry-After": str(retry_after)},
        )

    if not email or not password:
        return jsonify({"error": "Ingresa tu correo y contraseña."}), 400

    pw_bytes = password.encode("utf-8")
    # Validar tope de bcrypt 5.1.0 ANTES de consultar/comparar para evitar 500 y enumeración
    if len(pw_bytes) > 72 or b"\x00" in pw_bytes:
        bcrypt.checkpw(b"invalid-length-guard", _DUMMY_BCRYPT_HASH)
        return jsonify({"error": "Correo o contraseña incorrectos."}), 401

    try:
        with get_db_session() as session:
            user = session.scalar(select(User).where(User.email == email))
            target_hash = user.password_hash.encode("utf-8") if user else _DUMMY_BCRYPT_HASH
            password_ok = bcrypt.checkpw(pw_bytes, target_hash)
            if not user or not password_ok:
                return jsonify({"error": "Correo o contraseña incorrectos."}), 401

            payload = _build_auth_payload(session, user, issue_token=True)
            return jsonify(payload), 200
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/auth/me", methods=["GET"])
@require_auth
def me():
    try:
        with get_db_session() as session:
            user = session.get(User, g.user_id)
            if not user:
                return jsonify({"error": "Usuario no encontrado."}), 404
            payload = _build_auth_payload(session, user, issue_token=False)
            return jsonify(payload), 200
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/auth/profile", methods=["PUT"])
@require_auth
def update_profile():
    data = get_json_dict()
    if data is None:
        return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

    clean_avatar = None
    if "avatar_url" in data:
        ok_url, clean_avatar = sanitize_http_url(data.get("avatar_url"), allow_relative_covers=True)
        if not ok_url:
            return (
                jsonify({"error": "La URL del avatar debe empezar con http:// o https://."}),
                400,
            )

    clean_banner = None
    if "banner_url" in data:
        ok_banner, clean_banner = sanitize_banner_value(data.get("banner_url"))
        if not ok_banner:
            return (
                jsonify({"error": "El banner debe ser un preset válido o una URL http:// / https://."}),
                400,
            )

    try:
        with get_db_session() as session:
            user = session.get(User, g.user_id)
            if not user:
                return jsonify({"error": "Usuario no encontrado."}), 404

            if "full_name" in data:
                clean_name = clamp_str(data.get("full_name"), 120)
                user.full_name = clean_name or user.email.split("@")[0][:120]
            if "bio" in data:
                raw_bio = data.get("bio")
                user.bio = clamp_str(raw_bio, 160) if isinstance(raw_bio, str) else ""
            if clean_avatar is not None:
                user.avatar_url = clean_avatar
            if clean_banner is not None:
                user.banner_url = clean_banner

            session.flush()
            return jsonify({"user": user.to_dict()}), 200
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/auth/media", methods=["POST"])
@require_auth
def upload_profile_media():
    field = clamp_str(request.form.get("field"), 20).lower()
    if field not in ("avatar", "banner"):
        return jsonify({"error": "El campo 'field' debe ser 'avatar' o 'banner'."}), 400

    file_storage = request.files.get("file")
    if file_storage is None:
        return jsonify({"error": "Adjunta una imagen o GIF en el campo 'file'."}), 400

    raw_bytes = file_storage.read(MAX_MEDIA_BYTES + 1)
    if len(raw_bytes) == 0:
        return jsonify({"error": "El archivo está vacío."}), 400
    if len(raw_bytes) > MAX_MEDIA_BYTES:
        return jsonify({"error": "El archivo supera el límite máximo de 4 MB."}), 413

    ext = detect_image_extension(raw_bytes)
    if not ext:
        return (
            jsonify({"error": "Formato no soportado. Usa PNG, JPG, WEBP o GIF válido."}),
            400,
        )

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    try:
        with open(filepath, "wb") as fh:
            fh.write(raw_bytes)

        public_url = f"{request.host_url.rstrip('/')}/api/uploads/{filename}"
        with get_db_session() as session:
            user = session.get(User, g.user_id)
            if not user:
                return jsonify({"error": "Usuario no encontrado."}), 404

            if field == "avatar":
                user.avatar_url = public_url
            else:
                user.banner_url = public_url

            session.flush()
            return jsonify({"user": user.to_dict(), "url": public_url, "field": field}), 200
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/uploads/<filename>", methods=["GET"])
def serve_uploaded_media(filename: str):
    if not _SAFE_UPLOAD_FILENAME_RE.match(filename):
        return jsonify({"error": "Archivo no encontrado."}), 404

    if not os.path.isfile(os.path.join(UPLOAD_DIR, filename)):
        return jsonify({"error": "Archivo no encontrado."}), 404

    response = make_response(send_from_directory(UPLOAD_DIR, filename))
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Cache-Control"] = "public, max-age=86400"
    return response


@auth_bp.route("/user/preferences", methods=["GET", "POST"])
@require_auth
def user_preferences():
    try:
        with get_db_session() as session:
            pref = session.get(UserPreference, g.user_id)

            if request.method == "GET":
                if not pref:
                    return (
                        jsonify(
                            {
                                "user_id": str(g.user_id),
                                "favorite_genres": [],
                                "onboarding_completed": False,
                            }
                        ),
                        200,
                    )
                return jsonify(pref.to_dict()), 200

            data = get_json_dict()
            if data is None:
                return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

            raw_genres = data.get("favorite_genres", [])
            genres = (
                [clamp_str(item, 40) for item in raw_genres[:20] if isinstance(item, str) and item.strip()]
                if isinstance(raw_genres, list)
                else []
            )
            onboarding_completed = bool(data.get("onboarding_completed", True))

            if not pref:
                pref = UserPreference(
                    user_id=g.user_id,
                    favorite_genres=genres,
                    onboarding_completed=onboarding_completed,
                )
                session.add(pref)
            else:
                if isinstance(raw_genres, list):
                    pref.favorite_genres = genres
                pref.onboarding_completed = onboarding_completed

            session.flush()
            return jsonify(pref.to_dict()), 200
    except Exception as exc:
        return db_error_response(exc)
