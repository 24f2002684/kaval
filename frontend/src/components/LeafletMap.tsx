import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Crosshair, Layers, Radio } from 'lucide-react';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  color?: 'navy' | 'green' | 'yellow' | 'orange' | 'red' | 'teal';
}

export interface MapPolyline {
  id: string;
  coords: [number, number][];
  color: string;
  dashArray?: string;
  label?: string;
}

export interface MapCircle {
  id: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  color: string;
  label?: string;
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
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Start with a gentle altitude offset, then smoothly glide into target coordinates
    const initialZoom = Math.max(3, zoom - 2);
    const map = L.map(containerRef.current, {
      center,
      zoom: initialZoom,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    // Standard OpenStreetMap tiles (100% free, public, zero API key required)
    // Dark telemetry aesthetic is achieved dynamically via .leaflet-tile-pane in index.css
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    const flyTimer = window.setTimeout(() => {
      map.invalidateSize();
      map.flyTo(center, zoom, { duration: 1.2, easeLinearity: 0.2 });
    }, 150);

    return () => {
      window.clearTimeout(flyTimer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo(center, zoom, { duration: 1.2, easeLinearity: 0.2 });
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !onMapClick) return;
    const handler = (e: L.LeafletMouseEvent) => {
      onMapClick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    };
    map.on('click', handler);
    return () => {
      map.off('click', handler);
    };
  }, [onMapClick]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    polylines.forEach((line) => {
      const poly = L.polyline(line.coords, {
        color: line.color,
        weight: 5,
        opacity: 0.9,
        dashArray: line.dashArray,
      });
      if (line.label) poly.bindPopup(line.label);
      poly.addTo(group);
    });

    circles.forEach((c) => {
      const circle = L.circle([c.lat, c.lng], {
        radius: c.radiusMeters,
        color: c.color,
        fillColor: c.color,
        fillOpacity: 0.22,
        weight: 2,
      });
      if (c.label) circle.bindPopup(c.label);
      circle.addTo(group);
    });

    markers.forEach((m) => {
      const hex = COLOR_HEX[m.color || 'teal'] || COLOR_HEX.teal;
      const marker = L.circleMarker([m.lat, m.lng], {
        radius: 10,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: hex,
        fillOpacity: 1,
      });
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:180px;background:#060E1C;color:#F1F5F9;padding:6px;border-radius:8px;">
          <div style="font-weight:700;font-size:13px;color:#38BDF8;">${m.title}</div>
          ${m.subtitle ? `<div style="font-size:11px;color:#94A3B8;margin-top:3px;font-family:monospace;">${m.subtitle}</div>` : ''}
        </div>`
      );
      marker.addTo(group);
    });
  }, [markers, polylines, circles]);

  return (
    <div className={`telemetry-card relative overflow-hidden rounded-2xl border border-sky-400/25 bg-[#060E1C] animate-map-reveal group shadow-glass-md ${heightClass === 'h-full' ? 'h-full' : ''}`}>
      {/* Top Specular Rim */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent z-[500]" />

      {/* Floating Telemetry Coordinates Bar */}
      <div className="absolute top-3 left-3 z-[500] pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#060E1C]/85 backdrop-blur-md border border-sky-400/30 text-[11px] font-mono text-slate-200 shadow-glass-sm">
        <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse shadow-[0_0_8px_#00E5D4]" />
        <span>RADAR: {center[0].toFixed(3)}° N, {center[1].toFixed(3)}° E</span>
      </div>

      {/* Map Tile Container */}
      <div ref={containerRef} className={`w-full ${heightClass}`} />

      {/* Corner Reticle Accents */}
      <div className="pointer-events-none absolute top-2 right-2 z-[500] text-[10px] font-mono text-sky-400/60">
        [ + ]
      </div>
      <div className="pointer-events-none absolute bottom-2 left-2 z-[500] text-[10px] font-mono text-sky-400/60">
        [ + ]
      </div>
    </div>
  );
};
