from flask import Blueprint, request, jsonify
from supabase import create_client, ClientOptions
import os

playlists_bp = Blueprint('playlists', __name__)

@playlists_bp.route('/', methods=['GET', 'POST'])
def playlists():
    # Use headers to pass auth token if present
    auth_header = request.headers.get('Authorization')
    headers = {}
    if auth_header:
        headers['Authorization'] = auth_header
        
    # Create scoped client for this request to ensure RLS works
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key, options=ClientOptions(headers=headers))

    if request.method == 'GET':
        response = supabase.table('playlists').select('*').execute()
        return jsonify(response.data), 200
    
    elif request.method == 'POST':
        data = request.json
        response = supabase.table('playlists').insert(data).execute()
        return jsonify(response.data), 201
