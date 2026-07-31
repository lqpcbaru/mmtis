/**
 * weatherService.js
 * Live marine weather via Open-Meteo's free Forecast API — no API key, no
 * signup, CORS-friendly for direct browser calls. Confirmed against the
 * current Open-Meteo docs (open-meteo.com/en/docs) before wiring:
 *   - `current=` supports temperature_2m, relative_humidity_2m,
 *     apparent_temperature, pressure_msl, weather_code — but NOT
 *     visibility or precipitation_probability, which only exist in the
 *     `hourly=` arrays. We request both and read the hourly arrays at the
 *     index matching `current.time` (an exact string match — both come
 *     from the same response, so this avoids any local/browser timezone
 *     conversion bugs).
 *
 * Falls back to a static offline snapshot if the network call fails, so a
 * flaky connection never blanks the dashboard.
 *
 * @param {number} lat
 * @param {number} lon
 * @param {Date}   [date]
 */
import { fetchJSON } from '../utils/http.js';

const WMO_CODES = {
  0: { condition: 'Clear Sky', icon: 'sun' },
  1: { condition: 'Mainly Clear', icon: 'cloud-sun' },
  2: { condition: 'Partly Cloudy', icon: 'cloud-sun' },
  3: { condition: 'Overcast', icon: 'clouds' },
  45: { condition: 'Fog', icon: 'cloud-fog2' },
  48: { condition: 'Depositing Rime Fog', icon: 'cloud-fog2' },
  51: { condition: 'Light Drizzle', icon: 'cloud-drizzle' },
  53: { condition: 'Drizzle', icon: 'cloud-drizzle' },
  55: { condition: 'Dense Drizzle', icon: 'cloud-drizzle' },
  56: { condition: 'Freezing Drizzle', icon: 'cloud-sleet' },
  57: { condition: 'Dense Freezing Drizzle', icon: 'cloud-sleet' },
  61: { condition: 'Slight Rain', icon: 'cloud-rain' },
  63: { condition: 'Rain', icon: 'cloud-rain' },
  65: { condition: 'Heavy Rain', icon: 'cloud-rain-heavy' },
  66: { condition: 'Freezing Rain', icon: 'cloud-sleet' },
  67: { condition: 'Heavy Freezing Rain', icon: 'cloud-sleet' },
  71: { condition: 'Slight Snow', icon: 'cloud-snow' },
  73: { condition: 'Snow', icon: 'cloud-snow' },
  75: { condition: 'Heavy Snow', icon: 'cloud-snow' },
  77: { condition: 'Snow Grains', icon: 'cloud-snow' },
  80: { condition: 'Slight Rain Showers', icon: 'cloud-rain' },
  81: { condition: 'Rain Showers', icon: 'cloud-rain-heavy' },
  82: { condition: 'Violent Rain Showers', icon: 'cloud-rain-heavy' },
  85: { condition: 'Slight Snow Showers', icon: 'cloud-snow' },
  86: { condition: 'Heavy Snow Showers', icon: 'cloud-snow' },
  95: { condition: 'Thunderstorm', icon: 'cloud-lightning' },
  96: { condition: 'Thunderstorm with Hail', icon: 'cloud-lightning-rain' },
  99: { condition: 'Severe Thunderstorm with Hail', icon: 'cloud-lightning-rain' },
};

function describeWeatherCode(code) {
  return WMO_CODES[code] ?? { condition: 'Unknown', icon: 'question-circle' };
}

const OFFLINE_FALLBACK = {
  condition: 'Partly Cloudy',
  icon: 'cloud-sun',
  temperatureC: 29.4,
  feelsLikeC: 32.1,
  humidityPct: 78,
  pressureHpa: 1008.6,
  visibilityKm: 8.5,
  rainProbabilityPct: 34,
  source: 'offline-fallback',
};

export async function fetchWeather(lat, lon, date = new Date()) {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast'
      + `?latitude=${lat}&longitude=${lon}`
      + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,weather_code'
      + '&hourly=visibility,precipitation_probability'
      + '&forecast_days=1&timezone=auto';
    const data = await fetchJSON(url);

    const nowIndex = data.hourly.time.indexOf(data.current.time);
    const visibilityM = nowIndex >= 0 ? data.hourly.visibility[nowIndex] : data.hourly.visibility[0];
    const rainProbabilityPct = nowIndex >= 0 ? data.hourly.precipitation_probability[nowIndex] : data.hourly.precipitation_probability[0];
    const { condition, icon } = describeWeatherCode(data.current.weather_code);

    return {
      condition,
      icon,
      temperatureC: data.current.temperature_2m,
      feelsLikeC: data.current.apparent_temperature,
      humidityPct: Math.round(data.current.relative_humidity_2m),
      pressureHpa: data.current.pressure_msl,
      visibilityKm: (visibilityM ?? 10000) / 1000,
      rainProbabilityPct: rainProbabilityPct ?? 0,
      updatedAt: new Date().toISOString(),
      source: 'open-meteo',
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[weatherService] live fetch failed, using offline fallback:', err.message);
    return { ...OFFLINE_FALLBACK, updatedAt: date.toISOString() };
  }
}
