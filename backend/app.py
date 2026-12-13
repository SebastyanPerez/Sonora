from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from routes import auth_bp, music_bp, playlists_bp
from services.db_service import init_db, is_db_ready

load_dotenv()

app = Flask(__name__)
app.url_map.strict_slashes = False

CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(music_bp, url_prefix="/api")
app.register_blueprint(playlists_bp, url_prefix="/api/playlists")

# Initialize PostgreSQL connection and auto-create schema on startup
init_db()


@app.route("/health", methods=["GET"])
@app.route("/api/health", methods=["GET"])
def health_check():
    db_ok, db_err = is_db_ready()
    return (
        jsonify(
            {
                "status": "healthy" if db_ok else "degraded",
                "database": "postgresql",
                "db_connected": db_ok,
                "db_error": db_err,
            }
        ),
        200,
    )


if __name__ == "__main__":
    app.run(debug=True, port=5000)
