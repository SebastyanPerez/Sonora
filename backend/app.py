from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
from spotify_client import spotify_client
from supabase_client import get_supabase_client
from supabase import create_client

load_dotenv()

app = Flask(__name__)
# Enable CORS for all domains on all routes, and support credentials (headers)
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200

@app.route('/api/search', methods=['GET'])
def search():
    query = request.args.get('q')
    if not query:
        return jsonify({"error": "Missing query parameter"}), 400
    
    results = spotify_client.search(query)
    return jsonify(results), 200

@app.route('/api/playlists', methods=['GET', 'POST'])
def playlists():
    # Use headers to pass auth token if present
    auth_header = request.headers.get('Authorization')
    headers = {}
    if auth_header:
        headers['Authorization'] = auth_header
        
    # Create scoped client for this request to ensure RLS works
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key, options={'headers': headers})

    if request.method == 'GET':
        response = supabase.table('playlists').select('*').execute()
        return jsonify(response.data), 200
    
    elif request.method == 'POST':
        data = request.json
        response = supabase.table('playlists').insert(data).execute()
        return jsonify(response.data), 201

@app.route('/api/user/preferences', methods=['GET', 'POST'])
def user_preferences():
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        # If no auth, return empty/default? or error?
        return jsonify({"error": "Unauthorized"}), 401

    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key, options={'headers': {'Authorization': auth_header}})

    if request.method == 'GET':
        # Get user id from token or just query table with RLS
        # With RLS, select * will only return user's row
        try:
            response = supabase.table('user_preferences').select('*').single().execute()
            return jsonify(response.data), 200
        except Exception as e:
            # Maybe no preferences yet
            return jsonify({"error": "Not found"}), 404

    elif request.method == 'POST':
        data = request.json
        # Expecting {favorite_genres: [], onboarding_completed: true}
        response = supabase.table('user_preferences').upsert(data).execute()
        return jsonify(response.data), 200

@app.route('/api/tracks/like', methods=['GET', 'POST', 'DELETE'])
def track_likes():
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return jsonify({"error": "Unauthorized"}), 401

    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key, options={'headers': {'Authorization': auth_header}})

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

@app.route('/api/recommendations', methods=['GET'])
def recommendations():
    genres = request.args.get('genres') # comma separated
    limit = request.args.get('limit', 20)
    
    if not genres:
        # Fallback to new releases if no genres provided
        return jsonify(spotify_client.get_new_releases(limit=limit)), 200
        
    return jsonify(spotify_client.get_recommendations(seed_genres=genres, limit=limit)), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
