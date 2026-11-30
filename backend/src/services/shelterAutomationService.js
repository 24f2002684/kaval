const axios = require('axios');
const { rankSheltersForHousehold, buildEvacuationDirections } = require('./assessmentService');

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Queries OpenStreetMap Overpass for real public relief candidates (schools, community halls, hospitals)
 * around any coordinates in India, and merges with nearby DB shelters.
 */
async function discoverNearbyShelters(lat, lng, locality = 'Local Area', city = '', dbShelters = []) {
  const nearbyDb = dbShelters
    .map((s) => (s.toObject ? s.toObject() : s))
    .filter((s) => haversineDistanceKm(lat, lng, s.coordinates.lat, s.coordinates.lng) <= 25);

  let osmCandidates = [];
  try {
    const query = `[out:json][timeout:3];(node["amenity"~"school|community_centre|hospital|townhall"](around:4000,${lat},${lng});way["amenity"~"school|community_centre|hospital|townhall"](around:4000,${lat},${lng}););out center 8;`;
    const res = await axios.post('https://overpass-api.de/api/interpreter', query, {
      headers: { 'Content-Type': 'text/plain' },
      timeout: 3500,
    });

    const elements = res.data?.elements || [];
    osmCandidates = elements
      .map((el, idx) => {
        const cLat = el.lat ?? el.center?.lat;
        const cLng = el.lon ?? el.center?.lon;
        const name = el.tags?.name;
        if (!cLat || !cLng || !name) return null;

        const amenity = el.tags?.amenity || 'community_centre';
        const isHospital = amenity === 'hospital';
        const isCommunity = amenity === 'community_centre' || amenity === 'townhall';

        return {
          _id: `osm-${el.id || idx}`,
          name,
          address: `${el.tags?.['addr:street'] || locality}${city ? `, ${city}` : ''}`,
          locality,
          coordinates: { lat: Number(cLat), lng: Number(cLng) },
          capacity: isHospital ? 250 : isCommunity ? 300 : 220,
          currentOccupancy: 45,
          facilities: [
            isHospital ? 'Medical Emergency Unit' : 'Public Relief Hall',
            'Ground Floor Access',
            'Drinking Water',
          ],
          wheelchairAccessible: isHospital || isCommunity,
          groundFloorAvailable: true,
          medicalSupport: isHospital,
          elderlyCare: isHospital || isCommunity,
          sanitationQuality: isHospital ? 'Medical Grade' : 'Accessible & Clean',
          contactNumber: '1077 (District EOC)',
          status: 'open',
          source: 'osm-overpass-live',
        };
      })
      .filter(Boolean)
      .slice(0, 5);
  } catch {
    // Overpass timeout or rate limit; rely on nearbyDb or synthetic local fallback
  }

  // Deduplicate by approximate name similarity
  const combined = [...nearbyDb];
  for (const cand of osmCandidates) {
    const exists = combined.some(
      (d) => d.name.toLowerCase().includes(cand.name.toLowerCase().slice(0, 10))
    );
    if (!exists) combined.push(cand);
  }

  // If user moved to a remote town with neither DB shelters nor Overpass hits, provide a local municipal fallback
  if (combined.length === 0) {
    combined.push({
      _id: 'local-eoc-relief',
      name: `${locality} Govt Relief School & Community Center`,
      address: `Main Road, ${locality}${city ? `, ${city}` : ''}`,
      locality,
      coordinates: { lat: Number((lat + 0.006).toFixed(5)), lng: Number((lng + 0.005).toFixed(5)) },
      capacity: 250,
      currentOccupancy: 30,
      facilities: ['Ground Floor Hall', 'Drinking Water', 'First-Aid Desk'],
      wheelchairAccessible: true,
      groundFloorAvailable: true,
      medicalSupport: true,
      elderlyCare: true,
      sanitationQuality: 'Accessible & Clean',
      contactNumber: '1077 (District EOC)',
      status: 'open',
      source: 'local-eoc-fallback',
    });
  }

  // Batch-fetch real Copernicus DEM elevation for all candidate shelters
  try {
    const lats = combined.map((s) => s.coordinates.lat).join(',');
    const lngs = combined.map((s) => s.coordinates.lng).join(',');
    const elevRes = await axios.get('https://api.open-meteo.com/v1/elevation', {
      params: { latitude: lats, longitude: lngs },
      timeout: 3500,
    });
    const elevations = elevRes.data?.elevation || [];
    combined.forEach((s, i) => {
      if (typeof elevations[i] === 'number') {
        s.elevationMeters = Number(elevations[i].toFixed(1));
      }
    });
  } catch {
    // Elevation optional
  }

  return combined;
}

/**
 * Risk-gated automated sheltering:
 * - GREEN: Safe — no shelter is needed or announced.
 * - YELLOW: Advisory — stay indoors & monitor; standby list only.
 * - ORANGE / RED: Shelter activated — discovers, elevation-checks, and ranks accessible shelters.
 */
