import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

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
  navy: '#0B1D2B',
  green: '#059669',
  yellow: '#D97706',
  orange: '#EA580C',
  red: '#DC2626',
  teal: '#0D9488',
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

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(center, zoom);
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
        weight: 4,
        opacity: 0.85,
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
        fillOpacity: 0.18,
        weight: 2,
      });
      if (c.label) circle.bindPopup(c.label);
      circle.addTo(group);
    });

    markers.forEach((m) => {
      const hex = COLOR_HEX[m.color || 'navy'] || COLOR_HEX.navy;
      const marker = L.circleMarker([m.lat, m.lng], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: hex,
        fillOpacity: 1,
      });
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:160px;">
          <div style="font-weight:700;font-size:13px;color:#0B1D2B;">${m.title}</div>
          ${m.subtitle ? `<div style="font-size:12px;color:#475569;margin-top:3px;">${m.subtitle}</div>` : ''}
        </div>`
      );
      marker.addTo(group);
    });
  }, [markers, polylines, circles]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl border border-slate-200 overflow-hidden bg-slate-100`}
    />
  );
};
