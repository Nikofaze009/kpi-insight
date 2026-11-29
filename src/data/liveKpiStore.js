const storageKey = 'kpi-insight-live-demo-kpis';

export function readLiveKpis(fallback) {
  try {
    const stored = sessionStorage.getItem(storageKey);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveLiveKpis(kpis) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(kpis));
  } catch {
    // The dashboard simulation still works if browser storage is unavailable.
  }
}