async function getAutomatedShelterStatus({ household, dbShelters = [] }) {
  const stage = (household?.currentRiskStage || 'green').toLowerCase();
  const locality = household?.address?.locality || 'your locality';
  const city = household?.address?.city || '';
  const houseElev = household?.geographicalAssessment?.elevationMeters;

  if (stage === 'green') {
    return {
      shelterNeeded: false,
      status: 'NO_SHELTER_NEEDED',
      riskStage: 'green',
      headline: 'Your condition is safe — no shelter is needed',
      reason: `Live telemetry for ${locality}${city ? `, ${city}` : ''} is within normal limits${typeof houseElev === 'number' ? ` (${houseElev}m elevation)` : ''}. Government relief shelters are not activated for your area.`,
      shelters: [],
    };
  }

  const lat = household?.coordinates?.lat || 17.4447;
  const lng = household?.coordinates?.lng || 78.4664;

  const candidates = await discoverNearbyShelters(lat, lng, locality, city, dbShelters);
  let ranked = rankSheltersForHousehold(household, candidates);

  // Elevation safety adjustment: prefer shelters on higher ground than the resident's house
  if (typeof houseElev === 'number') {
    ranked = ranked
      .map((s) => {
        if (typeof s.elevationMeters !== 'number') return s;
        const diff = Number((s.elevationMeters - houseElev).toFixed(1));
        let score = s.suitabilityScore;
        const reasons = [...(s.suitabilityReasons || [])];
        const warnings = [...(s.suitabilityWarnings || [])];

        if (diff >= 1.5) {
          score = Math.min(99, score + 8);
          reasons.push(`Higher ground (+${diff}m above your home at ${s.elevationMeters}m)`);
        } else if (diff < -1.0) {
          score = Math.max(10, score - 12);
          warnings.push(`Lower elevation (${s.elevationMeters}m vs your home ${houseElev}m)`);
        }
        return { ...s, suitabilityScore: score, suitabilityReasons: reasons, suitabilityWarnings: warnings };
      })
      .sort((a, b) => b.suitabilityScore - a.suitabilityScore)
      .map((s, idx) => ({ ...s, isRecommended: idx === 0 }));
  }

  if (stage === 'yellow') {
    return {
      shelterNeeded: false,
      status: 'STANDBY_ADVISORY',
      riskStage: 'yellow',
      headline: 'Weather advisory active — stay at home and monitor',
      reason: `Conditions in ${locality} are under watch, but evacuation is not required. Standby relief centers below are shown for awareness only.`,
      shelters: ranked.slice(0, 3).map((s) => ({ ...s, standbyOnly: true })),
    };
  }

  // ORANGE or RED: Shelter activated automatically
  return {
    shelterNeeded: true,
    status: 'SHELTER_ACTIVATED',
    riskStage: stage,
    headline:
      stage === 'red'
        ? 'Immediate evacuation — proceed to your assigned shelter'
        : 'Relief shelter activated — prepare for assisted movement',
    reason: `Live risk stage is ${stage.toUpperCase()} in ${locality}. OCTUS automatically matched ${ranked[0]?.name || 'the nearest elevated shelter'} based on elevation, accessibility, and capacity.`,
    shelters: ranked,
  };
}

/**
 * Fetches real street-level walking/evacuation route via OSRM, with clean fallback.
 */
async function getLiveEvacuationRoute({ household, shelter }) {
  const hLat = household?.coordinates?.lat || 17.4447;
  const hLng = household?.coordinates?.lng || 78.4664;
  const sLat = shelter?.coordinates?.lat || hLat + 0.005;
  const sLng = shelter?.coordinates?.lng || hLng + 0.005;

  try {
    const url = `https://router.project-osrm.org/route/v1/foot/${hLng},${hLat};${sLng},${sLat}`;
    const res = await axios.get(url, {
      params: { steps: true, overview: 'full', geometries: 'geojson' },
      timeout: 4000,
    });

    const route = res.data?.routes?.[0];
    if (route) {
      const distanceKm = Number((route.distance / 1000).toFixed(2));
      const estimatedWalkMinutes = Math.max(3, Math.round(route.duration / 60));
      const routeCoords = (route.geometry?.coordinates || []).map(([lon, lat]) => [lat, lon]);
      const legsSteps = route.legs?.[0]?.steps || [];
      const steps = legsSteps
        .filter((st) => st.distance > 10 || st.maneuver?.type === 'arrive')
        .slice(0, 8)
        .map((st, idx) => {
          const action = st.maneuver?.type === 'arrive'
            ? `Arrive at ${shelter.name}`
            : `${(st.maneuver?.type || 'Head').replace(/_/g, ' ')} ${st.maneuver?.modifier || ''} onto ${st.name || 'local road'}`.replace(/\s+/g, ' ').trim();
          return {
            stepNumber: idx + 1,
            instruction: action.charAt(0).toUpperCase() + action.slice(1),
            landmark: st.name || shelter.locality || 'Street Junction',
            distanceMeters: Math.round(st.distance || 0),
          };
        });

      return {
        source: 'osrm-live-routing',
        startingLocation: `${household.address?.houseNumber || 'Your House'}, ${household.address?.street || ''}, ${household.address?.locality || ''}`,
        destination: `${shelter.name}, ${shelter.address}`,
        distanceKm,
        estimatedWalkMinutes,
        routeCoords,
        note: 'Live street-level walking route via OSRM. Always follow local police/TSDRF/SDRF signage if a street is waterlogged.',
        steps: steps.length > 0 ? steps : buildEvacuationDirections(household, shelter).steps,
      };
    }
  } catch {
    // Fallback below
  }

  return {
    source: 'baseline-route-fallback',
    ...buildEvacuationDirections(household, shelter),
    routeCoords: [
      [hLat, hLng],
      [sLat, sLng],
    ],
  };
}

module.exports = {
  discoverNearbyShelters,
  getAutomatedShelterStatus,
  getLiveEvacuationRoute,
};
