import io
import os
import sys
import unittest
import uuid

from sqlalchemy import delete

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app import app
from models import User
from routes.auth import UPLOAD_DIR, _auth_rate_limiter
from services.db_service import get_db_session


class TestProfileMediaApi(unittest.TestCase):
    def setUp(self):
        _auth_rate_limiter.reset()
        self.client = app.test_client()
        self.email = f"profile_qa_{uuid.uuid4().hex[:8]}@example.com"
        self.uploaded_files: list[str] = []

        reg = self.client.post(
            "/api/auth/register",
            json={"email": self.email, "password": "Password123!"},
        )
        self.assertEqual(reg.status_code, 201)
        self.headers = {"Authorization": f"Bearer {reg.get_json()['access_token']}"}

    def tearDown(self):
        with get_db_session() as session:
            session.execute(delete(User).where(User.email == self.email))
        for fname in self.uploaded_files:
            path = os.path.join(UPLOAD_DIR, fname)
            if os.path.isfile(path):
                os.remove(path)

    def test_update_profile_bio_and_banner_preset(self):
        res = self.client.put(
            "/api/auth/profile",
            headers=self.headers,
            json={
                "full_name": "Akise Dev",
                "bio": "Escuchando indie y rock toda la noche",
                "banner_url": "preset:ember",
            },
        )
        self.assertEqual(res.status_code, 200)
        meta = res.get_json()["user"]["user_metadata"]
        self.assertEqual(meta["full_name"], "Akise Dev")
        self.assertEqual(meta["bio"], "Escuchando indie y rock toda la noche")
        self.assertEqual(meta["banner_url"], "preset:ember")

        bad = self.client.put(
            "/api/auth/profile",
            headers=self.headers,
            json={"banner_url": "javascript:alert(1)"},
        )
        self.assertEqual(bad.status_code, 400)

    def test_upload_valid_gif_avatar_and_serve_with_nosniff(self):
        gif_bytes = b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
        res = self.client.post(
            "/api/auth/media",
            headers=self.headers,
            data={"field": "avatar", "file": (io.BytesIO(gif_bytes), "nitro.gif")},
            content_type="multipart/form-data",
        )
        self.assertEqual(res.status_code, 200)
        body = res.get_json()
        url = body["url"]
        self.assertTrue(url.endswith(".gif"))
        filename = url.rsplit("/", 1)[-1]
        self.uploaded_files.append(filename)

        served = self.client.get(f"/api/uploads/{filename}")
        try:
            self.assertEqual(served.status_code, 200)
            self.assertEqual(served.headers.get("X-Content-Type-Options"), "nosniff")
            self.assertEqual(served.data, gif_bytes)
        finally:
            served.close()

    def test_rejects_spoofed_extension_and_oversized_file(self):
        fake_gif = b"<html><script>alert(1)</script></html>"
        res_fake = self.client.post(
            "/api/auth/media",
            headers=self.headers,
            data={"field": "avatar", "file": (io.BytesIO(fake_gif), "fake.gif")},
            content_type="multipart/form-data",
        )
        self.assertEqual(res_fake.status_code, 400)

        too_big = b"\x89PNG\r\n\x1a\n" + (b"\x00" * (4 * 1024 * 1024 + 32))
        res_big = self.client.post(
            "/api/auth/media",
            headers=self.headers,
            data={"field": "banner", "file": (io.BytesIO(too_big), "huge.png")},
            content_type="multipart/form-data",
        )
        self.assertEqual(res_big.status_code, 413)

        # Path traversal en /api/uploads/ debe responder 404
        traversal = self.client.get("/api/uploads/..%2Fapp.py")
        self.assertEqual(traversal.status_code, 404)


if __name__ == "__main__":
    unittest.main()
