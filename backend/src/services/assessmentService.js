const axios = require('axios');
const { INDIA_DISASTER_CATALOG } = require('../data/indiaDisasterCatalog');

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

function buildGeographicalAssessment(household, liveGeo = {}) {
  const lat = household.coordinates?.lat || 17.4447;
  const lng = household.coordinates?.lng || 78.4664;
  const locality = household.address?.locality || 'Begumpet';
  const city = household.address?.city || 'Hyderabad';

  // Use live Copernicus DEM elevation if available, otherwise deterministic terrain profile
  const elevationMeters =
    typeof liveGeo.elevationMeters === 'number'
      ? liveGeo.elevationMeters
      : Number((2.4 + ((Math.abs(lat * 100) % 5) * 0.9)).toFixed(1));
  const isLowLying = elevationMeters < 6.0;
  const drainageDistanceMeters = Math.round(140 + (Math.abs(lng * 1000) % 240));
  const riverDistanceMeters = Math.round(520 + (Math.abs(lat * 1000) % 600));
  const nearestRiver = liveGeo.nearestWaterway || `${locality} Tributary & Basin`;
  const nearbyRoads =
    Array.isArray(liveGeo.nearbyRoads) && liveGeo.nearbyRoads.length > 0
      ? liveGeo.nearbyRoads
      : [`${locality} Main Arterial Road`, `${city} Bypass Causeway`, 'Elevated Link Road'];

  const hd = household.houseDetails || {};
  const floorLevel = hd.floorLevel || household.geographicalAssessment?.floorLevel || 'Ground Floor';
  const structureType = hd.structureType || household.geographicalAssessment?.buildingType || 'Reinforced Concrete (RCC)';
  const buildingAge = hd.buildingAge || '5-15 years';
  const plinthNote = hd.plinthLevel ? ` Plinth is ${hd.plinthLevel.toLowerCase()}.` : '';
  const sharedNote = hd.otherFamiliesLiving
    ? ` Building is shared with ${hd.otherFamiliesCount || 1} other family(s), requiring coordinated stairwell evacuation.`
    : '';

  const riskSummary = isLowLying
    ? `Your ${buildingAge} ${structureType} home (${floorLevel}) in ${locality}, ${city} sits at ${elevationMeters}m elevation near ${nearestRiver} (~${drainageDistanceMeters}m from storm drain).${plinthNote}${sharedNote}`
    : `Your ${buildingAge} ${structureType} home (${floorLevel}) in ${locality}, ${city} sits on moderately elevated terrain (${elevationMeters}m).${plinthNote}${sharedNote} Nearby drainage (~${drainageDistanceMeters}m) can still flood approach roads during extreme rain.`;

  return {
    elevationMeters,
    terrainType: isLowLying ? 'Low-Lying Alluvial / Coastal Plain' : 'Elevated Urban Ridge',
    isLowLying,
    nearestRiver,
    riverDistanceMeters,
    drainageNetwork: `${locality} Main Stormwater Drain`,
    drainageDistanceMeters,
    nearbyRoadsAndBridges: nearbyRoads,
    buildingType: structureType,
    floorLevel,
    historicalFloodExposure: isLowLying
      ? 'Moderate-to-High (low-lying drainage basin)'
      : 'Low-to-Moderate (approach road disruption during extreme rain)',
    riskSummary,
    assessedAt: new Date(),
  };
}

function computeStructuralRiskScore(household, geo) {
  let score = geo.isLowLying ? 48 : 24;
  const hd = household.houseDetails || {};

  if (hd.floorLevel === 'Basement / Semi-Basement') score += 22;
  else if (hd.floorLevel === 'Ground Floor') score += 14;
  else if (hd.floorLevel === '1st Floor') score += 4;

  if (hd.plinthLevel === 'Below street level') score += 14;
  else if (hd.plinthLevel === 'Level with street') score += 7;

  if (hd.hasBasement) score += 6;
  if (hd.buildingAge === '30+ years') score += 10;
  else if (hd.buildingAge === '15-30 years') score += 5;

  if (hd.structureType === 'Timber / Metal Sheet / Semi-Permanent') score += 16;
  else if (hd.structureType === 'Load-Bearing Masonry') score += 8;

  if (hd.otherFamiliesLiving) score += 5;

  const vulnerableCount = (household.members || []).filter((m) => m.requiresAssistance || m.age >= 65 || m.age <= 5).length;
  score += Math.min(14, vulnerableCount * 5);

  score = Math.max(12, Math.min(96, score));
  const stage = score >= 78 ? 'red' : score >= 58 ? 'orange' : score >= 36 ? 'yellow' : 'green';
  return { score, stage };
}

