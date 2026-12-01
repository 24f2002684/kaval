import React, { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type MapMouseEvent,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { Box, Layers } from 'lucide-react';
import { api } from '../services/api';

setWorkerUrl(maplibreWorkerUrl);

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  description?: string;
  color?: 'navy' | 'green' | 'yellow' | 'orange' | 'red' | 'teal';
}

export interface MapPolyline {
  id: string;
  coords: [number, number][];
  color: string;
  dashArray?: string;
  label?: string;
  description?: string;
}

export interface MapCircle {
  id: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  color: string;
  label?: string;
  description?: string;
}

interface LeafletMapProps {
  center: [number, number];
  zoom?: number;
  heightClass?: string;
  markers?: MapMarker[];
  polylines?: MapPolyline[];
  circles?: MapCircle[];
  onMapClick?: (lat: number, lng: number) => void;
}

const COLOR_HEX: Record<string, string> = {
  navy: '#0EA5E9',
  green: '#10B981',
  yellow: '#F59E0B',
  orange: '#F97316',
  red: '#EF4444',
  teal: '#00E5D4',
};

const COLOR_INFO: Record<string, { tag: string; meaning: string }> = {
  red: { tag: 'Critical / SOS', meaning: 'High-risk dwelling or active emergency SOS beacon' },
  orange: { tag: 'Elevated / Watch', meaning: 'Prepare zone, storm drain, or road watch point' },
  yellow: { tag: 'Advisory', meaning: 'Developing weather or drainage advisory area' },
  green: { tag: 'Safe / Shelter', meaning: 'Normal conditions or verified accessible shelter' },
  teal: { tag: 'Doorstep / Node', meaning: 'Monitored household or active telemetry pin' },
  navy: { tag: 'Telemetry', meaning: 'Regional monitoring waypoint' },
};

const OPENFREEMAP_DARK_STYLE = 'https://tiles.openfreemap.org/styles/dark';
const AWS_TERRARIUM_TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const PITCH_3D = 52;
const BEARING_3D = -15;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeRingAreaSqm(ring: number[][]): number {
  if (!Array.isArray(ring) || ring.length < 3) return 0;
  const lat0 = ring[0][1];
  const mPerDegLat = 111320;
  const mPerDegLng = 111320 * Math.cos((lat0 * Math.PI) / 180);
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const x1 = ring[i][0] * mPerDegLng;
    const y1 = ring[i][1] * mPerDegLat;
    const x2 = ring[i + 1][0] * mPerDegLng;
    const y2 = ring[i + 1][1] * mPerDegLat;
    sum += x1 * y2 - x2 * y1;
  }
  return Math.round(Math.abs(sum) / 2);
}

interface BuildingRiskResponse {
  score: number;
  stage: 'green' | 'yellow' | 'orange' | 'red';
  riskLabel: string;
  building: {
    heightMeters: number;
    estimatedFloors: number;
    footprintAreaSqm: number;
    verticalRefuge: string;
  };
  terrain: {
    elevationMeters: number;
    nearestWaterway: string;
    waterwayDistanceMeters: number | null;
  };
  live: {
    precipitationMm: number;
    windSpeedKmh: number;
  };
  history: {
    totalDocumentedEvents: number;
    events: Array<{ year: number; event: string; type: string; date: string }>;
  };
  nearestShelter: { name: string; distanceKm: number; capacityRemaining: number } | null;
  recommendation: string;
}

const STAGE_COLOR_HEX: Record<string, string> = {
  green: '#10B981',
  yellow: '#F59E0B',
  orange: '#F97316',
  red: '#EF4444',
};

