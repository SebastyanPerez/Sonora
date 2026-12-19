import uuid
from flask import Blueprint, g, jsonify, request
from sqlalchemy import delete, func, select
from sqlalchemy.orm import selectinload

from models import Playlist, PlaylistTrack
from services.db_service import (
    db_error_response,
    get_db_session,
    require_auth,
)
from services.validation import (
    clamp_str,
    get_json_dict,
    sanitize_duration_ms,
    sanitize_http_url,
)

playlists_bp = Blueprint("playlists", __name__)


@playlists_bp.route("", methods=["GET", "POST"])
@playlists_bp.route("/", methods=["GET", "POST"])
@require_auth
def playlists():
    if request.method == "GET":
        try:
            with get_db_session() as session:
                stmt = (
                    select(Playlist)
                    .options(selectinload(Playlist.tracks))
                    .where(Playlist.user_id == g.user_id)
                    .order_by(Playlist.created_at.desc())
                )
                rows = session.scalars(stmt).all()
                return jsonify([row.to_dict() for row in rows]), 200
        except Exception as exc:
            return db_error_response(exc)

    return _create_playlist()


def _create_playlist():
    data = get_json_dict()
    if data is None:
        return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

    name = clamp_str(data.get("name"), 150)
    description = clamp_str(data.get("description"), 1000)

    if not name:
        return jsonify({"error": "El nombre de la playlist es obligatorio."}), 400

    ok_img, clean_img = sanitize_http_url(data.get("image_url"), allow_relative_covers=True)
    if not ok_img:
        return jsonify({"error": "La URL de portada debe empezar con http:// o https://."}), 400

    try:
        with get_db_session() as session:
            playlist = Playlist(
                user_id=g.user_id,
                name=name,
                description=description,
                image_url=clean_img or None,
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
                data = get_json_dict()
                if data is None:
                    return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

                if "name" in data:
                    clean_name = clamp_str(data.get("name"), 150)
                    if not clean_name:
                        return jsonify({"error": "El nombre de la playlist no puede quedar vacío."}), 400
                    playlist.name = clean_name
                if "description" in data:
                    playlist.description = clamp_str(data.get("description"), 1000)
                if "image_url" in data:
                    ok_img, clean_img = sanitize_http_url(
                        data.get("image_url"), allow_relative_covers=True
                    )
                    if not ok_img:
                        return jsonify({"error": "La URL de portada debe empezar con http:// o https://."}), 400
                    playlist.image_url = clean_img or None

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

    data = get_json_dict()
    if data is None:
        return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

    raw_id = data.get("spotify_id") if data.get("spotify_id") is not None else data.get("id")
    spotify_id = clamp_str(str(raw_id) if raw_id is not None else "", 100)
    if not spotify_id:
        return jsonify({"error": "Falta el ID de la canción."}), 400

    try:
        with get_db_session() as session:
            # Bloqueo de fila en la playlist padre para asignar posiciones correlativas sin colisiones
            playlist = session.scalar(
                select(Playlist)
                .where(Playlist.id == pid, Playlist.user_id == g.user_id)
                .with_for_update()
            )
            if not playlist:
                return jsonify({"error": "Playlist no encontrada."}), 404

            album = data.get("album") if isinstance(data.get("album"), dict) else {}
            images = album.get("images") if isinstance(album.get("images"), list) else []
            fallback_img = (
                images[0].get("url")
                if images and isinstance(images[0], dict) and isinstance(images[0].get("url"), str)
                else ""
            )

            ok_img, clean_img = sanitize_http_url(
                data.get("image_url") or fallback_img, allow_relative_covers=True
            )
            if not ok_img:
                clean_img = ""

            ok_preview, clean_preview = sanitize_http_url(data.get("preview_url"))
            if not ok_preview:
                clean_preview = ""

            max_pos = session.scalar(
                select(func.coalesce(func.max(PlaylistTrack.position), -1)).where(
                    PlaylistTrack.playlist_id == playlist.id
                )
            )
            next_position = int(max_pos) + 1 if max_pos is not None else 0

            track = PlaylistTrack(
                playlist_id=playlist.id,
                spotify_id=spotify_id,
                name=clamp_str(data.get("name"), 255, "Sin título"),
                artists=(data.get("artists") if isinstance(data.get("artists"), list) else [])[:10],
                album=album,
                image_url=clean_img,
                preview_url=clean_preview or None,
                duration_ms=sanitize_duration_ms(data.get("duration_ms")),
                position=next_position,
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

    clean_track_id = clamp_str(track_id, 100)
    if not clean_track_id:
        return jsonify({"error": "ID de canción inválido."}), 400

    raw_row_id = request.args.get("row_id")
    row_id: int | None = None
    if raw_row_id is not None and raw_row_id.strip() != "":
        try:
            row_id = int(raw_row_id)
        except ValueError:
            return jsonify({"error": "Parámetro 'row_id' inválido."}), 400

    try:
        with get_db_session() as session:
            playlist = session.scalar(
                select(Playlist).where(Playlist.id == pid, Playlist.user_id == g.user_id)
            )
            if not playlist:
                return jsonify({"error": "Playlist no encontrada."}), 404

            if row_id is not None:
                session.execute(
                    delete(PlaylistTrack).where(
                        PlaylistTrack.playlist_id == playlist.id,
                        PlaylistTrack.id == row_id,
                    )
                )
                return jsonify({"deleted": clean_track_id, "row_id": row_id}), 200

            session.execute(
                delete(PlaylistTrack).where(
                    PlaylistTrack.playlist_id == playlist.id,
                    PlaylistTrack.spotify_id == clean_track_id,
                )
            )
            return jsonify({"deleted": clean_track_id}), 200
    except Exception as exc:
        return db_error_response(exc)


@playlists_bp.route("/<playlist_id>/reorder", methods=["PATCH"])
@require_auth
def reorder_playlist_tracks(playlist_id: str):
    try:
        pid = uuid.UUID(playlist_id)
    except ValueError:
        return jsonify({"error": "ID de playlist inválido."}), 400

    data = get_json_dict()
    if data is None:
        return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

    raw_ids = data.get("row_ids")
    if not isinstance(raw_ids, list) or len(raw_ids) == 0:
        return jsonify({"error": "Debes enviar una lista no vacía en 'row_ids'."}), 400

    row_ids: list[int] = []
    seen: set[int] = set()
    for item in raw_ids:
        if isinstance(item, bool) or not isinstance(item, int) or item <= 0:
            return jsonify({"error": "Todos los elementos de 'row_ids' deben ser enteros positivos."}), 400
        if item in seen:
            return jsonify({"error": "La lista 'row_ids' no puede contener duplicados."}), 400
        seen.add(item)
        row_ids.append(item)

    try:
        with get_db_session() as session:
            playlist = session.scalar(
                select(Playlist)
                .where(Playlist.id == pid, Playlist.user_id == g.user_id)
                .with_for_update()
            )
            if not playlist:
                return jsonify({"error": "Playlist no encontrada."}), 404

            existing_tracks = session.scalars(
                select(PlaylistTrack)
                .where(PlaylistTrack.playlist_id == playlist.id)
                .order_by(PlaylistTrack.position.asc(), PlaylistTrack.id.asc())
            ).all()

            track_by_id = {track.id: track for track in existing_tracks}
            if any(rid not in track_by_id for rid in row_ids):
                return jsonify({"error": "Uno o más 'row_ids' no pertenecen a esta playlist."}), 400

            ordered_tracks = [track_by_id[rid] for rid in row_ids]
            remaining_tracks = [t for t in existing_tracks if t.id not in seen]
            final_order = ordered_tracks + remaining_tracks

            for index, track in enumerate(final_order):
                track.position = index

            session.flush()
            session.refresh(playlist, attribute_names=["tracks"])
            return jsonify(playlist.to_dict(include_tracks=True)), 200
    except Exception as exc:
        return db_error_response(exc)