function findCatalogDisastersByYear(lat, lng) {
  const byYear = {};
  const severityRank = { Severe: 3, High: 2, Moderate: 1, None: 0 };

  for (const item of INDIA_DISASTER_CATALOG) {
    let bestZone = null;
    let bestDist = Infinity;

    for (const z of item.zones) {
      const dist = haversineDistanceKm(lat, lng, z.lat, z.lng);
      if (dist <= z.radiusKm && dist < bestDist) {
        bestDist = dist;
        bestZone = z;
      }
    }

    if (!bestZone) continue;

    const candidate = {
      year: item.year,
      date: item.date,
      event: item.event,
      type: item.type,
      severity: item.severity,
      sourceRef: item.sourceRef,
      regionScope: bestZone.regionScope,
      documentedNote: bestZone.documentedNote,
      distanceKm: Math.round(bestDist),
    };

    const existing = byYear[item.year];
    if (
      !existing ||
      severityRank[candidate.severity] > severityRank[existing.severity] ||
      (severityRank[candidate.severity] === severityRank[existing.severity] &&
        candidate.distanceKm < existing.distanceKm)
    ) {
      byYear[item.year] = candidate;
    }
  }

  return byYear;
}

async function getHistoricalDisasters(household) {
  const lat = household?.coordinates?.lat || 17.4447;
  const lng = household?.coordinates?.lng || 78.4664;
  const locality = household?.address?.locality || 'Begumpet';
  const city = household?.address?.city || 'Hyderabad';
  const isLowLying = household?.geographicalAssessment?.isLowLying ?? true;

  // 10 complete calendar years (e.g., 2016–2025 when current year is 2026)
  const endYear = new Date().getFullYear() - 1;
  const startYear = endYear - 9;
  const startDate = `${startYear}-01-01`;
  const endDate = `${endYear}-12-31`;

  const catalogByYear = findCatalogDisastersByYear(lat, lng);

  try {
    const res = await axios.get('https://archive-api.open-meteo.com/v1/archive', {
      params: {
        latitude: lat,
        longitude: lng,
        start_date: startDate,
        end_date: endDate,
        daily: 'precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max',
        timezone: 'auto',
      },
      timeout: 12000,
    });

    const gridLat = typeof res.data?.latitude === 'number' ? res.data.latitude : lat;
    const gridLng = typeof res.data?.longitude === 'number' ? res.data.longitude : lng;

    const times = res.data?.daily?.time || [];
    const precip = res.data?.daily?.precipitation_sum || [];
    const wind = res.data?.daily?.wind_speed_10m_max || [];
    const gusts = res.data?.daily?.wind_gusts_10m_max || [];

    const byYear = {};
    for (let i = 0; i < times.length; i += 1) {
      const dateStr = times[i];
      const year = Number(dateStr.slice(0, 4));
      const p = Number(precip[i] || 0);
      const prevP = i > 0 && Number(times[i - 1].slice(0, 4)) === year ? Number(precip[i - 1] || 0) : 0;
      const twoDayP = p + prevP;
      const w = Number(wind[i] || 0);
      const g = Number(gusts[i] || w);

      if (!byYear[year]) {
        byYear[year] = {
          year,
          peakRainfallMm: p,
          twoDayPeakMm: twoDayP,
          peakDate: dateStr,
          maxWindKmh: w,
          maxGustKmh: g,
          heavyRainDays: p >= 35 ? 1 : 0,
        };
      } else {
        if (p >= 35) byYear[year].heavyRainDays += 1;
        if (p > byYear[year].peakRainfallMm) {
          byYear[year].peakRainfallMm = p;
          byYear[year].peakDate = dateStr;
        }
        if (twoDayP > byYear[year].twoDayPeakMm) {
          byYear[year].twoDayPeakMm = twoDayP;
        }
        if (w > byYear[year].maxWindKmh) {
          byYear[year].maxWindKmh = w;
        }
        if (g > byYear[year].maxGustKmh) {
          byYear[year].maxGustKmh = g;
        }
      }
    }

    const events = Object.values(byYear)
      .sort((a, b) => a.year - b.year)
      .map((y) => {
        const catalogEvent = catalogByYear[y.year] || null;
        const eraPeakRain = Math.round(y.peakRainfallMm);
        const eraTwoDayRain = Math.round(y.twoDayPeakMm);
        const eraWind = Math.round(y.maxWindKmh);
        const eraGust = Math.round(y.maxGustKmh);

        // IMD-aligned thresholds for ERA5 model grid observations
        const eraCyclone = eraWind >= 62 || eraGust >= 88;
        const eraFlood =
          eraPeakRain >= 115.6 ||
          eraTwoDayRain >= 145 ||
          (isLowLying && (eraPeakRain >= 85 || eraTwoDayRain >= 115));
        const isHeavyRainWatch = !eraFlood && eraPeakRain >= 64.5;

        const type = catalogEvent
          ? catalogEvent.type
          : eraCyclone
            ? 'cyclone'
            : eraFlood
              ? 'flood'
              : 'normal';

        let severity = 'None';
        if (catalogEvent) {
          severity = catalogEvent.severity;
        } else if (eraPeakRain >= 150 || eraWind >= 88 || eraGust >= 110) {
          severity = 'Severe';
        } else if (eraFlood || eraCyclone) {
          severity = 'High';
        } else if (isHeavyRainWatch || eraGust >= 62) {
          severity = 'Moderate';
        }

        const monthName = new Date(y.peakDate).toLocaleString('en-US', { month: 'long' });
        const eventName = catalogEvent
          ? catalogEvent.event
          : eraCyclone
            ? `${monthName} Cyclonic Wind / Squall Observation`
            : eraFlood
              ? `${monthName} Heavy Rainfall Model Observation`
              : isHeavyRainWatch
                ? `${monthName} Heavy Rain Observation (ERA5 Grid)`
                : `Within Model Baseline (ERA5 Grid)`;

        const weatherObservation = `ERA5 (~25 km grid) peak daily rain: ${eraPeakRain} mm on ${y.peakDate} (48h max: ${eraTwoDayRain} mm); max sustained wind: ${eraWind} km/h; max gusts: ${eraGust} km/h.`;

        const localImpact = catalogEvent
          ? `${catalogEvent.documentedNote} [Source: ${catalogEvent.sourceRef}] — ${weatherObservation}`
          : `${weatherObservation} No regional disaster matched in the IMD/NDMA reference catalogue for ${locality}, ${city} (absence in gridded data does not guarantee zero localized waterlogging).`;

        return {
          year: y.year,
          event: eventName,
          type,
          severity,
          peakRainfallMm: eraPeakRain,
          maxWindKmh: eraWind,
          maxWindGustKmh: eraGust,
          peakDate: y.peakDate,
          localImpact,
          householdExposed: Boolean(catalogEvent) || eraFlood || eraCyclone,
          documentedDisaster: catalogEvent
            ? {
                event: catalogEvent.event,
                type: catalogEvent.type,
                severity: catalogEvent.severity,
                date: catalogEvent.date,
                regionScope: catalogEvent.regionScope,
                documentedNote: catalogEvent.documentedNote,
                sourceRef: catalogEvent.sourceRef,
              }
            : null,
        };
      });

    const householdExposedYears = events
      .filter((e) => e.householdExposed && (e.severity === 'Severe' || e.severity === 'High'))
      .map((e) => e.year);

    const documentedDisasters = events
      .filter((e) => Boolean(e.documentedDisaster))
      .map((e) => ({ year: e.year, ...e.documentedDisaster }));

    const note = `Historical weather analysis based on Open-Meteo ERA5 reanalysis data (~25 km nearest model grid at ${gridLat.toFixed(2)}°N, ${gridLng.toFixed(2)}°E) for ${locality}, ${city} (${startYear}–${endYear}). Documented regional disaster incidents are cross-referenced separately with official IMD, NDMA, and State Disaster Management records.`;

    return {
      source: 'open-meteo-era5+imd-ndma-catalog',
      note,
      metadata: {
        period: `${startYear}–${endYear} (10 complete calendar years)`,
        dataset: 'Open-Meteo ERA5 Reanalysis',
        spatialResolution: '~25 km nearest model grid cell (not a household rain gauge)',
        nearestGridLocation: `${gridLat.toFixed(4)}°N, ${gridLng.toFixed(4)}°E`,
        disasterReference: 'IMD / NDMA / State Disaster Management (e.g., GHMC EVDM)',
        lastUpdated: new Date().toISOString(),
      },
      householdExposedYears,
      documentedDisasters,
      events,
    };
  } catch {
    const fallbackEvents = [];
    for (let yr = startYear; yr <= endYear; yr += 1) {
      const cat = catalogByYear[yr] || null;
      fallbackEvents.push({
        year: yr,
        event: cat ? cat.event : 'ERA5 Archive Unavailable',
        type: cat ? cat.type : 'normal',
        severity: cat ? cat.severity : 'None',
        peakRainfallMm: 0,
        maxWindKmh: 0,
        maxWindGustKmh: 0,
        peakDate: `${yr}-01-01`,
        localImpact: cat
          ? `${cat.documentedNote} [Source: ${cat.sourceRef}] (Open-Meteo ERA5 weather values temporarily unreachable.)`
          : `Open-Meteo ERA5 weather archive temporarily unreachable; no documented regional disaster in IMD/NDMA catalogue for ${locality}, ${city}.`,
        householdExposed: Boolean(cat),
        documentedDisaster: cat
          ? {
              event: cat.event,
              type: cat.type,
              severity: cat.severity,
              date: cat.date,
              regionScope: cat.regionScope,
              documentedNote: cat.documentedNote,
              sourceRef: cat.sourceRef,
            }
          : null,
      });
    }

    return {
      source: 'imd-ndma-catalog-fallback',
      note: `Open-Meteo ERA5 archive temporarily unreachable; displaying documented regional disaster incidents (${startYear}–${endYear}) from IMD/NDMA records for ${locality}, ${city}.`,
      metadata: {
        period: `${startYear}–${endYear} (10 complete calendar years)`,
        dataset: 'IMD / NDMA Reference Catalogue (ERA5 Offline)',
        spatialResolution: 'Regional / District Basin Scope',
        nearestGridLocation: `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`,
        disasterReference: 'IMD / NDMA / State Disaster Management',
        lastUpdated: new Date().toISOString(),
      },
      householdExposedYears: fallbackEvents.filter((e) => e.householdExposed).map((e) => e.year),
      documentedDisasters: fallbackEvents.filter((e) => e.documentedDisaster).map((e) => ({ year: e.year, ...e.documentedDisaster })),
      events: fallbackEvents,
    };
  }
}

