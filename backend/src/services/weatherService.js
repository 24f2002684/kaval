const axios = require('axios');

/**
 * Fetches live weather from Open-Meteo (free, no API key required).
 * Falls back cleanly if network is unavailable.
 */
async function fetchLiveWeather(lat = 17.4447, lng = 78.4664) {
  const baseUrl = process.env.OPEN_METEO_BASE_URL || 'https://api.open-meteo.com/v1';
  try {
    const res = await axios.get(`${baseUrl}/forecast`, {
      params: {
        latitude: lat,
        longitude: lng,
        current: 'temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m,wind_gusts_10m',
        hourly: 'precipitation,wind_speed_10m',
        forecast_days: 1,
      },
      timeout: 6000,
    });

    const current = res.data?.current || {};
    const hourly = res.data?.hourly || {};
    return {
      source: 'open-meteo-live',
      temperatureC: current.temperature_2m ?? 28.4,
      humidityPct: current.relative_humidity_2m ?? 82,
      precipitationMm: current.precipitation ?? 0,
      windSpeedKmh: current.wind_speed_10m ?? 18,
      windGustsKmh: current.wind_gusts_10m ?? 29,
      hourlyTimes: (hourly.time || []).slice(0, 12),
      hourlyPrecipitation: (hourly.precipitation || []).slice(0, 12),
      hourlyWind: (hourly.wind_speed_10m || []).slice(0, 12),
      fetchedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      source: 'offline-baseline',
      temperatureC: 27.8,
      humidityPct: 86,
      precipitationMm: 4.2,
      windSpeedKmh: 24,
      windGustsKmh: 38,
      hourlyTimes: [],
      hourlyPrecipitation: [],
      hourlyWind: [],
      fetchedAt: new Date().toISOString(),
      note: 'Open-Meteo unreachable; showing baseline telemetry.',
    };
  }
}

/**
 * Geocodes an address string via OpenStreetMap Nominatim (free, no API key)
 * with progressive fallback queries (full -> locality+city+state -> city+state -> city).
 */
async function geocodeAddress(query) {
  const baseUrl = process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org';
  const cleaned = String(query || '')
    .replace(/\b(no\.?|flat|door|house|plot|#)\s*[a-z0-9\-\/]+,?\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const parts = cleaned
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  const candidates = [
    query,
    cleaned,
    parts.length >= 3 ? parts.slice(-3).join(', ') : null,
    parts.length >= 2 ? parts.slice(-2).join(', ') : null,
    parts.length >= 1 ? parts[parts.length - 1] : null,
  ].filter((v, i, arr) => v && v.length >= 2 && arr.indexOf(v) === i);

  for (const candidate of candidates) {
    try {
      const res = await axios.get(`${baseUrl}/search`, {
        params: { q: candidate, format: 'json', limit: 3 },
        headers: { 'User-Agent': 'OCTUS-Disaster-Resilience-App/1.0' },
        timeout: 6000,
      });
      const hits = (res.data || []).map((item) => ({
        displayName: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      }));
      if (hits.length > 0) {
        return { ok: true, matchedQuery: candidate, results: hits };
      }
    } catch {
      // Try next candidate
    }
  }

  // Fallback to Open-Meteo Geocoding API (reliable, zero rate-limit for city/town names)
  for (const candidate of candidates.slice().reverse()) {
    const cityToken = candidate.split(',')[0].trim();
    if (!cityToken || cityToken.length < 2) continue;
    try {
      const omRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name: cityToken, count: 3, language: 'en', format: 'json' },
        timeout: 5000,
      });
      const results = (omRes.data?.results || []).map((item) => ({
        displayName: [item.name, item.admin1, item.country].filter(Boolean).join(', '),
        lat: Number(item.latitude),
        lng: Number(item.longitude),
      }));
      if (results.length > 0) {
        return { ok: true, matchedQuery: cityToken, results };
      }
    } catch {
      // Try next token
    }
  }

  return {
    ok: false,
    results: [],
  };
}

module.exports = { fetchLiveWeather, geocodeAddress };
