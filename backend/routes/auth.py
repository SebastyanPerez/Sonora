import bcrypt
from flask import Blueprint, g, jsonify, request
from sqlalchemy import func, select

from models import LikedSong, Playlist, User, UserPreference
from services.db_service import (
    create_access_token,
    db_error_response,
    get_db_session,
    is_db_ready,
    require_auth,
)

auth_bp = Blueprint("auth", __name__)


def _build_auth_payload(session, user: User) -> dict:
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

    token = create_access_token(user.id, user.email)
    return {
        "access_token": token,
        "user": user.to_dict(),
        "preferences": pref.to_dict(),
        "stats": {
            "liked_tracks": liked_count,
            "playlists": playlists_count,
        },
    }


@auth_bp.route("/auth/register", methods=["POST"])
def register():
    ready, err = is_db_ready()
    if not ready:
        return (
            jsonify(
                {
                    "error": "No hay conexión con PostgreSQL. Revisa tu contraseña en backend/.env (DATABASE_URL).",
                    "details": err,
                }
            ),
            503,
        )

    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    full_name = (data.get("full_name") or "").strip() or None

    if not email or "@" not in email:
        return jsonify({"error": "Ingresa un correo electrónico válido."}), 400
    if len(password) < 6:
        return jsonify({"error": "La contraseña debe tener al menos 6 caracteres."}), 400

    try:
        with get_db_session() as session:
            existing = session.scalar(select(User).where(User.email == email))
            if existing:
                return jsonify({"error": "Ya existe una cuenta registrada con ese correo."}), 409

            pw_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
            default_name = full_name or email.split("@")[0]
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

            payload = _build_auth_payload(session, user)
            return jsonify(payload), 201
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/auth/login", methods=["POST"])
def login():
    ready, err = is_db_ready()
    if not ready:
        return (
            jsonify(
                {
                    "error": "No hay conexión con PostgreSQL. Revisa tu contraseña en backend/.env (DATABASE_URL).",
                    "details": err,
                }
            ),
            503,
        )

    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Ingresa tu correo y contraseña."}), 400

    try:
        with get_db_session() as session:
            user = session.scalar(select(User).where(User.email == email))
            if not user or not bcrypt.checkpw(
                password.encode("utf-8"), user.password_hash.encode("utf-8")
            ):
                return jsonify({"error": "Correo o contraseña incorrectos."}), 401

            payload = _build_auth_payload(session, user)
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
            payload = _build_auth_payload(session, user)
            return jsonify(payload), 200
    except Exception as exc:
        return db_error_response(exc)


@auth_bp.route("/auth/profile", methods=["PUT"])
@require_auth
def update_profile():
    data = request.get_json(silent=True) or {}
    try:
        with get_db_session() as session:
            user = session.get(User, g.user_id)
            if not user:
                return jsonify({"error": "Usuario no encontrado."}), 404

            if "full_name" in data:
                clean_name = (data.get("full_name") or "").strip()
                user.full_name = clean_name or user.email.split("@")[0]
            if "avatar_url" in data:
                user.avatar_url = (data.get("avatar_url") or "").strip()

            session.flush()
            return jsonify({"user": user.to_dict()}), 200
    except Exception as exc:
        return db_error_response(exc)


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

            data = request.get_json(silent=True) or {}
            genres = data.get("favorite_genres", [])
            onboarding_completed = bool(data.get("onboarding_completed", True))

            if not pref:
                pref = UserPreference(
                    user_id=g.user_id,
                    favorite_genres=genres if isinstance(genres, list) else [],
                    onboarding_completed=onboarding_completed,
                )
                session.add(pref)
            else:
                if isinstance(genres, list):
                    pref.favorite_genres = genres
                pref.onboarding_completed = onboarding_completed

            session.flush()
            return jsonify(pref.to_dict()), 200
    except Exception as exc:
        return db_error_response(exc)
