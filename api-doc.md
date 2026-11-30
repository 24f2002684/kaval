
# OCTUS – External APIs & Their Contributions

OCTUS integrates 10 external APIs and services to collect real-time environmental data, geographical intelligence, historical weather information, disaster-response resources, navigation data, and AI-powered insights.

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
- **Implementation:** `assessmentService.js`
- **Authentication:** Free, no API key required (ERA5 historical reanalysis).

**Data Retrieved:**
- Ten years of daily precipitation data.
- Maximum daily wind speed.
- Peak rainfall and corresponding dates.
- Heavy-rain day counts.
- Year-wise severity classification (Low / Moderate / High / Severe).

**Contribution to OCTUS:**

Creates coordinate-specific historical storm exposure profiles for individual households instead of depending entirely on static regional disaster records.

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
- **Implementation:** `idrnService.js`, `shelterAutomationService.js`
- **Authentication:** Free, no API key required.

**Data Retrieved:**
- Nearby rivers, canals, stormwater drains, and water bodies within 1.5 km.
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

## 10. OpenStreetMap Raster Tile Server – Interactive Map Rendering

- **Endpoint:** https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
- **Implementation:** `LeafletMap.tsx`
- **Authentication:** Free, no API key required.

**Data Retrieved:**
- Map tiles for geographical visualization.
- Street and location information for interactive maps.

**Contribution to OCTUS:**

Powers interactive, dark-themed maps across household, onboarding, and authority dashboards without requiring a paid map API.

---

**End of Section 1 – External APIs & Their Purpose**
