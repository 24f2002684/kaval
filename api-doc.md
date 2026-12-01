
# OCTUS – External APIs & Their Contributions

OCTUS integrates 11 external APIs and open geospatial data services to collect real-time environmental data, geographical intelligence, 3D terrain and building geometry, historical weather & disaster records, disaster-response resources, navigation data, and AI-powered insights.

## 1. Open-Meteo Forecast API – Live Weather Monitoring

- **Endpoint:** https://api.open-meteo.com/v1/forecast
- **Implementation:** `weatherService.js`
- **Authentication:** Free, no API key required.

**Data Retrieved:**
- Current temperature (°C).
- Relative humidity (%).
- Precipitation (mm/hr).
- Wind speed and wind gusts (km/h).
- 12-hour hourly precipitation and wind forecast.

**Contribution to OCTUS:**

Provides hyperlocal weather conditions using the resident's exact GPS coordinates instead of relying on city-wide averages. This powers live weather indicators, forecast charts, and automated household risk assessment.

## 2. Open-Meteo GloFAS Flood API – River Discharge Monitoring

- **Endpoint:** https://flood-api.open-meteo.com/v1/flood
- **Implementation:** `idrnService.js`
- **Authentication:** Free, no API key required (backed by Copernicus Global Flood Awareness System).

**Data Retrieved:**
- Daily river discharge (m³/s).
- Mean and maximum river discharge.
- Three-day river discharge forecast.
- Normalized discharge ratio (`current / mean`).
- Estimated river level compared against the configured danger mark (5.2 m).

**Contribution to OCTUS:**

Identifies upstream river and basin surge risks before water overflows into nearby residential areas. This information contributes to automated ORANGE and RED alert escalation.

## 3. Open-Meteo Elevation API – Terrain & Elevation Assessment

- **Endpoint:** https://api.open-meteo.com/v1/elevation
- **Implementation:** `idrnService.js`, `shelterAutomationService.js`
- **Authentication:** Free, no API key required (Copernicus DEM GLO-90, approximately 90 m resolution).

**Data Retrieved:**
- Household elevation in meters above sea level.
- Elevation of potential shelters.

**Contribution to OCTUS:**

Identifies low-lying households using elevation thresholds (`< 6.0 m` and `< 3.5 m` critical). Compares household and shelter elevations to avoid recommending shelters located at lower elevations than the resident's home.

## 4. Open-Meteo Historical Weather Archive API – 10-Year Historical Assessment

- **Endpoint:** https://archive-api.open-meteo.com/v1/archive
- **Implementation:** `assessmentService.js`, `indiaDisasterCatalog.js`
- **Authentication:** Free, no API key required (ERA5 historical reanalysis, ~25 km model grid).

**Data Retrieved:**
- Ten complete calendar years (`2016–2025`) of daily precipitation (`precipitation_sum`), maximum sustained 10 m wind speed (`wind_speed_10m_max`), and maximum 10 m wind gusts (`wind_gusts_10m_max`).
- Peak daily rainfall, rolling 48-hour rainfall totals, corresponding dates, and heavy-rain day counts for the nearest ERA5 model grid cell.
- Cross-referenced separately against documented regional disaster incidents (IMD, NDMA, NDRF, and State Disaster Management records across India, including cyclones such as Cyclone Gulab, Vardah, Nivar, Michaung, Tauktae, and major floods).

**Contribution to OCTUS:**

Separates model-derived weather observations (with explicit ~25 km grid resolution and wind speed vs. gust distinction) from officially documented regional disaster incidents, providing technically defensible 10-year historical exposure profiles for any location in India.

## 5. OpenStreetMap Nominatim API – Address Geocoding

- **Endpoint:** https://nominatim.openstreetmap.org/search
- **Implementation:** `weatherService.js`, `households.js`
- **Authentication:** Free, no API key required.

**Data Retrieved:**
- Converts street, locality, city, state, and PIN code into latitude and longitude coordinates.
- Uses a cascading address-search strategy for improved location identification.

**Contribution to OCTUS:**

Automatically converts a resident's address into geographical coordinates and updates the household's GPS location, maps, weather monitoring, elevation assessment, and nearby shelter discovery.

## 6. OpenStreetMap Overpass API – Geographical Surroundings & Shelter Discovery

- **Endpoint:** https://overpass-api.de/api/interpreter
- **Implementation:** `idrnService.js`, `shelterAutomationService.js`, `monitoring.js`
- **Authentication:** Free, no API key required.

**Data Retrieved:**
- Nearby rivers, canals, stormwater drains, and water bodies within 1.5 km (and within 900 m for per-building 3D risk inspection).
- Primary and secondary roads.
- Potential public relief shelters within 4 km, including schools, community halls, hospitals, and town halls.

**Contribution to OCTUS:**

Dynamically identifies geographical hazards and discovers potential relief shelters around registered households, enabling situational awareness beyond predefined cities and locations.

## 7. OSRM – Open Source Routing Machine (Foot Routing)

- **Endpoint:** https://router.project-osrm.org/route/v1/foot/
- **Implementation:** `shelterAutomationService.js`
- **Authentication:** Free, no API key required.

**Data Retrieved:**
- Street-level walking route geometry.
- Exact walking distance (km).
- Estimated walking time (minutes).
- Turn-by-turn navigation instructions.

