import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mountain, Waves, Building, Route, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LeafletMap, MapCircle, MapMarker, MapPolyline } from '../../components/LeafletMap';
import { LoadingState } from '../../components/LoadingState';
import { GeographicalAssessment, Shelter } from '../../types';

interface GeoResponse {
  household?: { coordinates: { lat: number; lng: number }; headName: string };
  assessment: GeographicalAssessment;
  surroundings: {
    rivers: Array<{ name: string; coords: [number, number][] }>;
    canalsAndDrains: Array<{ name: string; coords: [number, number][] }>;
    waterBodies: Array<{ name: string; lat: number; lng: number; radiusMeters: number }>;
    bridgesAndRoads: Array<{ name: string; lat: number; lng: number; status: string }>;
  };
  shelters: Shelter[];
}

export const GeographicalAssessmentPage: React.FC = () => {
  const { household } = useAuth();
  const [data, setData] = useState<GeoResponse | null>(null);

  useEffect(() => {
    if (!household) return;
    api.get<GeoResponse>(`/households/${household._id}/geographical-assessment`).then(setData).catch(() => {});
  }, [household?._id, household?.coordinates?.lat, household?.coordinates?.lng]);

  if (!household || !data) {
    return <LoadingState message="Analyzing Geographical Terrain..." subtext="Mapping nearby rivers, drainage networks, and elevation" />;
  }

  const { assessment, surroundings, shelters } = data;
  const houseLat = data.household?.coordinates?.lat ?? household.coordinates.lat;
  const houseLng = data.household?.coordinates?.lng ?? household.coordinates.lng;

  const markers: MapMarker[] = [
    {
      id: 'house',
      lat: houseLat,
      lng: houseLng,
      title: `${household.headName}'s House`,
      subtitle: `Elevation: ${assessment.elevationMeters}m`,
      color: 'teal',
    },
    ...shelters.map((s) => ({
      id: s._id,
      lat: s.coordinates.lat,
      lng: s.coordinates.lng,
      title: s.name,
      subtitle: `Shelter (${s.capacity - s.currentOccupancy} spots open)`,
      color: 'green' as const,
    })),
    ...surroundings.bridgesAndRoads.map((b, i) => ({
      id: `bridge-${i}`,
      lat: b.lat,
      lng: b.lng,
      title: b.name,
      subtitle: `Road/Bridge status: ${b.status}`,
      color: b.status === 'watch' ? ('orange' as const) : ('teal' as const),
    })),
  ];

  const polylines: MapPolyline[] = [
    ...surroundings.rivers.map((r, i) => ({
      id: `river-${i}`,
      coords: r.coords,
      color: '#38BDF8',
      label: r.name,
      description: 'Nearest waterway / river basin monitored for overflow',
    })),
    ...surroundings.canalsAndDrains.map((d, i) => ({
      id: `drain-${i}`,
      coords: d.coords,
      color: '#F97316',
      dashArray: '6,6',
      label: d.name,
      description: 'Neighborhood storm drain & surface runoff channel',
    })),
  ];

  const circles: MapCircle[] = surroundings.waterBodies.map((w, i) => ({
    id: `lake-${i}`,
    lat: w.lat,
    lng: w.lng,
    radiusMeters: w.radiusMeters,
    color: '#00E5D4',
    label: w.name,
    description: `Highlighted water retention & low-lying buffer zone (${w.radiusMeters}m radius)`,
  }));

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Plain-Language Summary with Specular Rim */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-3">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Geographical &amp; Infrastructure Assessment</h2>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 font-semibold">
            Digital Terrain Model (DTM)
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-[#060E1C]/90 p-4 rounded-xl border border-sky-400/15 font-mono">
          {assessment.riskSummary}
        </p>
      </div>

      {/* Interactive Map */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#00E5D4]" />
            <span>Surrounding Waterways, Storm Drainage &amp; Accessible Shelters</span>
          </h3>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-300">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#00E5D4]" /> Your Home</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#38BDF8]" /> {assessment.nearestRiver || 'Nearest Waterway'}</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500" /> Storm Drain</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Shelters</span>
          </div>
        </div>
        <LeafletMap
          center={[houseLat, houseLng]}
          zoom={14}
          heightClass="h-96"
          markers={markers}
          polylines={polylines}
          circles={circles}
        />
      </div>

      {/* 8 Geographical Parameters in 4 CarbonIQ Specular Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-3">
            <Mountain className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">1. Elevation &amp; 2. Terrain</div>
          <div className="text-2xl font-black font-mono text-white mt-1">{assessment.elevationMeters}m MSL</div>
          <div className="text-xs font-mono text-sky-300 mt-2">Terrain: {assessment.terrainType}</div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/70 to-transparent" />
          <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4] mb-3">
            <Waves className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">3. Low-Lying &amp; 4. River Distance</div>
          <div className="text-lg font-bold text-white mt-1 font-mono">{assessment.isLowLying ? 'Low-Lying Basin' : 'Elevated Terrain'}</div>
          <div className="text-xs font-mono text-slate-400 mt-2">{assessment.nearestRiver} ({assessment.riverDistanceMeters}m)</div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" />
          <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-400/30 flex items-center justify-center text-orange-400 mb-3">
            <Route className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">5. Drainage &amp; 7. Approach Roads</div>
          <div className="text-base font-bold text-white mt-1 truncate">{assessment.drainageNetwork}</div>
          <div className="text-xs font-mono text-slate-400 mt-2">{assessment.drainageDistanceMeters}m away &bull; {assessment.nearbyRoadsAndBridges[0]}</div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 mb-3">
            <Building className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">6. Floor Level &amp; 8. Structure</div>
          <div className="text-base font-bold text-white mt-1 font-mono">{assessment.floorLevel}</div>
          <div className="text-xs font-mono text-slate-400 mt-2">{assessment.buildingType}</div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Link
          to="/household/history"
          className="btn-telemetry inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#091526] hover:bg-[#0e223d] border border-sky-400/30 text-sky-300 font-mono text-xs font-bold transition-all shadow-glass-sm"
        >
          <span>View 10-Year Disaster History</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
