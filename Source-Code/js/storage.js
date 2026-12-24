// ColourCalm — Offline-First IndexedDB & localStorage Persistence Layer

const PREFS_KEY = "colourcalm_prefs_v1";
const DB_NAME = "colourcalm_db";
const DB_VERSION = 1;
const STORE_ARTWORKS = "artworks";

const DEFAULT_PALETTES = [
  {
    id: "pastel-meadow",
    name: "Pastel Meadow",
    colors: ["#CDB4DB", "#FFC8DD", "#FFAFCC", "#BDE0FE", "#A2D2FF", "#B8E0D2", "#FDE4CF", "#FFFFFF"]
  },
  {
    id: "sunset-calm",
    name: "Sunset Calm",
    colors: ["#FFADAD", "#FFD6A5", "#FDFFB6", "#CAFFBF", "#9BF6FF", "#A0C4FF", "#BDB2FF", "#FFFFFF"]
  },
  {
    id: "earthy-sage",
    name: "Earthy Sage",
    colors: ["#CCD5AE", "#E9EDC9", "#FEFAE0", "#FAEDCD", "#D4A373", "#A3B18A", "#DAD7CD", "#FFFFFF"]
  }
];

function getDefaultPrefs() {
  return {
    customPalettes: structuredClone(DEFAULT_PALETTES),
    dailyActivity: {},
    soundSettings: { activeTrack: null, volume: 0.45 }
  };
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return getDefaultPrefs();
    const parsed = JSON.parse(raw);
    return {
      customPalettes: Array.isArray(parsed.customPalettes) && parsed.customPalettes.length
        ? parsed.customPalettes
        : structuredClone(DEFAULT_PALETTES),
      dailyActivity: parsed.dailyActivity && typeof parsed.dailyActivity === "object"
        ? parsed.dailyActivity
        : {},
      soundSettings: parsed.soundSettings || { activeTrack: null, volume: 0.45 }
    };
  } catch {
    return getDefaultPrefs();
  }
}

export function savePrefs(prefs) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function recordActivity({ mindfulMinutes = 0, artworksSaved = 0, regionsColoured = 0 } = {}) {
  const prefs = loadPrefs();
  const key = getTodayKey();
  const current = prefs.dailyActivity[key] || {
    mindfulMinutes: 0,
    artworksSaved: 0,
    regionsColoured: 0
  };
  prefs.dailyActivity[key] = {
    mindfulMinutes: current.mindfulMinutes + mindfulMinutes,
    artworksSaved: current.artworksSaved + artworksSaved,
    regionsColoured: current.regionsColoured + regionsColoured
  };
  savePrefs(prefs);
  window.dispatchEvent(new CustomEvent("colourcalm:activity-updated"));
  return prefs.dailyActivity[key];
}

export function getLast7DaysActivity() {
  const prefs = loadPrefs();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getTodayKey(d);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    const entry = prefs.dailyActivity[key] || {
      mindfulMinutes: 0,
      artworksSaved: 0,
      regionsColoured: 0
    };
    days.push({ date: key, label, ...entry });
  }
  return days;
}

export function resetAllLocalData() {
  localStorage.removeItem(PREFS_KEY);
  return new Promise((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_ARTWORKS)) {
        db.createObjectStore(STORE_ARTWORKS, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveArtwork(artwork) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ARTWORKS, "readwrite");
    tx.objectStore(STORE_ARTWORKS).put(artwork);
    tx.oncomplete = () => {
      db.close();
      resolve(artwork);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getAllArtworks() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ARTWORKS, "readonly");
    const req = tx.objectStore(STORE_ARTWORKS).getAll();
    req.onsuccess = () => {
      db.close();
      const items = (req.result || []).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      resolve(items);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function deleteArtwork(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ARTWORKS, "readwrite");
    tx.objectStore(STORE_ARTWORKS).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}
