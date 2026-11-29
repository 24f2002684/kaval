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

function buildGeographicalAssessment(household) {
  const lat = household.coordinates?.lat || 12.9791;
  const lng = household.coordinates?.lng || 80.2214;
  const locality = household.address?.locality || 'Velachery';

  // Deterministic terrain profile anchored around coordinates
  const elevationMeters = Number((2.4 + ((Math.abs(lat * 100) % 5) * 0.9)).toFixed(1));
  const isLowLying = elevationMeters < 5.0;
  const drainageDistanceMeters = Math.round(140 + (Math.abs(lng * 1000) % 240));
  const riverDistanceMeters = Math.round(520 + (Math.abs(lat * 1000) % 600));

  const riskSummary = isLowLying
    ? `Your house in ${locality} is situated in a relatively low-lying region (${elevationMeters}m elevation). A stormwater drainage network is located ${drainageDistanceMeters}m away, and historical data indicates surface water accumulation in the surrounding area during previous heavy rainfall events.`
    : `Your house in ${locality} sits on moderately elevated terrain (${elevationMeters}m elevation). While direct river overflow risk is lower, nearby approach roads and drainage channels (${drainageDistanceMeters}m away) can still experience localized waterlogging during extreme storms.`;

  return {
    elevationMeters,
    terrainType: isLowLying ? 'Low-Lying Coastal Alluvial Plain' : 'Elevated Urban Ridge',
    isLowLying,
    nearestRiver: 'Adyar River & Buckingham Canal Tributary',
    riverDistanceMeters,
    drainageNetwork: `${locality} Main Stormwater Drain`,
    drainageDistanceMeters,
    nearbyRoadsAndBridges: [
      `${locality} Main Arterial Road`,
      '100 Feet Bypass Causeway',
      'Vijayanagar Elevated Overpass',
    ],
    buildingType: household.geographicalAssessment?.buildingType || 'Reinforced Concrete (Ground + 1)',
    floorLevel: household.geographicalAssessment?.floorLevel || 'Ground Floor',
    historicalFloodExposure: isLowLying
      ? 'Moderate-to-High (2015, 2021, 2023 regional events)'
      : 'Low-to-Moderate (Approach road disruption in 2015, 2023)',
    riskSummary,
    assessedAt: new Date(),
  };
}

function getHistoricalDisasters(household) {
  const locality = household?.address?.locality || 'Velachery';
  return {
    note: 'Sample 10-year regional historical dataset (2016–2025) for demonstration. Absence of recorded flooding at a house does not guarantee future safety.',
    householdExposedYears: [2021, 2023],
    events: [
      { year: 2016, event: 'Cyclone Vardah', type: 'cyclone', severity: 'High', peakRainfallMm: 142, maxWindKmh: 120, localImpact: `Treefall and power disruption across ${locality}; minor street pooling.` },
      { year: 2017, event: 'Northeast Monsoon Surge', type: 'flood', severity: 'Moderate', peakRainfallMm: 118, maxWindKmh: 45, localImpact: 'Drainage backup on secondary lanes for 8 hours.' },
      { year: 2018, event: 'Cyclone Gaja (Outer Bands)', type: 'cyclone', severity: 'Low', peakRainfallMm: 64, maxWindKmh: 58, localImpact: 'Gusty winds; no structural inundation.' },
      { year: 2019, event: 'November Cloudburst', type: 'flood', severity: 'Moderate', peakRainfallMm: 105, maxWindKmh: 34, localImpact: 'Temporary waterlogging at low-lying junctions.' },
      { year: 2020, event: 'Cyclone Nivar', type: 'cyclone', severity: 'High', peakRainfallMm: 196, maxWindKmh: 95, localImpact: 'Canal levels neared danger mark; preventive evacuations nearby.' },
      { year: 2021, event: 'November Urban Floods', type: 'flood', severity: 'Severe', peakRainfallMm: 245, maxWindKmh: 52, localImpact: `Standing water (35–55 cm) recorded in low-lying pockets of ${locality}.` },
      { year: 2022, event: 'Cyclone Mandous', type: 'cyclone', severity: 'Moderate', peakRainfallMm: 112, maxWindKmh: 75, localImpact: 'Coastal gusts and localized drainage overflow.' },
      { year: 2023, event: 'Cyclone Michaung', type: 'cyclone', severity: 'Severe', peakRainfallMm: 310, maxWindKmh: 105, localImpact: `Severe inundation across ${locality} main roads and ground floors.` },
      { year: 2024, event: 'October Depression', type: 'flood', severity: 'Moderate', peakRainfallMm: 130, maxWindKmh: 48, localImpact: 'Subway closures and brief arterial road flooding.' },
      { year: 2025, event: 'Late Monsoon Squall', type: 'flood', severity: 'Low', peakRainfallMm: 72, maxWindKmh: 42, localImpact: 'Drains held capacity; no residential entry.' },
    ],
  };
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
  getHistoricalDisasters,
  rankSheltersForHousehold,
  buildEvacuationDirections,
};
