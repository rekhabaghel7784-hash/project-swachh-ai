import {
  INITIAL_CLASSIFICATION_STATS,
  INITIAL_COMPLAINTS,
  INITIAL_HOTSPOTS,
  INITIAL_RECYCLING_LOGS
} from '../data/jabalpurData';

const STORAGE_KEY = 'swachh_ai_jabalpur_state_v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getInitialState() {
  return {
    version: 1,
    hotspots: clone(INITIAL_HOTSPOTS),
    complaints: clone(INITIAL_COMPLAINTS),
    recyclingLogs: clone(INITIAL_RECYCLING_LOGS),
    classificationStats: clone(INITIAL_CLASSIFICATION_STATS),
    classificationHistory: [],
    lastUpdated: new Date().toISOString()
  };
}

export function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getInitialState();
      savePersistedState(seed);
      return { state: seed, error: null };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.complaints)) {
      const seed = getInitialState();
      savePersistedState(seed);
      return { state: seed, error: null };
    }
    return { state: parsed, error: null };
  } catch (err) {
    return {
      state: getInitialState(),
      error: `Storage read error (${err.message}). Using session fallback.`
    };
  }
}

export function savePersistedState(nextState) {
  try {
    const payload = {
      ...nextState,
      version: 1,
      lastUpdated: new Date().toISOString()
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error:
        err.name === 'QuotaExceededError'
          ? 'Browser storage quota exceeded. Try removing large uploaded photos or resetting demo data.'
          : `Failed to persist data: ${err.message}`
    };
  }
}

export function resetPersistedState() {
  const seed = getInitialState();
  savePersistedState(seed);
  return seed;
}

export function generateTrackingId(prefix = 'SWC-JBP') {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomDigits}`;
}
