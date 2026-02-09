from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from routes import auth_bp, music_bp, playlists_bp

load_dotenv()

app = Flask(__name__)

# Enable CORS for all domains on all routes, and support credentials (headers)
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api')
app.register_blueprint(music_bp, url_prefix='/api')
app.register_blueprint(playlists_bp, url_prefix='/api/playlists')

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
