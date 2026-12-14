import uuid
from flask import Blueprint, g, jsonify, request
from sqlalchemy import delete, select
from sqlalchemy.orm import selectinload

from models import Playlist, PlaylistTrack
from services.db_service import (
    db_error_response,
    extract_bearer_user_id,
    get_db_session,
    is_db_ready,
    require_auth,
)

playlists_bp = Blueprint("playlists", __name__)


@playlists_bp.route("", methods=["GET", "POST"])
@playlists_bp.route("/", methods=["GET", "POST"])
def playlists():
    if request.method == "GET":
        ready, _ = is_db_ready()
        user_id = extract_bearer_user_id()
        if not ready or not user_id:
            return jsonify([]), 200

        try:
            with get_db_session() as session:
                stmt = (
                    select(Playlist)
                    .options(selectinload(Playlist.tracks))
                    .where(Playlist.user_id == user_id)
                    .order_by(Playlist.created_at.desc())
                )
                rows = session.scalars(stmt).all()
                return jsonify([row.to_dict() for row in rows]), 200
        except Exception:
            return jsonify([]), 200

    return _create_playlist()


@require_auth
def _create_playlist():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    description = (data.get("description") or "").strip()
    image_url = (data.get("image_url") or "").strip() or None

    if not name:
        return jsonify({"error": "El nombre de la playlist es obligatorio."}), 400

    try:
        with get_db_session() as session:
            playlist = Playlist(
                user_id=g.user_id,
                name=name,
                description=description,
                image_url=image_url,
                is_public=bool(data.get("is_public", False)),
            )
            session.add(playlist)
            session.flush()
            return jsonify(playlist.to_dict()), 201
    except Exception as exc:
        return db_error_response(exc)


@playlists_bp.route("/<playlist_id>", methods=["GET", "PATCH", "DELETE"])
@require_auth
def playlist_detail(playlist_id: str):
    try:
        pid = uuid.UUID(playlist_id)
    except ValueError:
        return jsonify({"error": "ID de playlist inválido."}), 400

    try:
        with get_db_session() as session:
            playlist = session.scalar(
                select(Playlist)
                .options(selectinload(Playlist.tracks))
                .where(Playlist.id == pid, Playlist.user_id == g.user_id)
            )
            if not playlist:
                return jsonify({"error": "Playlist no encontrada."}), 404

            if request.method == "GET":
                return jsonify(playlist.to_dict(include_tracks=True)), 200

            if request.method == "PATCH":
                data = request.get_json(silent=True) or {}
                if "name" in data:
                    clean_name = (data.get("name") or "").strip()
                    if not clean_name:
                        return jsonify({"error": "El nombre de la playlist no puede quedar vacío."}), 400
                    playlist.name = clean_name
                if "description" in data:
                    playlist.description = (data.get("description") or "").strip()
                session.flush()
                return jsonify(playlist.to_dict(include_tracks=True)), 200

            session.delete(playlist)
            return jsonify({"deleted": playlist_id}), 200
    except Exception as exc:
        return db_error_response(exc)


@playlists_bp.route("/<playlist_id>/tracks", methods=["POST"])
@require_auth
def add_track_to_playlist(playlist_id: str):
    try:
        pid = uuid.UUID(playlist_id)
    except ValueError:
        return jsonify({"error": "ID de playlist inválido."}), 400

    data = request.get_json(silent=True) or {}
    spotify_id = str(data.get("spotify_id") or data.get("id") or "").strip()
    if not spotify_id:
        return jsonify({"error": "Falta el ID de la canción."}), 400

    try:
        with get_db_session() as session:
            playlist = session.scalar(
                select(Playlist)
                .options(selectinload(Playlist.tracks))
                .where(Playlist.id == pid, Playlist.user_id == g.user_id)
            )
            if not playlist:
                return jsonify({"error": "Playlist no encontrada."}), 404

            album = data.get("album") if isinstance(data.get("album"), dict) else {}
            images = album.get("images") if isinstance(album.get("images"), list) else []
            image_url = data.get("image_url") or (
                images[0].get("url") if images and isinstance(images[0], dict) else ""
            )

            track = PlaylistTrack(
                playlist_id=playlist.id,
                spotify_id=spotify_id,
                name=data.get("name") or "Sin título",
                artists=data.get("artists") if isinstance(data.get("artists"), list) else [],
                album=album,
                image_url=image_url,
                preview_url=data.get("preview_url"),
                duration_ms=data.get("duration_ms"),
                position=len(playlist.tracks),
            )
            session.add(track)
            session.flush()
            return jsonify(track.to_dict()), 201
    except Exception as exc:
        return db_error_response(exc)


@playlists_bp.route("/<playlist_id>/tracks/<track_id>", methods=["DELETE"])
@require_auth
def remove_track_from_playlist(playlist_id: str, track_id: str):
    try:
        pid = uuid.UUID(playlist_id)
    except ValueError:
        return jsonify({"error": "ID de playlist inválido."}), 400

    clean_track_id = (track_id or "").strip()
    if not clean_track_id:
        return jsonify({"error": "ID de canción inválido."}), 400

    try:
        with get_db_session() as session:
            playlist = session.scalar(
                select(Playlist).where(Playlist.id == pid, Playlist.user_id == g.user_id)
            )
            if not playlist:
                return jsonify({"error": "Playlist no encontrada."}), 404

            session.execute(
                delete(PlaylistTrack).where(
                    PlaylistTrack.playlist_id == playlist.id,
                    PlaylistTrack.spotify_id == clean_track_id,
                )
            )
            return jsonify({"deleted": clean_track_id}), 200
    except Exception as exc:
        return db_error_response(exc)
