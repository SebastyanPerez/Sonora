import os
import sys
import unittest
from unittest.mock import MagicMock, patch

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app import app
from services.spotify_service import spotify_client


class TestPreviewRefreshApi(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        spotify_client._preview_cache.clear()

    @patch("services.spotify_service.requests.get")
    def test_refreshes_deezer_preview_by_numeric_id_and_caches(self, mock_get):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "id": 24246391,
            "title": "Don't Speak",
            "duration": 263,
            "preview": "https://cdns-preview-fresh.dzcdn.net/stream/fresh-token.mp3",
            "artist": {"name": "No Doubt"},
            "album": {"title": "Tragic Kingdom", "cover_big": "https://cdn.example/cover.jpg"},
        }
        mock_get.return_value = mock_resp

        r1 = self.client.get("/api/tracks/24246391/preview")
        self.assertEqual(r1.status_code, 200)
        body = r1.get_json()
        self.assertEqual(body["id"], "24246391")
        self.assertEqual(
            body["preview_url"],
            "https://cdns-preview-fresh.dzcdn.net/stream/fresh-token.mp3",
        )

        # Segunda llamada debe servirse desde _preview_cache sin repetir HTTP
        r2 = self.client.get("/api/tracks/24246391/preview")
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(mock_get.call_count, 1)

    @patch("services.spotify_service.requests.get")
    def test_falls_back_to_query_search_for_non_numeric_legacy_id(self, mock_get):
        search_resp = MagicMock()
        search_resp.status_code = 200
        search_resp.json.return_value = {
            "data": [
                {
                    "id": 999123,
                    "title": "My Kind of Woman",
                    "duration": 190,
                    "preview": "https://cdns-preview-fresh.dzcdn.net/stream/mac.mp3",
                    "artist": {"name": "Mac DeMarco"},
                    "album": {"title": "2", "cover_big": "https://cdn.example/mac.jpg"},
                }
            ]
        }
        mock_get.return_value = search_resp

        res = self.client.get("/api/tracks/legacy_spotify_abc/preview?q=My+Kind+of+Woman+Mac+DeMarco")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(
            res.get_json()["preview_url"],
            "https://cdns-preview-fresh.dzcdn.net/stream/mac.mp3",
        )

    @patch("services.spotify_service.requests.get")
    def test_returns_404_when_no_preview_available(self, mock_get):
        empty_resp = MagicMock()
        empty_resp.status_code = 200
        empty_resp.json.return_value = {"data": []}
        mock_get.return_value = empty_resp

        res = self.client.get("/api/tracks/nonexistent_id/preview?q=NoSuchTrackXYZ")
        self.assertEqual(res.status_code, 404)


if __name__ == "__main__":
    unittest.main()
