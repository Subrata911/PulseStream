"""Full-length public music streaming service powered by the free Audius API."""

from concurrent.futures import ThreadPoolExecutor
import json
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

AUDIUS_API_BASE = "https://api.audius.co/v1"
AUDIUS_APP_NAME = "PulseStream"
MIN_FULL_DURATION_SEC = 45

CACHE_TTL_SECONDS = 300
_CACHE: dict[str, tuple[float, list[dict]]] = {}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) PulseStream/1.0",
    "Accept": "application/json",
}

LANGUAGE_QUERIES = {
    "Hindi": "hindi",
    "English": "english",
    "Bengali": "bengali",
    "Punjabi": "punjabi",
    "Tamil": "tamil",
    "Korean": "kpop",
}

AUDIUS_GENRES = {"Pop", "Hip-Hop/Rap", "Rock", "Electronic", "Soundtrack"}


def _normalize_audius_track(item: dict, default_language: str = "Global") -> dict | None:
    """Convert an Audius track payload into a full-length song entry."""
    track_id = item.get("id")
    duration_sec = item.get("duration") or 0
    if not track_id or duration_sec < MIN_FULL_DURATION_SEC:
        return None

    artwork = item.get("artwork") or {}
    cover_url = artwork.get("480x480") or artwork.get("1000x1000") or artwork.get("150x150") or ""
    user = item.get("user") or {}
    release_date = item.get("release_date") or item.get("created_at") or ""

    return {
        "id": f"audius_{track_id}",
        "external_id": str(track_id),
        "source": "audius",
        "is_full_track": True,
        "title": item.get("title") or "Unknown Track",
        "artist": user.get("name") or "Unknown Artist",
        "album": item.get("mood") or "Audius Full Stream",
        "genre": item.get("genre") or "Music",
        "language": default_language,
        "duration_ms": int(duration_sec) * 1000,
        "release_year": release_date[:4] if len(release_date) >= 4 else "",
        "cover_url": cover_url,
        "audio_url": f"{AUDIUS_API_BASE}/tracks/{track_id}/stream?app_name={AUDIUS_APP_NAME}",
        "play_count": item.get("play_count") or 0,
    }


def _fetch_audius_json(path: str, params: dict) -> list[dict]:
    """Perform a cached GET request against the Audius API."""
    query = urlencode({**params, "app_name": AUDIUS_APP_NAME})
    url = f"{AUDIUS_API_BASE}{path}?{query}"

    now = time.monotonic()
    cached = _CACHE.get(url)
    if cached and cached[0] > now:
        return cached[1]

    req = Request(url, headers=HEADERS)
    try:
        with urlopen(req, timeout=10) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Audius API unavailable: {exc}") from exc

    data = payload.get("data") or []
    _CACHE[url] = (now + CACHE_TTL_SECONDS, data)
    return data


def _collect_tracks(
    raw_items: list[dict],
    *,
    limit: int,
    default_language: str = "Global",
    max_duration_sec: int | None = None,
) -> list[dict]:
    """Normalize and deduplicate full-length tracks."""
    seen: set[str] = set()
    preferred: list[dict] = []
    fallback: list[dict] = []

    for raw in raw_items:
        track = _normalize_audius_track(raw, default_language=default_language)
        if not track or track["external_id"] in seen:
            continue
        seen.add(track["external_id"])

        dur_sec = track["duration_ms"] // 1000
        if max_duration_sec and dur_sec > max_duration_sec:
            fallback.append(track)
        else:
            preferred.append(track)

    combined = preferred if len(preferred) >= min(4, limit) else preferred + fallback
    return combined[:limit]


def fetch_trending_songs(
    *,
    genre: str | None = None,
    limit: int = 12,
    offset: int = 0,
    default_language: str = "Global",
) -> tuple[list[dict], bool]:
    """Fetch trending full-length tracks from Audius with pagination."""
    safe_limit = max(1, min(int(limit), 40))
    safe_offset = max(0, int(offset))
    params: dict[str, str | int] = {
        "limit": min(safe_limit + 8, 50),
        "offset": safe_offset,
        "time": "week",
    }
    if genre and genre in AUDIUS_GENRES:
        params["genre"] = genre

    raw_items = _fetch_audius_json("/tracks/trending", params)
    tracks = _collect_tracks(
        raw_items,
        limit=safe_limit,
        default_language=default_language,
        max_duration_sec=600,
    )
    has_more = len(raw_items) >= safe_limit
    return tracks, has_more


def fetch_search_songs(
    query: str,
    *,
    limit: int = 24,
    offset: int = 0,
    default_language: str = "Global",
    max_duration_sec: int | None = None,
) -> tuple[list[dict], bool]:
    """Search full-length tracks on Audius with pagination."""
    safe_limit = max(1, min(int(limit), 40))
    safe_offset = max(0, int(offset))
    clean_query = (query or "").strip() or "top hits"
    raw_items = _fetch_audius_json(
        "/tracks/search",
        {
            "query": clean_query,
            "limit": min(safe_limit + 8, 50),
            "offset": safe_offset,
        },
    )
    tracks = _collect_tracks(
        raw_items,
        limit=safe_limit,
        default_language=default_language,
        max_duration_sec=max_duration_sec,
    )
    has_more = len(raw_items) >= safe_limit
    return tracks, has_more


def fetch_home_sections() -> dict:
    """Fetch 5 curated sections of full-length tracks in parallel."""
    tasks = {
        "trending": lambda: fetch_trending_songs(limit=12)[0],
        "popular": lambda: fetch_search_songs("hindi", limit=12, default_language="Hindi", max_duration_sec=600)[0],
        "new_releases": lambda: fetch_trending_songs(genre="Pop", limit=12, default_language="English")[0],
        "hip_hop": lambda: fetch_trending_songs(genre="Hip-Hop/Rap", limit=12, default_language="English")[0],
        "recommended": lambda: fetch_search_songs("lofi chill", limit=12, max_duration_sec=600)[0],
    }

    def safe_run(fn):
        try:
            return fn()
        except RuntimeError:
            return []

    with ThreadPoolExecutor(max_workers=5) as executor:
        futures = {key: executor.submit(safe_run, fn) for key, fn in tasks.items()}
        return {key: future.result() for key, future in futures.items()}


def fetch_full_songs(
    *,
    query: str = "",
    genre: str = "",
    language: str = "",
    limit: int = 24,
    offset: int = 0,
) -> dict:
    """Fetch paginated full-length songs from Audius."""
    lang_term = LANGUAGE_QUERIES.get(language, "")
    default_lang = language if language and language != "All" else "Global"

    if not query.strip() and not lang_term and (not genre or genre == "All" or genre in AUDIUS_GENRES):
        songs, has_more = fetch_trending_songs(
            genre=genre if genre in AUDIUS_GENRES else None,
            limit=limit,
            offset=offset,
            default_language=default_lang,
        )
    else:
        search_term = " ".join(
            part
            for part in (
                query.strip(),
                lang_term,
                genre if genre and genre != "All" else "",
            )
            if part
        )
        songs, has_more = fetch_search_songs(
            search_term or "top hits",
            limit=limit,
            offset=offset,
            default_language=default_lang,
            max_duration_sec=None if query.strip() else 600,
        )

    return {
        "songs": songs,
        "count": len(songs),
        "has_more": has_more,
        "next_offset": offset + len(songs),
    }
