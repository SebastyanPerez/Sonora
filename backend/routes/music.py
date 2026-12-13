from datetime import datetime, timezone
from flask import Blueprint, g, jsonify, request
from sqlalchemy import delete, select

from models import LikedSong
from services.db_service import db_error_response, get_db_session, require_auth
from services.spotify_service import spotify_client

music_bp = Blueprint("music", __name__)


@music_bp.route("/search", methods=["GET"])
def search():
    query = (request.args.get("q") or "").strip()
    if not query:
        return jsonify({"error": "Falta el parámetro de búsqueda 'q'."}), 400

    limit = min(int(request.args.get("limit", 16)), 40)
    results = spotify_client.search(query, limit=limit)
    return jsonify(results), 200


@music_bp.route("/recommendations", methods=["GET"])
def recommendations():
    genres = request.args.get("genres")
    limit = min(int(request.args.get("limit", 16)), 40)

    if not genres:
        return jsonify(spotify_client.get_new_releases(limit=limit)), 200

    return jsonify(spotify_client.get_recommendations(seed_genres=genres, limit=limit)), 200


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
                data = request.get_json(silent=True) or {}
                spotify_id = str(data.get("spotify_id") or data.get("id") or "").strip()
                if not spotify_id:
                    return jsonify({"error": "Falta el identificador de la canción."}), 400

                existing = session.scalar(
                    select(LikedSong).where(
                        LikedSong.user_id == g.user_id,
                        LikedSong.spotify_id == spotify_id,
                    )
                )

                artists = data.get("artists") if isinstance(data.get("artists"), list) else []
                artist_name = data.get("artist") or (
                    artists[0].get("name") if artists and isinstance(artists[0], dict) else ""
                )
                album = data.get("album") if isinstance(data.get("album"), dict) else {}
                images = album.get("images") if isinstance(album.get("images"), list) else []
                image_url = data.get("image_url") or (
                    images[0].get("url") if images and isinstance(images[0], dict) else ""
                )

                if existing:
                    existing.played_at = datetime.now(timezone.utc)
                    session.flush()
                    return jsonify(existing.to_dict()), 200

                liked = LikedSong(
                    user_id=g.user_id,
                    spotify_id=spotify_id,
                    name=data.get("name") or "Sin título",
                    artist=artist_name,
                    artists=artists,
                    album=album,
                    image_url=image_url,
                    preview_url=data.get("preview_url"),
                    duration_ms=data.get("duration_ms"),
                )
                session.add(liked)
                session.flush()
                return jsonify(liked.to_dict()), 201

            track_id = (request.args.get("id") or "").strip()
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
