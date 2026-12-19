import re
from threading import Lock
import requests
from cachetools import TTLCache

_LRC_TIME_RE = re.compile(r"\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]")


def parse_lrc_lines(synced_lrc: str | None) -> list[dict]:
    """Convierte texto LRC ('[01:12.40] Línea') en lista ordenada de {time_ms, text}."""
    if not synced_lrc or not isinstance(synced_lrc, str):
        return []

    parsed: list[dict] = []
    for raw_line in synced_lrc.splitlines():
        matches = list(_LRC_TIME_RE.finditer(raw_line))
        if not matches:
            continue
        lyric_text = _LRC_TIME_RE.sub("", raw_line).strip()
        if not lyric_text:
            continue

        for match in matches:
            mins = int(match.group(1))
            secs = int(match.group(2))
            frac = match.group(3) or "0"
            if len(frac) == 1:
                ms = int(frac) * 100
            elif len(frac) == 2:
                ms = int(frac) * 10
            else:
                ms = int(frac[:3])

            time_ms = (mins * 60 + secs) * 1000 + ms
            parsed.append({"time_ms": time_ms, "text": lyric_text})

    parsed.sort(key=lambda item: item["time_ms"])
    return parsed


class LyricsService:
    """
    Cliente ligero para LRCLIB (API pública open-source sin API key)
    con caché TTL en memoria de 30 minutos.
    """

    LRCLIB_BASE = "https://lrclib.net/api"
    USER_AGENT = "SonoraWebPlayer/1.0 (https://github.com/sonora)"

    def __init__(self):
        self._cache: TTLCache = TTLCache(maxsize=256, ttl=1800)
        self._lock = Lock()

    def _cache_get(self, key: str):
        with self._lock:
            return self._cache.get(key)

    def _cache_set(self, key: str, value: dict) -> None:
        with self._lock:
            self._cache[key] = value

    def _normalize_entry(self, entry: dict) -> dict:
        synced_raw = entry.get("syncedLyrics") or ""
        plain_raw = (entry.get("plainLyrics") or "").strip()
        instrumental = bool(entry.get("instrumental", False))
        lines = parse_lrc_lines(synced_raw)

        return {
            "found": bool(lines or plain_raw or instrumental),
            "instrumental": instrumental,
            "track_name": entry.get("trackName") or "",
            "artist_name": entry.get("artistName") or "",
            "album_name": entry.get("albumName") or "",
            "synced": len(lines) > 0,
            "lines": lines,
            "plain_lyrics": plain_raw,
            "source": "lrclib",
        }

    def get_lyrics(
        self,
        track_name: str,
        artist_name: str,
        album_name: str = "",
        duration_sec: int | None = None,
    ) -> dict:
        clean_track = track_name.strip()
        clean_artist = artist_name.strip()
        clean_album = album_name.strip()

        cache_key = f"{clean_artist.lower()}::{clean_track.lower()}::{clean_album.lower()}"
        cached = self._cache_get(cache_key)
        if cached is not None:
            return cached

        headers = {"User-Agent": self.USER_AGENT}

        # 1. Intento exacto en /api/get
        params: dict[str, str | int] = {
            "track_name": clean_track,
            "artist_name": clean_artist,
        }
        if clean_album:
            params["album_name"] = clean_album
        if duration_sec and duration_sec > 0:
            params["duration"] = duration_sec

        try:
            res = requests.get(
                f"{self.LRCLIB_BASE}/get",
                params=params,
                headers=headers,
                timeout=6,
            )
            if res.status_code == 200:
                payload = self._normalize_entry(res.json())
                if payload["found"]:
                    self._cache_set(cache_key, payload)
                    return payload
        except requests.RequestException:
            pass

        # 2. Fallback por búsqueda flexible en /api/search
        try:
            res = requests.get(
                f"{self.LRCLIB_BASE}/search",
                params={"track_name": clean_track, "artist_name": clean_artist},
                headers=headers,
                timeout=6,
            )
            if res.status_code == 200:
                items = res.json()
                if isinstance(items, list) and items:
                    # Priorizar resultados que traigan letras sincronizadas
                    best = next(
                        (it for it in items if isinstance(it, dict) and it.get("syncedLyrics")),
                        items[0],
                    )
                    if isinstance(best, dict):
                        payload = self._normalize_entry(best)
                        if payload["found"]:
                            self._cache_set(cache_key, payload)
                            return payload
        except requests.RequestException:
            pass

        empty = {
            "found": False,
            "instrumental": False,
            "track_name": clean_track,
            "artist_name": clean_artist,
            "album_name": clean_album,
            "synced": False,
            "lines": [],
            "plain_lyrics": "",
            "source": "lrclib",
        }
        self._cache_set(cache_key, empty)
        return empty


lyrics_service = LyricsService()