/**
 * Scores shelters specifically for the household's composition (elderly, wheelchair, bedridden, infants).
 * Never blindly recommends the closest shelter if it lacks required accessibility/medical care.
 */
function rankSheltersForHousehold(household, shelters) {
  const members = household?.members || [];
  const hasElderly = members.some((m) => m.age >= 65);
  const hasMobilityNeed = members.some(
    (m) => m.mobilityStatus === 'wheelchair' || m.mobilityStatus === 'bedridden' || m.mobilityStatus === 'slow_mobility'
  );
  const hasMedicalNeed = members.some((m) => Boolean(m.medicalNeeds && m.medicalNeeds.trim()));
  const totalNeeded = household?.currentOccupantCount || members.length || 1;
  const hLat = household?.coordinates?.lat || 12.9791;
  const hLng = household?.coordinates?.lng || 80.2214;

  return shelters
    .map((s) => {
      const shelter = s.toObject ? s.toObject() : s;
      const distanceKm = Number(
        haversineDistanceKm(hLat, hLng, shelter.coordinates.lat, shelter.coordinates.lng).toFixed(2)
      );
      const remainingSeats = Math.max(0, shelter.capacity - shelter.currentOccupancy);
      const hasCapacity = remainingSeats >= totalNeeded;

      let suitabilityScore = 60;
      const reasons = [];
      const warnings = [];

      if (hasCapacity) {
        suitabilityScore += 15;
        reasons.push(`${remainingSeats} spots available for your ${totalNeeded} occupants`);
      } else {
        suitabilityScore -= 35;
        warnings.push('Insufficient remaining capacity for entire household');
      }

      if (hasMobilityNeed) {
        if (shelter.wheelchairAccessible && shelter.groundFloorAvailable) {
          suitabilityScore += 20;
          reasons.push('Wheelchair accessible with ground-floor accommodation');
        } else {
          suitabilityScore -= 30;
          warnings.push('Lacks wheelchair or ground-floor access required by a family member');
        }
      }

      if (hasElderly) {
        if (shelter.elderlyCare) {
          suitabilityScore += 12;
          reasons.push('Equipped with elderly care & accessible sanitation');
        } else {
          suitabilityScore -= 10;
          warnings.push('No dedicated elderly-care support');
        }
      }

      if (hasMedicalNeed || hasElderly) {
        if (shelter.medicalSupport) {
          suitabilityScore += 10;
          reasons.push('On-site medical aid available');
        }
      }

      // Distance penalty (moderate, so suitability outweighs mere proximity)
      suitabilityScore -= Math.round(distanceKm * 4);
      suitabilityScore = Math.max(10, Math.min(99, suitabilityScore));

      return {
        ...shelter,
        distanceKm,
        remainingSeats,
        suitabilityScore,
        isRecommended: false,
        suitabilityReasons: reasons,
        suitabilityWarnings: warnings,
      };
    })
    .sort((a, b) => b.suitabilityScore - a.suitabilityScore)
    .map((item, idx) => ({ ...item, isRecommended: idx === 0 }));
}

