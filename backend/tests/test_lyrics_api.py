import os
import sys
import unittest
from unittest.mock import MagicMock, patch

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app import app
from services.lyrics_service import LyricsService, lyrics_service, parse_lrc_lines


class TestLrcParser(unittest.TestCase):
    def test_parses_and_sorts_standard_and_multi_timestamp_lines(self):
        sample = (
            "[ar:Radiohead]\n"
            "[00:25.50] I'm a creep\n"
            "[00:10.5] When you were here before\n"
            "[00:15.125][01:02.00] Couldn't look you in the eye\n"
            "[00:20.00]   \n"
        )
        lines = parse_lrc_lines(sample)
        self.assertEqual(len(lines), 4)
        self.assertEqual(lines[0], {"time_ms": 10500, "text": "When you were here before"})
        self.assertEqual(lines[1], {"time_ms": 15125, "text": "Couldn't look you in the eye"})
        self.assertEqual(lines[2], {"time_ms": 25500, "text": "I'm a creep"})
        self.assertEqual(lines[3], {"time_ms": 62000, "text": "Couldn't look you in the eye"})

    def test_handles_none_and_invalid_input(self):
        self.assertEqual(parse_lrc_lines(None), [])
        self.assertEqual(parse_lrc_lines(""), [])
        self.assertEqual(parse_lrc_lines("plain text without timestamps"), [])


class TestLyricsEndpoint(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        lyrics_service._cache.clear()

    def test_missing_required_params_returns_400(self):
        res_no_artist = self.client.get("/api/lyrics?track=Creep")
        self.assertEqual(res_no_artist.status_code, 400)

        res_no_track = self.client.get("/api/lyrics?artist=Radiohead")
        self.assertEqual(res_no_track.status_code, 400)

    @patch("services.lyrics_service.requests.get")
    def test_synced_lyrics_and_ttl_cache_hit(self, mock_get):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "trackName": "Back In Black",
            "artistName": "AC/DC",
            "albumName": "Back In Black",
            "instrumental": False,
            "syncedLyrics": "[00:08.50] Back in black\n[00:11.20] I hit the sack",
            "plainLyrics": "Back in black\nI hit the sack",
        }
        mock_get.return_value = mock_resp

        res1 = self.client.get("/api/lyrics?track=Back%20In%20Black&artist=AC/DC&duration=255")
        self.assertEqual(res1.status_code, 200)
        body1 = res1.get_json()
        self.assertTrue(body1["found"])
        self.assertTrue(body1["synced"])
        self.assertEqual(len(body1["lines"]), 2)
        self.assertEqual(body1["lines"][0]["time_ms"], 8500)

        # Segunda petición idéntica debe servirse desde TTLCache sin nueva llamada HTTP
        res2 = self.client.get("/api/lyrics?track=Back%20In%20Black&artist=AC/DC")
        self.assertEqual(res2.status_code, 200)
        self.assertEqual(mock_get.call_count, 1)

    @patch("services.lyrics_service.requests.get")
    def test_fallback_to_search_and_not_found_graceful_response(self, mock_get):
        resp_404 = MagicMock(status_code=404)
        resp_empty_search = MagicMock(status_code=200)
        resp_empty_search.json.return_value = []
        mock_get.side_effect = [resp_404, resp_empty_search]

        svc = LyricsService()
        result = svc.get_lyrics(track_name="Unknown Track XYZ", artist_name="Nobody")
        self.assertFalse(result["found"])
        self.assertFalse(result["synced"])
        self.assertEqual(result["lines"], [])


if __name__ == "__main__":
    unittest.main()
