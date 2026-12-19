from datetime import datetime, timezone
from flask import Blueprint, g, jsonify, request
from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert as pg_insert

from models import LikedSong
from services.db_service import db_error_response, get_db_session, require_auth
from services.lyrics_service import lyrics_service
from services.spotify_service import spotify_client
from services.validation import (
    clamp_str,
    get_json_dict,
    parse_limit,
    sanitize_duration_ms,
    sanitize_http_url,
)

music_bp = Blueprint("music", __name__)


@music_bp.route("/search", methods=["GET"])
def search():
    query = clamp_str(request.args.get("q"), 120)
    if not query:
        return jsonify({"error": "Falta el parámetro de búsqueda 'q'."}), 400

    limit = parse_limit(request.args.get("limit"), default=16, max_val=40)
    results = spotify_client.search(query, limit=limit)
    return jsonify(results), 200


@music_bp.route("/recommendations", methods=["GET"])
def recommendations():
    genres = clamp_str(request.args.get("genres"), 200) or None
    limit = parse_limit(request.args.get("limit"), default=16, max_val=40)

    if not genres:
        return jsonify(spotify_client.get_new_releases(limit=limit)), 200

    return jsonify(spotify_client.get_recommendations(seed_genres=genres, limit=limit)), 200


@music_bp.route("/lyrics", methods=["GET"])
def get_track_lyrics():
    track_name = clamp_str(request.args.get("track"), 200)
    artist_name = clamp_str(request.args.get("artist"), 200)
    album_name = clamp_str(request.args.get("album"), 200)
    raw_duration = request.args.get("duration")

    if not track_name or not artist_name:
        return jsonify({"error": "Faltan los parámetros 'track' y 'artist'."}), 400

    duration_sec: int | None = None
    if raw_duration is not None and raw_duration.strip() != "":
        try:
            parsed = int(float(raw_duration))
            if 1 <= parsed <= 7200:
                duration_sec = parsed
        except (TypeError, ValueError):
            duration_sec = None

    result = lyrics_service.get_lyrics(
        track_name=track_name,
        artist_name=artist_name,
        album_name=album_name,
        duration_sec=duration_sec,
    )
    return jsonify(result), 200


@music_bp.route("/tracks/<track_id>/preview", methods=["GET"])
def refresh_track_preview(track_id: str):
    clean_id = clamp_str(track_id, 100)
    fallback_query = clamp_str(request.args.get("q"), 180)
    if not clean_id and not fallback_query:
        return jsonify({"error": "Falta el identificador de la canción."}), 400

    fresh = spotify_client.get_fresh_preview(clean_id, fallback_query=fallback_query)
    if not fresh or not fresh.get("preview_url"):
        return jsonify({"error": "Vista previa no disponible para esta pista."}), 404
    return jsonify(fresh), 200


@music_bp.route("/tracks/like", methods=["GET", "POST", "DELETE"])
@require_auth
def track_likes():
    try:
        with get_db_session() as session:
            if request.method == "GET":
                stmt = (
                    select(LikedSong)
                    .where(LikedSong.user_id == g.user_id)
                    .order_by(LikedSong.played_at.desc())
                )
                rows = session.scalars(stmt).all()
                return jsonify([row.to_dict() for row in rows]), 200

            if request.method == "POST":
                data = get_json_dict()
                if data is None:
                    return jsonify({"error": "El cuerpo de la petición debe ser un objeto JSON válido."}), 400

                raw_id = data.get("spotify_id") if data.get("spotify_id") is not None else data.get("id")
                spotify_id = clamp_str(str(raw_id) if raw_id is not None else "", 100)
                if not spotify_id:
                    return jsonify({"error": "Falta el identificador de la canción."}), 400

                artists = data.get("artists") if isinstance(data.get("artists"), list) else []
                first_artist = (
                    artists[0].get("name")
                    if artists and isinstance(artists[0], dict) and isinstance(artists[0].get("name"), str)
                    else ""
                )
                artist_name = clamp_str(data.get("artist"), 255) or clamp_str(first_artist, 255)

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

                duration_ms = sanitize_duration_ms(data.get("duration_ms"))
                now = datetime.now(timezone.utc)

                stmt = (
                    pg_insert(LikedSong)
                    .values(
                        user_id=g.user_id,
                        spotify_id=spotify_id,
                        name=clamp_str(data.get("name"), 255, "Sin título"),
                        artist=artist_name,
                        artists=artists[:10],
                        album=album,
                        image_url=clean_img,
                        preview_url=clean_preview or None,
                        duration_ms=duration_ms,
                        played_at=now,
                    )
                    .on_conflict_do_update(
                        constraint="uq_user_liked_song",
                        set_={"played_at": now},
                    )
                    .returning(LikedSong)
                )
                liked_row = session.scalar(stmt)
                session.flush()
                return jsonify(liked_row.to_dict()), 200

            track_id = clamp_str(request.args.get("id"), 100)
            if not track_id:
                return jsonify({"error": "Falta el parámetro 'id'."}), 400

            session.execute(
                delete(LikedSong).where(
                    LikedSong.user_id == g.user_id,
                    LikedSong.spotify_id == track_id,
                )
            )
            return jsonify({"deleted": track_id}), 200
    except Exception as exc:
        return db_error_response(exc)
