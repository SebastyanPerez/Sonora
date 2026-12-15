import os

from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from routes import auth_bp, music_bp, playlists_bp
from services.db_service import init_db, is_db_ready

load_dotenv()

app = Flask(__name__)
app.url_map.strict_slashes = False

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
]

CORS(
    app,
    resources={r"/api/*": {"origins": allowed_origins}},
    supports_credentials=False,
)

app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(music_bp, url_prefix="/api")
app.register_blueprint(playlists_bp, url_prefix="/api/playlists")

# Initialize PostgreSQL connection and auto-create schema on startup
init_db()


@app.route("/health", methods=["GET"])
@app.route("/api/health", methods=["GET"])
def health_check():
    db_ok, _ = is_db_ready()
    return (
        jsonify(
            {
                "status": "healthy" if db_ok else "degraded",
                "database": "postgresql",
                "db_connected": db_ok,
            }
        ),
        200 if db_ok else 503,
    )


if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "0").strip().lower() in ("1", "true", "yes")
    port = int(os.getenv("PORT", "5000"))
    app.run(debug=debug_mode, port=port)
