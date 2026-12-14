import base64
import os
from threading import Lock
import requests
from cachetools import TTLCache
from dotenv import load_dotenv

load_dotenv()


def _normalize_deezer_track(item: dict) -> dict:
    album = item.get("album") or {}
    artist = item.get("artist") or {}
    cover = (
        album.get("cover_xl")
        or album.get("cover_big")
        or album.get("cover_medium")
        or artist.get("picture_big")
        or ""
    )
    duration_sec = item.get("duration") or 30
    return {
        "id": str(item.get("id", "")),
        "name": item.get("title", "Sin título"),
        "artists": [{"name": artist.get("name", "Artista desconocido")}],
        "album": {
            "name": album.get("title", "Single"),
            "images": [{"url": cover}] if cover else [],
        },
        "duration_ms": int(duration_sec) * 1000,
        "preview_url": item.get("preview") or None,
    }


class MusicCatalogClient:
    """
    Motor musical híbrido con caché TTL en memoria (5 minutos):
    - Usa Deezer Public API por defecto (gratis, sin API key y con previews MP3 reales de 30s).
    - Deduplica y sirve búsquedas/recomendaciones repetidas en < 2ms desde RAM.
    """

    DEEZER_BASE = "https://api.deezer.com"

    def __init__(self):
        self.client_id = os.getenv("SPOTIFY_CLIENT_ID", "").strip()
        self.client_secret = os.getenv("SPOTIFY_CLIENT_SECRET", "").strip()
        self.provider = os.getenv("MUSIC_PROVIDER", "deezer").strip().lower()
        self.access_token: str | None = None
        self._cache: TTLCache = TTLCache(maxsize=256, ttl=300)
        self._cache_lock = Lock()

    def _cache_get(self, key: str):
        with self._cache_lock:
            return self._cache.get(key)

    def _cache_set(self, key: str, value) -> None:
        with self._cache_lock:
            self._cache[key] = value

    def _use_spotify(self) -> bool:
        return (
            self.provider == "spotify"
            and bool(self.client_id)
            and bool(self.client_secret)
        )

    def _get_spotify_token(self) -> str | None:
        auth_string = f"{self.client_id}:{self.client_secret}"
        auth_base64 = base64.b64encode(auth_string.encode("utf-8")).decode("utf-8")
        try:
            response = requests.post(
                "https://accounts.spotify.com/api/token",
                headers={
                    "Authorization": f"Basic {auth_base64}",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                data={"grant_type": "client_credentials"},
                timeout=6,
            )
            if response.status_code == 200:
                self.access_token = response.json().get("access_token")
                return self.access_token
        except requests.RequestException:
            pass
        return None

    def _search_deezer(self, query: str, limit: int = 15) -> list[dict]:
        try:
            response = requests.get(
                f"{self.DEEZER_BASE}/search",
                params={"q": query, "limit": limit},
                timeout=8,
            )
            if response.status_code == 200:
                items = response.json().get("data") or []
                return [_normalize_deezer_track(t) for t in items]
        except requests.RequestException as exc:
            print(f"[MusicCatalog] Error consultando Deezer search: {exc}")
        return []

    def _chart_deezer(self, limit: int = 16) -> list[dict]:
        try:
            response = requests.get(
                f"{self.DEEZER_BASE}/chart/0/tracks",
                params={"limit": limit},
                timeout=8,
            )
            if response.status_code == 200:
                items = response.json().get("data") or []
                return [_normalize_deezer_track(t) for t in items]
        except requests.RequestException as exc:
            print(f"[MusicCatalog] Error consultando Deezer chart: {exc}")
        return []

    def search(self, query: str, type: str = "track", limit: int = 15) -> dict:
        cache_key = f"search:{query.strip().lower()}:{type}:{limit}"
        cached = self._cache_get(cache_key)
        if cached is not None:
            return cached

        if self._use_spotify():
            token = self.access_token or self._get_spotify_token()
            if token:
                try:
                    response = requests.get(
                        "https://api.spotify.com/v1/search",
                        headers={"Authorization": f"Bearer {token}"},
                        params={"q": query, "type": type, "limit": limit, "market": "ES"},
                        timeout=6,
                    )
                    if response.status_code == 200:
                        data = response.json()
                        items = data.get("tracks", {}).get("items", [])
                        if items:
                            self._cache_set(cache_key, data)
                            return data
                except requests.RequestException:
                    pass

        tracks = self._search_deezer(query, limit=limit)
        result = {"tracks": {"items": tracks}}
        if tracks:
            self._cache_set(cache_key, result)
        return result

    def get_recommendations(self, seed_genres: str | None = None, limit: int = 16) -> dict:
        normalized_genres = ",".join(
            sorted(g.strip().lower() for g in (seed_genres or "").split(",") if g.strip())
        )
        cache_key = f"recs:{normalized_genres}:{limit}"
        cached = self._cache_get(cache_key)
        if cached is not None:
            return cached

        if not seed_genres:
            result = {"tracks": self._chart_deezer(limit=limit)}
            if result["tracks"]:
                self._cache_set(cache_key, result)
            return result

        genres = [g.strip() for g in seed_genres.split(",") if g.strip()]
        if not genres:
            result = {"tracks": self._chart_deezer(limit=limit)}
            if result["tracks"]:
                self._cache_set(cache_key, result)
            return result

        per_genre = max(4, limit // len(genres) + 1)
        seen_ids: set[str] = set()
        collected: list[dict] = []

        for genre in genres[:4]:
            for track in self._search_deezer(genre, limit=per_genre):
                if track["id"] not in seen_ids:
                    seen_ids.add(track["id"])
                    collected.append(track)
                    if len(collected) >= limit:
                        result = {"tracks": collected}
                        self._cache_set(cache_key, result)
                        return result

        if not collected:
            collected = self._chart_deezer(limit=limit)

        result = {"tracks": collected}
        if collected:
            self._cache_set(cache_key, result)
        return result

    def get_new_releases(self, limit: int = 12) -> dict:
        cache_key = f"new_releases:{limit}"
        cached = self._cache_get(cache_key)
        if cached is not None:
            return cached
        result = {"tracks": self._chart_deezer(limit=limit)}
        if result["tracks"]:
            self._cache_set(cache_key, result)
        return result


spotify_client = MusicCatalogClient()
