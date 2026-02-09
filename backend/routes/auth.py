from flask import Blueprint, request, jsonify
from supabase import create_client, ClientOptions
import os

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/user/preferences', methods=['GET', 'POST'])
def user_preferences():
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        # If no auth, return empty/default? or error?
        return jsonify({"error": "Unauthorized"}), 401

    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key, options=ClientOptions(headers={'Authorization': auth_header}))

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
