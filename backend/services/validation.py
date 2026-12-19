import time
from collections import defaultdict, deque
from threading import Lock
from urllib.parse import urlparse

from flask import request


def get_json_dict() -> dict | None:
    """Devuelve el cuerpo JSON solo si es un objeto dict; si falta, devuelve {}; si es otro tipo JSON, None."""
    raw = request.get_json(silent=True)
    if raw is None:
        return {}
    if isinstance(raw, dict):
        return raw
    return None


def parse_limit(raw: str | None, default: int = 16, max_val: int = 40) -> int:
    try:
        val = int(raw) if raw is not None and str(raw).strip() != "" else default
    except (TypeError, ValueError):
        val = default
    return max(1, min(val, max_val))


def clamp_str(raw: object, max_len: int, default: str = "") -> str:
    if not isinstance(raw, str):
        return default
    cleaned = raw.strip()
    if not cleaned:
        return default
    return cleaned[:max_len]


def sanitize_http_url(raw: object, allow_relative_covers: bool = False) -> tuple[bool, str]:
    """
    Valida URL opcional.
    Retorna (True, "") si viene vacía/None; (True, url) si es http/https válida (o /covers/... o /api/uploads/...);
    (False, "") si el esquema o formato es inválido.
    """
    if raw is None:
        return True, ""
    if not isinstance(raw, str):
        return False, ""
    val = raw.strip()
    if not val:
        return True, ""
    if len(val) > 2048:
        return False, ""
    if allow_relative_covers and (
        val.startswith("/covers/") or val.startswith("/api/uploads/")
    ) and ".." not in val:
        return True, val
    parsed = urlparse(val)
    if parsed.scheme in ("http", "https") and parsed.netloc:
        return True, val
    return False, ""


ALLOWED_BANNER_PRESETS = frozenset({"preset:ember", "preset:midnight", "preset:forest", "preset:obsidian"})


def sanitize_banner_value(raw: object) -> tuple[bool, str]:
    if raw is None:
        return True, ""
    if not isinstance(raw, str):
        return False, ""
    val = raw.strip()
    if not val:
        return True, ""
    if val in ALLOWED_BANNER_PRESETS:
        return True, val
    return sanitize_http_url(val, allow_relative_covers=True)


def detect_image_extension(data: bytes) -> str | None:
    """Detecta tipo de imagen real leyendo magic bytes (PNG, JPEG, GIF87a/89a, WEBP)."""
    if len(data) < 12:
        return None
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"GIF87a") or data.startswith(b"GIF89a"):
        return "gif"
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return "webp"
    return None


def sanitize_duration_ms(raw: object) -> int | None:
    if raw is None or isinstance(raw, bool):
        return None
    try:
        val = int(raw)
        if 0 <= val <= 86_400_000:
            return val
    except (TypeError, ValueError):
        return None
    return None


class SlidingWindowRateLimiter:
    """Rate limiter ligero en memoria por ventana deslizante (thread-safe)."""

    def __init__(self, max_requests: int = 15, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def is_allowed(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                retry_after = max(1, int(self.window_seconds - (now - bucket[0])))
                return False, retry_after
            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()
