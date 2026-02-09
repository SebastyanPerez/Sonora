from flask import Blueprint, request, jsonify, current_app
from services.spotify_service import spotify_client
from services.supabase_service import get_supabase_client
from supabase import ClientOptions, create_client
import os

music_bp = Blueprint('music', __name__)

@music_bp.route('/search', methods=['GET'])
def search():
    query = request.args.get('q')
    if not query:
        return jsonify({"error": "Missing query parameter"}), 400
    
    results = spotify_client.search(query)
    return jsonify(results), 200

@music_bp.route('/tracks/like', methods=['GET', 'POST', 'DELETE'])
def track_likes():
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        # For GET requests, we might want to return public data or empty list?
        # But likes are user-specific.
        return jsonify({"error": "Unauthorized"}), 401

    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key, options=ClientOptions(headers={'Authorization': auth_header}))

    if request.method == 'GET':
        # Return all liked tracks ordered by played_at desc
        response = supabase.table('liked_songs').select('*').order('played_at', desc=True).execute()
        return jsonify(response.data), 200
    
    elif request.method == 'POST':
        data = request.json
        # data should include spotify_id, name, artist, album, image_url, preview_url
        response = supabase.table('liked_songs').insert(data).execute()
        return jsonify(response.data), 201
    
    elif request.method == 'DELETE':
        track_id = request.args.get('id')
        if not track_id:
             return jsonify({"error": "Missing id"}), 400
        # Assuming we delete by spotify_id
        response = supabase.table('liked_songs').delete().eq('spotify_id', track_id).execute()
        return jsonify(response.data), 200

@music_bp.route('/recommendations', methods=['GET'])
def recommendations():
    genres = request.args.get('genres') # comma separated
    limit = request.args.get('limit', 20)
    
    if not genres:
        # Fallback to new releases if no genres provided
        return jsonify(spotify_client.get_new_releases(limit=limit)), 200
        
    return jsonify(spotify_client.get_recommendations(seed_genres=genres, limit=limit)), 200