function renderBuildingRiskPopupHtml(data: BuildingRiskResponse): string {
  const color = STAGE_COLOR_HEX[data.stage] || '#00E5D4';
  const waterwayText =
    data.terrain.waterwayDistanceMeters !== null
      ? `${escapeHtml(data.terrain.nearestWaterway)} (${data.terrain.waterwayDistanceMeters}m)`
      : escapeHtml(data.terrain.nearestWaterway);

  const historyHtml =
    data.history.events.length > 0
      ? data.history.events
          .map(
            (ev) =>
              `<div style="font-size:10px;color:#FCA5A5;margin-top:2px;">• ${ev.year}: ${escapeHtml(ev.event)}</div>`
          )
          .join('')
      : `<div style="font-size:10px;color:#94A3B8;margin-top:2px;">No major IMD/NDMA cyclone/flood matched</div>`;

  const shelterHtml = data.nearestShelter
    ? `<div style="font-size:10px;color:#6EE7B7;margin-top:4px;">Nearest Shelter: <strong>${escapeHtml(data.nearestShelter.name)}</strong> (${data.nearestShelter.distanceKm} km)</div>`
    : '';

  return `<div style="font-family:Inter,sans-serif;min-width:240px;max-width:290px;">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(56,189,248,0.2);padding-bottom:6px;margin-bottom:6px;">
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="width:8px;height:8px;border-radius:9999px;background:${color};box-shadow:0 0 8px ${color};display:inline-block;"></span>
        <span style="font-size:11px;font-family:monospace;font-weight:700;color:${color};text-transform:uppercase;">${escapeHtml(data.riskLabel)} Risk</span>
      </div>
      <span style="font-family:monospace;font-size:13px;font-weight:800;color:#FFFFFF;background:rgba(15,34,61,0.9);padding:2px 7px;border-radius:6px;border:1px solid ${color};">${data.score}/100</span>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-family:monospace;font-size:10.5px;">
      <div><span style="color:#94A3B8;">Height:</span> <strong style="color:#F1F5F9;">${data.building.heightMeters}m (~${data.building.estimatedFloors}F)</strong></div>
      <div><span style="color:#94A3B8;">Area:</span> <strong style="color:#F1F5F9;">${data.building.footprintAreaSqm > 0 ? `${data.building.footprintAreaSqm} m²` : 'N/A'}</strong></div>
      <div><span style="color:#94A3B8;">Elev:</span> <strong style="color:#00E5D4;">${data.terrain.elevationMeters} m</strong></div>
      <div><span style="color:#94A3B8;">Live:</span> <strong style="color:#FDE047;">${data.live.precipitationMm}mm · ${data.live.windSpeedKmh}km/h</strong></div>
    </div>

    <div style="font-size:10.5px;color:#CBD5E1;margin-top:5px;font-family:monospace;">
      <span style="color:#94A3B8;">Drain/Water:</span> ${waterwayText}
    </div>

    <div style="margin-top:5px;padding-top:4px;border-top:1px solid rgba(56,189,248,0.14);">
      <div style="font-size:10px;font-family:monospace;color:#94A3B8;text-transform:uppercase;">10-Yr Historical Exposure</div>
      ${historyHtml}
    </div>

    ${shelterHtml}
    <div style="font-size:10.5px;color:#E2E8F0;margin-top:5px;line-height:1.35;">${escapeHtml(data.recommendation)}</div>
  </div>`;
}

function createCircleRing(lat: number, lng: number, radiusMeters: number, steps = 64): [number, number][] {
  const earthRadius = 6378137;
  const latRad = (lat * Math.PI) / 180;
  const dLat = radiusMeters / earthRadius;
  const dLng = radiusMeters / (earthRadius * Math.cos(latRad));
  const coords: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * 2 * Math.PI;
    const pLat = lat + (dLat * Math.sin(theta) * 180) / Math.PI;
    const pLng = lng + (dLng * Math.cos(theta) * 180) / Math.PI;
    coords.push([pLng, pLat]);
  }
  return coords;
}

interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: Record<string, string | number | boolean>;
    geometry:
      | { type: 'Point'; coordinates: [number, number] }
      | { type: 'LineString'; coordinates: [number, number][] }
      | { type: 'Polygon'; coordinates: [number, number][][] };
  }>;
}

function buildCirclesGeoJson(circles: MapCircle[]): GeoJsonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: circles.map((c) => ({
      type: 'Feature',
      properties: {
        id: c.id,
        color: c.color,
        title: c.label || 'Highlighted Zone',
        description: c.description || `Highlighted hydrological / buffer area (${c.radiusMeters}m radius)`,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [createCircleRing(c.lat, c.lng, c.radiusMeters)],
      },
    })),
  };
}

function buildPolylinesGeoJson(polylines: MapPolyline[]): GeoJsonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: polylines.map((line) => ({
      type: 'Feature',
      properties: {
        id: line.id,
        color: line.color,
        isDashed: Boolean(line.dashArray),
        label: line.label || '',
        description: line.description || 'Monitored hydrological or evacuation corridor',
      },
      geometry: {
        type: 'LineString',
        coordinates: line.coords.map(([lat, lng]) => [lng, lat]),
      },
    })),
  };
}

