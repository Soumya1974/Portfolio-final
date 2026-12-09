import axios from 'axios';

const GITHUB_USERNAME = 'Soumya1974';
const EVENTS_CACHE_KEY = `gh_public_events_${GITHUB_USERNAME}_v1`;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let memoryCache = null;
let inFlightRequest = null;

function readStorageCache() {
  try {
    const raw = localStorage.getItem(EVENTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.data)) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeStorageCache(data) {
  try {
    localStorage.setItem(
      EVENTS_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Ignore quota/storage errors
  }
}

/**
 * Fetches public GitHub events with deduplication, 5-minute caching,
 * and automatic stale-cache fallback if rate-limited (403).
 */
export async function getPublicGithubEvents(forceRefresh = false) {
  const now = Date.now();

  if (!forceRefresh) {
    if (memoryCache && now - memoryCache.timestamp < CACHE_TTL_MS) {
      return memoryCache.data;
    }

    const stored = readStorageCache();
    if (stored && now - stored.timestamp < CACHE_TTL_MS) {
      memoryCache = stored;
      return stored.data;
    }
  }

  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = axios
    .get(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`, {
      timeout: 6000,
    })
    .then((res) => {
      const data = Array.isArray(res.data) ? res.data : [];
      memoryCache = { 
        timestamp: Date.now(), 
        data 
      };
      writeStorageCache(data);
      return data;
    })
    .catch((err) => {
     
      const fallback = memoryCache || readStorageCache();
      if (fallback && fallback.data.length > 0) {
        return fallback.data;
      }
      throw err;
    })
    .finally(() => {
      inFlightRequest = null;
    });

  return inFlightRequest;
}