**Contribution to OCTUS:**

Generates walking directions from a resident's doorstep to the assigned shelter, helping residents follow an accessible evacuation route.

## 8. India Disaster Resource Network (IDRN) – Government Disaster Resources

- **Endpoint:** https://idrnapi.nidm.gov.in/api/v1
- **Implementation:** `idrnService.js`
- **Authentication:** Requires configured IDRN API token or username and password for live API access.

**Data Retrieved:**
- Rescue boats.
- Dewatering pumps.
- Medical units.
- Floodlight towers.
- Wheelchair vans.
- Official emergency helplines:
  - 1077 – District Emergency Operations Centre.
  - 1070 – State Emergency Operations Centre.
  - 011-24363260 – NDRF.

**Contribution to OCTUS:**

Integrates district-level disaster-response resources and official emergency contact information to support emergency preparedness and authority-level resource planning.

**Fallback Mechanism:**

When live IDRN credentials are unavailable, OCTUS uses structured IDRN-aligned district inventory and emergency helpline information.

## 9. Groq Cloud LLM API – AI-Powered Intelligence

- **Endpoint:** https://api.groq.com/openai/v1/chat/completions
- **Implementation:** `groqService.js`
- **Model:** `llama-3.3-70b-versatile` and Vision.
- **Authentication:** Groq API key with automatic three-key fallback rotation.

**Three Major AI Functionalities:**

### A. Ration / Family Card OCR Extraction
- Extracts card number, household head, address, family member ages, and relationships from uploaded documents.
- Reduces manual household registration effort.

### B. Explainable Household Risk Classification
- Analyzes live weather, river discharge, elevation, IDRN resources, and family vulnerability.
- Generates understandable alert titles, causes, potential impacts, and recommended actions.

### C. Context-Aware SMS Assistant
- Processes citizen queries and generates personalized emergency guidance.
- Considers local rainfall, elevation, geographical surroundings, family mobility requirements, medical needs, available shelters, and IDRN helplines.

**Contribution to OCTUS:**

Transforms complex environmental and household information into understandable, context-aware emergency recommendations for citizens and disaster-management authorities.

## 10. OpenFreeMap Vector Style & 3D Buildings – Interactive 3D Map Rendering

- **Endpoint:** https://tiles.openfreemap.org/styles/dark
- **Implementation:** `LeafletMap.tsx` (using MapLibre GL JS with bundled `maplibre-gl-worker.mjs`)
- **Authentication:** Free, open-source, no API key required.

**Data Retrieved:**
- Dark-themed OpenStreetMap vector tiles for crisp road, waterway, and boundary rendering.
- 3D building extrusion heights (`render_height`, `render_min_height`) from the `openmaptiles` `building` layer.

**Contribution to OCTUS:**

Powers interactive 2D/3D maps across household, onboarding, and authority dashboards, and enables clicking any 3D extruded building to inspect its real-time flood/cyclone risk profile via `/api/monitoring/building-risk`.

## 11. AWS Open Data Terrarium Elevation Tiles – 3D Terrain Mesh

- **Endpoint:** https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
- **Implementation:** `LeafletMap.tsx` (MapLibre `raster-dem` source with `encoding: 'terrarium'`, `maxzoom: 15`)
- **Authentication:** Free, public S3 open dataset, no API key required.

**Data Retrieved:**
- Global Terrarium-encoded RGB elevation tiles for 3D terrain mesh rendering.

**Contribution to OCTUS:**

Renders hills, valleys, and low-lying drainage basins in 3D relief alongside 3D buildings, with an interactive **3D VIEW / 2D VIEW** toggle on every map.

---

**End of Section 1 – External APIs & Their Purpose**

---

# Section 2 – Key OCTUS Backend Endpoints (Recent Additions & Updates)

## 1. Per-Building 3D Risk Inspection
- **Endpoint:** `GET /api/monitoring/building-risk?lat=<lat>&lng=<lng>&height=<meters>&areaSqm=<sqm>`
- **Implementation:** `backend/src/routes/monitoring.js`
- **Purpose:** Triggered when a user clicks any 3D building on the MapLibre 3D map (disabled on the registration pin-dropper). Combines building height/estimated floors, Copernicus DEM elevation, nearest Overpass waterway/drain distance, live weather & GloFAS river discharge ratio, 10-year IMD/NDMA historical exposure, and nearest open shelter into a `0–100` risk score, stage (`green` | `yellow` | `orange` | `red`), and actionable recommendation (cached for 5 minutes per grid cell).

## 2. 10-Year Historical Weather & Disaster Assessment
- **Endpoint:** `GET /api/households/:id/historical-disasters`
- **Implementation:** `backend/src/routes/households.js`, `backend/src/services/assessmentService.js`, `backend/src/data/indiaDisasterCatalog.js`
- **Purpose:** Returns 10 complete calendar years (`2016–2025`) of Open-Meteo ERA5 ~25 km model-derived daily max rainfall, max sustained wind speed, and max wind gusts separately from cross-referenced IMD/NDMA/State documented regional disasters (`documentedDisasters`), along with full dataset `metadata` (`period`, `spatialResolution`, `nearestGridLocation`, `lastUpdated`).
