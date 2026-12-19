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
from routes.auth import _auth_rate_limiter
from services.db_service import get_db_session


class TestPlaylistReorderApi(unittest.TestCase):
    def setUp(self):
        _auth_rate_limiter.reset()
        self.client = app.test_client()
        self.owner_email = f"reorder_owner_{uuid.uuid4().hex[:8]}@example.com"
        self.other_email = f"reorder_other_{uuid.uuid4().hex[:8]}@example.com"

        r_owner = self.client.post(
            "/api/auth/register",
            json={"email": self.owner_email, "password": "Password123!"},
        )
        self.assertEqual(r_owner.status_code, 201)
        self.owner_headers = {"Authorization": f"Bearer {r_owner.get_json()['access_token']}"}

        r_other = self.client.post(
            "/api/auth/register",
            json={"email": self.other_email, "password": "Password123!"},
        )
        self.assertEqual(r_other.status_code, 201)
        self.other_headers = {"Authorization": f"Bearer {r_other.get_json()['access_token']}"}

        pl_res = self.client.post(
            "/api/playlists",
            headers=self.owner_headers,
            json={"name": "Reorder QA"},
        )
        self.assertEqual(pl_res.status_code, 201)
        self.playlist_id = pl_res.get_json()["id"]

        self.row_ids = []
        for idx in range(1, 4):
            tr = self.client.post(
                f"/api/playlists/{self.playlist_id}/tracks",
                headers=self.owner_headers,
                json={"spotify_id": f"sp_{idx}", "name": f"Track {idx}"},
            )
            self.assertEqual(tr.status_code, 201)
            self.row_ids.append(tr.get_json()["row_id"])

    def tearDown(self):
        with get_db_session() as session:
            session.execute(
                delete(User).where(User.email.in_([self.owner_email, self.other_email]))
            )

    def test_reorder_persists_new_positions(self):
        new_order = [self.row_ids[2], self.row_ids[0], self.row_ids[1]]
        res = self.client.patch(
            f"/api/playlists/{self.playlist_id}/reorder",
            headers=self.owner_headers,
            json={"row_ids": new_order},
        )
        self.assertEqual(res.status_code, 200)
        returned_ids = [t["row_id"] for t in res.get_json()["tracks"]]
        self.assertEqual(returned_ids, new_order)

        # Confirmar persistencia en una nueva lectura GET
        detail = self.client.get(
            f"/api/playlists/{self.playlist_id}",
            headers=self.owner_headers,
        )
        self.assertEqual(detail.status_code, 200)
        persisted_ids = [t["row_id"] for t in detail.get_json()["tracks"]]
        self.assertEqual(persisted_ids, new_order)

    def test_rejects_invalid_duplicates_and_foreign_row_ids(self):
        res_empty = self.client.patch(
            f"/api/playlists/{self.playlist_id}/reorder",
            headers=self.owner_headers,
            json={"row_ids": []},
        )
        self.assertEqual(res_empty.status_code, 400)

        res_dup = self.client.patch(
            f"/api/playlists/{self.playlist_id}/reorder",
            headers=self.owner_headers,
            json={"row_ids": [self.row_ids[0], self.row_ids[0]]},
        )
        self.assertEqual(res_dup.status_code, 400)

        res_foreign = self.client.patch(
            f"/api/playlists/{self.playlist_id}/reorder",
            headers=self.owner_headers,
            json={"row_ids": [99999999]},
        )
        self.assertEqual(res_foreign.status_code, 400)

    def test_blocks_cross_user_idor_reorder(self):
        res = self.client.patch(
            f"/api/playlists/{self.playlist_id}/reorder",
            headers=self.other_headers,
            json={"row_ids": list(reversed(self.row_ids))},
        )
        self.assertEqual(res.status_code, 404)


if __name__ == "__main__":
    unittest.main()