function buildMarkersGeoJson(markers: MapMarker[]): GeoJsonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: markers.map((m) => {
      const colorKey = m.color || 'teal';
      const hex = COLOR_HEX[colorKey] || COLOR_HEX.teal;
      const info = COLOR_INFO[colorKey] || COLOR_INFO.teal;
      return {
        type: 'Feature',
        properties: {
          id: m.id,
          hex,
          tag: info.tag,
          title: m.title,
          detail: m.description || m.subtitle || info.meaning,
        },
        geometry: {
          type: 'Point',
          coordinates: [m.lng, m.lat],
        },
      };
    }),
  };
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  center,
  zoom = 14,
  heightClass = 'h-80',
  markers = [],
  polylines = [],
  circles = [],
  onMapClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const styleLoadedRef = useRef(false);
  const onMapClickRef = useRef(onMapClick);
  const dataRef = useRef({ markers, polylines, circles });
  const [is3D, setIs3D] = useState(true);
  const is3DRef = useRef(is3D);

  onMapClickRef.current = onMapClick;
  dataRef.current = { markers, polylines, circles };
  is3DRef.current = is3D;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const initialZoom = Math.max(3, zoom - 1.5);
    const map = new MapLibreMap({
      container,
      style: OPENFREEMAP_DARK_STYLE,
      center: [center[1], center[0]],
      zoom: initialZoom,
      pitch: is3DRef.current ? PITCH_3D : 0,
      bearing: is3DRef.current ? BEARING_3D : 0,
      maxPitch: 75,
      scrollZoom: false,
      attributionControl: { compact: true },
    });

    map.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-right');

    const hoverPopup = new Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 12,
    });

    const clickPopup = new Popup({
      closeButton: true,
      closeOnClick: true,
      offset: 12,
    });

    map.on('load', () => {
      styleLoadedRef.current = true;

      // Free AWS Terrarium 3D elevation tiles (no API key required)
      if (!map.getSource('aws-terrarium')) {
        map.addSource('aws-terrarium', {
          type: 'raster-dem',
          tiles: [AWS_TERRARIUM_TILES],
          tileSize: 256,
          encoding: 'terrarium',
          maxzoom: 15,
        });
      }

      if (is3DRef.current) {
        map.setTerrain({ source: 'aws-terrarium', exaggeration: 1.35 });
      }

      // Add 3D extruded buildings from OpenFreeMap vector source
      const style = map.getStyle();
      const vectorSourceKey = style?.sources?.openmaptiles
        ? 'openmaptiles'
        : Object.keys(style?.sources || {}).find((k) => style?.sources?.[k]?.type === 'vector');

      if (vectorSourceKey && !map.getLayer('octus-3d-buildings')) {
        map.addLayer({
          id: 'octus-3d-buildings',
          source: vectorSourceKey,
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 13,
          layout: {
            visibility: is3DRef.current ? 'visible' : 'none',
          },
          paint: {
            'fill-extrusion-color': '#0F223D',
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 12],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
            'fill-extrusion-opacity': 0.82,
          },
        });
      }

      // Highlighted 3D Building Layer (on click)
      map.addSource('octus-selected-building-src', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'octus-selected-building-layer',
        type: 'fill-extrusion',
        source: 'octus-selected-building-src',
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-opacity': 0.92,
        },
      });

      // Circles (hazard / buffer zones)
      map.addSource('octus-circles-src', {
        type: 'geojson',
        data: buildCirclesGeoJson(dataRef.current.circles),
      });
      map.addLayer({
        id: 'octus-circles-fill',
        type: 'fill',
        source: 'octus-circles-src',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.22,
        },
      });
      map.addLayer({
        id: 'octus-circles-outline',
        type: 'line',
        source: 'octus-circles-src',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 2,
        },
      });

      // Polylines (evacuation corridors / rivers)
      map.addSource('octus-polylines-src', {
        type: 'geojson',
        data: buildPolylinesGeoJson(dataRef.current.polylines),
      });
      map.addLayer({
        id: 'octus-polylines-solid',
        type: 'line',
        source: 'octus-polylines-src',
        filter: ['!', ['get', 'isDashed']],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 5,
          'line-opacity': 0.9,
        },
      });
      map.addLayer({
        id: 'octus-polylines-dashed',
        type: 'line',
        source: 'octus-polylines-src',
        filter: ['get', 'isDashed'],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 5,
          'line-opacity': 0.9,
          'line-dasharray': [2, 2],
        },
      });

      // Markers
      map.addSource('octus-markers-src', {
        type: 'geojson',
        data: buildMarkersGeoJson(dataRef.current.markers),
      });
      map.addLayer({
        id: 'octus-markers-layer',
        type: 'circle',
        source: 'octus-markers-src',
        paint: {
          'circle-radius': 9,
          'circle-color': ['get', 'hex'],
          'circle-stroke-color': '#FFFFFF',
          'circle-stroke-width': 2.5,
          'circle-pitch-alignment': 'viewport',
        },
      });

      // Marker hover & click interactions
      map.on('mouseenter', 'octus-markers-layer', (e: MapLayerMouseEvent) => {
        map.getCanvas().style.cursor = 'pointer';
        const feat = e.features?.[0];
        if (!feat || feat.geometry.type !== 'Point') return;
        const props = feat.properties || {};
        const coords = feat.geometry.coordinates as [number, number];
        const html = `<div style="font-family:Inter,sans-serif;min-width:190px;max-width:260px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:10px;font-family:monospace;text-transform:uppercase;letter-spacing:0.08em;color:${escapeHtml(String(props.hex || '#00E5D4'))};font-weight:700;">
            <span style="width:7px;height:7px;border-radius:9999px;background:${escapeHtml(String(props.hex || '#00E5D4'))};display:inline-block;"></span>
            <span>${escapeHtml(String(props.tag || 'Telemetry'))}</span>
          </div>
          <div style="font-weight:700;font-size:13px;color:#FFFFFF;margin-top:2px;">${escapeHtml(String(props.title || ''))}</div>
          <div style="font-size:11px;color:#CBD5E1;margin-top:3px;font-family:monospace;white-space:normal;">${escapeHtml(String(props.detail || ''))}</div>
        </div>`;
        hoverPopup.setLngLat(coords).setHTML(html).addTo(map);
      });

      map.on('mouseleave', 'octus-markers-layer', () => {
        map.getCanvas().style.cursor = '';
        hoverPopup.remove();
      });

      map.on('click', 'octus-markers-layer', (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        if (!feat || feat.geometry.type !== 'Point') return;
        const props = feat.properties || {};
        const coords = feat.geometry.coordinates as [number, number];
        const html = `<div style="font-family:Inter,sans-serif;min-width:180px;">
          <div style="font-weight:700;font-size:13px;color:${escapeHtml(String(props.hex || '#00E5D4'))};">${escapeHtml(String(props.title || ''))}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:3px;font-family:monospace;">${escapeHtml(String(props.detail || ''))}</div>
        </div>`;
        clickPopup.setLngLat(coords).setHTML(html).addTo(map);
      });

      // Circle hover tooltip
      map.on('mousemove', 'octus-circles-fill', (e: MapLayerMouseEvent) => {
        map.getCanvas().style.cursor = 'pointer';
        const feat = e.features?.[0];
        if (!feat) return;
        const props = feat.properties || {};
        const html = `<div style="font-family:Inter,sans-serif;min-width:180px;">
          <div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:12px;color:${escapeHtml(String(props.color || '#00E5D4'))};">
            <span style="width:8px;height:8px;border-radius:9999px;background:${escapeHtml(String(props.color || '#00E5D4'))};display:inline-block;"></span>
            <span>${escapeHtml(String(props.title || 'Highlighted Zone'))}</span>
          </div>
          <div style="font-size:11px;color:#CBD5E1;margin-top:3px;font-family:monospace;">${escapeHtml(String(props.description || ''))}</div>
        </div>`;
        hoverPopup.setLngLat(e.lngLat).setHTML(html).addTo(map);
      });

      map.on('mouseleave', 'octus-circles-fill', () => {
        map.getCanvas().style.cursor = '';
        hoverPopup.remove();
      });

      // Polyline hover tooltip
      const handleLineHover = (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        if (!feat) return;
        const props = feat.properties || {};
        if (!props.label) return;
        map.getCanvas().style.cursor = 'pointer';
        const html = `<div style="font-family:Inter,sans-serif;min-width:170px;">
          <div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:12px;color:${escapeHtml(String(props.color || '#00E5D4'))};">
            <span style="width:8px;height:8px;border-radius:9999px;background:${escapeHtml(String(props.color || '#00E5D4'))};display:inline-block;"></span>
            <span>${escapeHtml(String(props.label))}</span>
          </div>
          <div style="font-size:11px;color:#94A3B8;margin-top:3px;font-family:monospace;">${escapeHtml(String(props.description || ''))}</div>
        </div>`;
        hoverPopup.setLngLat(e.lngLat).setHTML(html).addTo(map);
      };

      const handleLineLeave = () => {
        map.getCanvas().style.cursor = '';
        hoverPopup.remove();
      };

      map.on('mousemove', 'octus-polylines-solid', handleLineHover);
      map.on('mouseleave', 'octus-polylines-solid', handleLineLeave);
      map.on('mousemove', 'octus-polylines-dashed', handleLineHover);
      map.on('mouseleave', 'octus-polylines-dashed', handleLineLeave);

      // Interactive 3D Building Risk Inspection (disabled when onMapClick pin-dropper is active)
      if (map.getLayer('octus-3d-buildings')) {
        map.on('mouseenter', 'octus-3d-buildings', () => {
          if (!onMapClickRef.current) {
            map.getCanvas().style.cursor = 'pointer';
          }
        });

        map.on('mouseleave', 'octus-3d-buildings', () => {
          if (!onMapClickRef.current) {
            map.getCanvas().style.cursor = '';
          }
        });

        map.on('click', 'octus-3d-buildings', async (e: MapLayerMouseEvent) => {
          if (onMapClickRef.current) return;

          // Let marker clicks take priority
          const markerHits = map.queryRenderedFeatures(e.point, { layers: ['octus-markers-layer'] });
          if (markerHits.length > 0) return;

          const feat = e.features?.[0];
          if (!feat) return;

          const props = feat.properties || {};
          const bHeight = Number(props.render_height ?? props.height ?? 12);
          const bBase = Number(props.render_min_height ?? props.min_height ?? 0);

          let areaSqm = 0;
          if (feat.geometry.type === 'Polygon') {
            areaSqm = computeRingAreaSqm(feat.geometry.coordinates[0]);
          } else if (feat.geometry.type === 'MultiPolygon') {
            areaSqm = computeRingAreaSqm(feat.geometry.coordinates[0][0]);
          }

          const selectedSrc = map.getSource('octus-selected-building-src') as GeoJSONSource | undefined;
          selectedSrc?.setData({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {
                  color: '#00E5D4',
                  height: bHeight + 0.5,
                  base: bBase,
                },
                geometry: feat.geometry,
              },
            ],
          } as unknown as Parameters<GeoJSONSource['setData']>[0]);

          const loadingHtml = `<div style="font-family:Inter,sans-serif;min-width:200px;">
            <div style="display:flex;align-items:center;gap:8px;font-family:monospace;font-size:11px;color:#00E5D4;font-weight:700;">
              <span>ANALYZING BUILDING RISK...</span>
            </div>
            <div style="font-size:10.5px;color:#94A3B8;margin-top:4px;font-family:monospace;">
              Fetching elevation, drain proximity, live rain &amp; 10-yr history
            </div>
          </div>`;

          clickPopup.setLngLat(e.lngLat).setHTML(loadingHtml).addTo(map);

          try {
            const data = await api.get<BuildingRiskResponse>(
              `/monitoring/building-risk?lat=${e.lngLat.lat.toFixed(5)}&lng=${e.lngLat.lng.toFixed(5)}&height=${bHeight}&areaSqm=${areaSqm}`
            );
            const stageColor = STAGE_COLOR_HEX[data.stage] || '#00E5D4';
            selectedSrc?.setData({
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  properties: {
                    color: stageColor,
                    height: bHeight + 0.5,
                    base: bBase,
                  },
                  geometry: feat.geometry,
                },
              ],
            } as unknown as Parameters<GeoJSONSource['setData']>[0]);

            clickPopup.setLngLat(e.lngLat).setHTML(renderBuildingRiskPopupHtml(data)).addTo(map);
          } catch {
            clickPopup
              .setLngLat(e.lngLat)
              .setHTML(
                `<div style="font-family:monospace;font-size:11px;color:#FCA5A5;">Unable to fetch live risk telemetry for this building.</div>`
              )
              .addTo(map);
          }
        });
      }
    });

    map.on('click', (e: MapMouseEvent) => {
      if (onMapClickRef.current) {
        onMapClickRef.current(Number(e.lngLat.lat.toFixed(5)), Number(e.lngLat.lng.toFixed(5)));
      }
    });

    mapRef.current = map;

    const flyTimer = window.setTimeout(() => {
      map.resize();
      map.flyTo({
        center: [center[1], center[0]],
        zoom,
        pitch: is3DRef.current ? PITCH_3D : 0,
        bearing: is3DRef.current ? BEARING_3D : 0,
        duration: 1200,
      });
    }, 150);

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(container);

    return () => {
      window.clearTimeout(flyTimer);
      resizeObserver.disconnect();
      hoverPopup.remove();
      clickPopup.remove();
      styleLoadedRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const centerLat = center[0];
  const centerLng = center[1];

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [centerLng, centerLat],
      zoom,
      duration: 1200,
    });
  }, [centerLat, centerLng, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;

    const circlesSrc = map.getSource('octus-circles-src') as GeoJSONSource | undefined;
    circlesSrc?.setData(buildCirclesGeoJson(circles) as unknown as Parameters<GeoJSONSource['setData']>[0]);

    const polylinesSrc = map.getSource('octus-polylines-src') as GeoJSONSource | undefined;
    polylinesSrc?.setData(buildPolylinesGeoJson(polylines) as unknown as Parameters<GeoJSONSource['setData']>[0]);

    const markersSrc = map.getSource('octus-markers-src') as GeoJSONSource | undefined;
    markersSrc?.setData(buildMarkersGeoJson(markers) as unknown as Parameters<GeoJSONSource['setData']>[0]);
  }, [markers, polylines, circles]);

  const toggle3DMode = () => {
    const next3D = !is3D;
    setIs3D(next3D);

    const map = mapRef.current;
    if (!map) return;

    if (styleLoadedRef.current) {
      if (next3D && map.getSource('aws-terrarium')) {
        map.setTerrain({ source: 'aws-terrarium', exaggeration: 1.35 });
      } else {
        map.setTerrain(null);
      }

      if (map.getLayer('octus-3d-buildings')) {
        map.setLayoutProperty('octus-3d-buildings', 'visibility', next3D ? 'visible' : 'none');
      }
    }

    map.easeTo({
      pitch: next3D ? PITCH_3D : 0,
      bearing: next3D ? BEARING_3D : 0,
      duration: 700,
    });
  };

  return (
    <div
      className={`telemetry-card relative overflow-hidden rounded-2xl border border-sky-400/25 bg-[#060E1C] animate-map-reveal group shadow-glass-md ${
        heightClass === 'h-full' ? 'h-full' : ''
      }`}
    >
      {/* Top Specular Rim */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent z-[500]" />

      {/* Floating Telemetry Coordinates Bar */}
      <div className="absolute top-3 left-3 z-[500] pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#060E1C]/85 backdrop-blur-md border border-sky-400/30 text-[11px] font-mono text-slate-200 shadow-glass-sm">
        <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse shadow-[0_0_8px_#00E5D4]" />
        <span>RADAR: {center[0].toFixed(3)}° N, {center[1].toFixed(3)}° E</span>
      </div>

      {/* 2D / 3D Mode Toggle */}
      <button
        type="button"
        onClick={toggle3DMode}
        title={is3D ? 'Switch to 2D Top-Down View' : 'Switch to 3D Terrain & Buildings View'}
        className="absolute top-3 right-3 z-[500] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#060E1C]/90 hover:bg-[#0F1F38] backdrop-blur-md border border-sky-400/35 hover:border-[#00E5D4]/60 text-[11px] font-mono font-semibold text-slate-100 shadow-glass-sm transition-colors"
      >
        {is3D ? (
          <>
            <Box className="w-3.5 h-3.5 text-[#00E5D4]" />
            <span>3D VIEW</span>
          </>
        ) : (
          <>
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>2D VIEW</span>
          </>
        )}
      </button>

      {/* Map Container */}
      <div ref={containerRef} className={`w-full ${heightClass}`} />

      {/* Corner Reticle Accents */}
      <div className="pointer-events-none absolute bottom-2 left-2 z-[500] flex items-center gap-2 text-[10px] font-mono text-sky-400/75">
        <span>[ + ]</span>
        {is3D && !onMapClick && (
          <span className="px-2 py-0.5 rounded bg-[#060E1C]/80 border border-sky-400/20 text-slate-300">
            Click any 3D building to inspect risk
          </span>
        )}
      </div>
    </div>
  );
};