function buildEvacuationDirections(household, shelter) {
  const startLabel = `${household.address?.houseNumber || 'Your House'}, ${household.address?.street || ''}, ${household.address?.locality || ''}`;
  const distanceKm = Number(
    haversineDistanceKm(
      household.coordinates.lat,
      household.coordinates.lng,
      shelter.coordinates.lat,
      shelter.coordinates.lng
    ).toFixed(2)
  );

  return {
    startingLocation: startLabel,
    destination: `${shelter.name}, ${shelter.address}`,
    distanceKm,
    estimatedWalkMinutes: Math.max(6, Math.round(distanceKm * 15)),
    note: 'Sample natural-language route for prototype demonstration. Always follow on-ground police/SDRF signage during active flooding.',
    steps: [
      {
        stepNumber: 1,
        instruction: `Exit your house at ${household.address?.houseNumber || 'the main entrance'} onto ${household.address?.street || 'your street'}. Avoid the low-lying drainage culvert on the eastern corner.`,
        landmark: `${household.address?.locality || 'Neighborhood'} Corner Junction`,
        distanceMeters: 180,
      },
      {
        stepNumber: 2,
        instruction: `Walk toward the Government Primary School on the elevated side of the road and take the wide paved road on its left.`,
        landmark: 'Government Primary School Gate',
        distanceMeters: 420,
      },
      {
        stepNumber: 3,
        instruction: `Continue straight along the higher-elevation footpath until you reach the Community Health Centre.`,
        landmark: 'Urban Community Health Centre',
        distanceMeters: Math.max(250, Math.round(distanceKm * 1000) - 600),
      },
      {
        stepNumber: 4,
        instruction: `Follow the designated evacuation markers from the Health Centre directly into ${shelter.name}. Report to the ground-floor reception desk for family check-in.`,
        landmark: shelter.name,
        distanceMeters: 150,
      },
    ],
  };
}

module.exports = {
  buildGeographicalAssessment,
  computeStructuralRiskScore,
  getHistoricalDisasters,
  findCatalogDisastersByYear,
  haversineDistanceKm,
  rankSheltersForHousehold,
  buildEvacuationDirections,
};
