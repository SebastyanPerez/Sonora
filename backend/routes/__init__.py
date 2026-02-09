from flask import Blueprint

music_bp = Blueprint('music', __name__)
auth_bp = Blueprint('auth', __name__)
playlists_bp = Blueprint('playlists', __name__)

from . import music, auth, playlists
