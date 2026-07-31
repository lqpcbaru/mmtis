/**
 * http.js
 * A tiny fetch wrapper used by every live service (weather/wind/wave/tide/
 * Hijri). Live marine data has to survive being demoed offline or on a
 * flaky connection, so every call gets a hard timeout and a JSON parse
 * check — callers are expected to catch and fall back gracefully rather
 * than let a network hiccup blank the dashboard.
 */

export async function fetchJSON(url, { timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${new URL(url).host}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
