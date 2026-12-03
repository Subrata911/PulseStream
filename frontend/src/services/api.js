const API_BASE = import.meta.env.VITE_API_URL || "/api";
const AUDIUS_API_BASE = "https://api.audius.co/v1";
const AUDIUS_APP_NAME = "PulseStream";
const MIN_FULL_DURATION_SEC = 45;

const LANGUAGE_QUERIES = {
  Hindi: "hindi",
  English: "english",
  Bengali: "bengali",
  Punjabi: "punjabi",
  Tamil: "tamil",
  Korean: "kpop",
};

const AUDIUS_GENRES = new Set(["Pop", "Hip-Hop/Rap", "Rock", "Electronic", "Soundtrack"]);

function normalizeAudiusTrack(item, defaultLanguage = "Global") {
  const trackId = item?.id;
  const durationSec = item?.duration || 0;
  if (!trackId || durationSec < MIN_FULL_DURATION_SEC) return null;

  const artwork = item.artwork || {};
  const releaseDate = item.release_date || item.created_at || "";

  return {
    id: `audius_${trackId}`,
    external_id: String(trackId),
    source: "audius",
    is_full_track: true,
    title: item.title || "Unknown Track",
    artist: item.user?.name || "Unknown Artist",
    album: item.mood || "Audius Full Stream",
    genre: item.genre || "Music",
    language: defaultLanguage,
    duration_ms: Number(durationSec) * 1000,
    release_year: releaseDate.slice(0, 4),
    cover_url: artwork["480x480"] || artwork["1000x1000"] || artwork["150x150"] || "",
    audio_url: `${AUDIUS_API_BASE}/tracks/${trackId}/stream?app_name=${AUDIUS_APP_NAME}`,
  };
}

async function fetchAudiusDirect(path, params, { limit = 12, language = "Global", maxDurationSec = null } = {}) {
  const query = new URLSearchParams({ ...params, app_name: AUDIUS_APP_NAME });
  const res = await fetch(`${AUDIUS_API_BASE}${path}?${query.toString()}`);
  if (!res.ok) throw new Error(`Audius API failed (${res.status})`);
  const payload = await res.json();
  const rawItems = payload.data || [];

  const seen = new Set();
  const preferred = [];
  const fallback = [];
  for (const raw of rawItems) {
    const track = normalizeAudiusTrack(raw, language);
    if (!track || seen.has(track.external_id)) continue;
    seen.add(track.external_id);
    if (maxDurationSec && track.duration_ms / 1000 > maxDurationSec) {
      fallback.push(track);
    } else {
      preferred.push(track);
    }
  }
  const combined = preferred.length >= Math.min(4, limit) ? preferred : [...preferred, ...fallback];
  return {
    songs: combined.slice(0, limit),
    hasMore: rawItems.length >= limit,
  };
}

async function fetchFullDirect({ query = "", genre = "", language = "", limit = 24, offset = 0 } = {}) {
  const langTerm = LANGUAGE_QUERIES[language] || "";
  const defaultLang = language && language !== "All" ? language : "Global";

  let res;
  if (!query.trim() && !langTerm && (!genre || genre === "All" || AUDIUS_GENRES.has(genre))) {
    res = await fetchAudiusDirect(
      "/tracks/trending",
      {
        ...(genre && AUDIUS_GENRES.has(genre) ? { genre } : {}),
        limit: String(limit + 8),
        offset: String(offset),
        time: "week",
      },
      { limit, language: defaultLang, maxDurationSec: 600 }
    );
  } else {
    const searchTerm = [query.trim(), langTerm, genre && genre !== "All" ? genre : ""].filter(Boolean).join(" ");
    res = await fetchAudiusDirect(
      "/tracks/search",
      {
        query: searchTerm || "top hits",
        limit: String(limit + 8),
        offset: String(offset),
      },
      { limit, language: defaultLang, maxDurationSec: query.trim() ? null : 600 }
    );
  }

  return {
    source: "audius",
    songs: res.songs,
    count: res.songs.length,
    has_more: res.hasMore,
    next_offset: offset + res.songs.length,
  };
}

async function requestJson(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.detail || `Request failed (${response.status})`);
  }
  return data;
}

export function fetchHealth() {
  return requestJson("/health/");
}

export async function fetchHomeSongs() {
  try {
    return await requestJson("/songs/?grouped=true");
  } catch {
    const [trending, popular, newReleases, hipHop, recommended] = await Promise.all([
      fetchAudiusDirect("/tracks/trending", { limit: "20", time: "week" }, { limit: 12, maxDurationSec: 600 })
        .then((r) => r.songs)
        .catch(() => []),
      fetchAudiusDirect("/tracks/search", { query: "hindi", limit: "20" }, { limit: 12, language: "Hindi", maxDurationSec: 600 })
        .then((r) => r.songs)
        .catch(() => []),
      fetchAudiusDirect("/tracks/trending", { genre: "Pop", limit: "20", time: "week" }, { limit: 12, language: "English", maxDurationSec: 600 })
        .then((r) => r.songs)
        .catch(() => []),
      fetchAudiusDirect("/tracks/trending", { genre: "Hip-Hop/Rap", limit: "20", time: "week" }, { limit: 12, language: "English", maxDurationSec: 600 })
        .then((r) => r.songs)
        .catch(() => []),
      fetchAudiusDirect("/tracks/search", { query: "lofi chill", limit: "20" }, { limit: 12, maxDurationSec: 600 })
        .then((r) => r.songs)
        .catch(() => []),
    ]);

    return {
      source: "Audius Full-Length Public API (Direct)",
      sections: { trending, popular, new_releases: newReleases, hip_hop: hipHop, recommended },
    };
  }
}

export async function fetchFilteredSongs({ genre = "", language = "", limit = 24, offset = 0 } = {}) {
  const params = new URLSearchParams();
  if (genre && genre !== "All") params.set("genre", genre);
  if (language && language !== "All") params.set("language", language);
  params.set("limit", String(limit));
  params.set("offset", String(offset));

  try {
    return await requestJson(`/songs/?${params.toString()}`);
  } catch {
    return fetchFullDirect({ genre, language, limit, offset });
  }
}

export async function searchSongs(query, { genre = "", language = "", limit = 24, offset = 0 } = {}) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (genre && genre !== "All") params.set("genre", genre);
  if (language && language !== "All") params.set("language", language);
  params.set("limit", String(limit));
  params.set("offset", String(offset));

  try {
    return await requestJson(`/songs/search/?${params.toString()}`);
  } catch {
    return fetchFullDirect({ query, genre, language, limit, offset });
  }
}
