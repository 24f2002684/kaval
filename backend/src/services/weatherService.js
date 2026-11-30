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
 * Geocodes an address string via OpenStreetMap Nominatim (free, no API key).
 */
async function geocodeAddress(query) {
  const baseUrl = process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org';
  try {
    const res = await axios.get(`${baseUrl}/search`, {
      params: { q: query, format: 'json', limit: 3 },
      headers: { 'User-Agent': 'OCTUS-Disaster-Resilience-App/1.0' },
      timeout: 6000,
    });
    const hits = (res.data || []).map((item) => ({
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));
    return { ok: true, results: hits };
  } catch {
    return {
      ok: false,
      results: [
        {
          displayName: `${query} (Hyderabad Default Coordinates)`,
          lat: 17.4447,
          lng: 78.4664,
        },
      ],
    };
  }
}

module.exports = { fetchLiveWeather, geocodeAddress };
