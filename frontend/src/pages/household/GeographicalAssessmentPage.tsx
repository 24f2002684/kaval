import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mountain, Waves, Building, Route, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LeafletMap, MapCircle, MapMarker, MapPolyline } from '../../components/LeafletMap';
import { GeographicalAssessment, Shelter } from '../../types';

interface GeoResponse {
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
  }, [household?._id]);

  if (!household || !data) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">Loading geographical assessment...</div>;
  }

  const { assessment, surroundings, shelters } = data;

  const markers: MapMarker[] = [
    {
      id: 'house',
      lat: household.coordinates.lat,
      lng: household.coordinates.lng,
      title: `${household.headName}'s House`,
      subtitle: `Elevation: ${assessment.elevationMeters}m`,
      color: 'navy',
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
    ...surroundings.rivers.map((r, i) => ({ id: `river-${i}`, coords: r.coords, color: '#2563EB', label: r.name })),
    ...surroundings.canalsAndDrains.map((d, i) => ({ id: `drain-${i}`, coords: d.coords, color: '#EA580C', dashArray: '6,6', label: d.name })),
  ];

  const circles: MapCircle[] = surroundings.waterBodies.map((w, i) => ({
    id: `lake-${i}`,
    lat: w.lat,
    lng: w.lng,
    radiusMeters: w.radiusMeters,
    color: '#0284C7',
    label: w.name,
  }));

  return (
    <div className="space-y-6">
      {/* Plain-language Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-lg font-bold text-navy-900">Geographical &amp; Infrastructure Assessment</h2>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
            Sample Hydrological &amp; Terrain Model
          </span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
          {assessment.riskSummary}
        </p>
      </div>

      {/* Interactive Map */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-navy-900 text-sm">Surrounding Waterways, Drainage &amp; Shelters</h3>
          <div className="flex flex-wrap gap-3 text-xs text-slate-600">
            <span>Navy: Your Home</span>
            <span>Blue Line: River</span>
            <span>Orange Dashed: Storm Drain</span>
            <span>Green: Shelters</span>
          </div>
        </div>
        <LeafletMap
          center={[household.coordinates.lat, household.coordinates.lng]}
          zoom={14}
          heightClass="h-96"
          markers={markers}
          polylines={polylines}
          circles={circles}
        />
      </div>

      {/* 8 Geographical Parameters */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <Mountain className="w-5 h-5 text-navy-900 mb-2" />
          <div className="text-xs text-slate-500">1. House Elevation</div>
          <div className="text-lg font-bold text-navy-900 mt-0.5">{assessment.elevationMeters} meters</div>
          <div className="text-xs text-slate-600 mt-1">2. Terrain: {assessment.terrainType}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <Waves className="w-5 h-5 text-blue-600 mb-2" />
          <div className="text-xs text-slate-500">3. Low-Lying &amp; 4. River Distance</div>
          <div className="text-lg font-bold text-navy-900 mt-0.5">{assessment.isLowLying ? 'Low-Lying Region' : 'Elevated Region'}</div>
          <div className="text-xs text-slate-600 mt-1">{assessment.nearestRiver} ({assessment.riverDistanceMeters}m)</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <Route className="w-5 h-5 text-orange-600 mb-2" />
          <div className="text-xs text-slate-500">5. Drainage &amp; 7. Roads/Bridges</div>
          <div className="text-sm font-bold text-navy-900 mt-0.5">{assessment.drainageNetwork}</div>
          <div className="text-xs text-slate-600 mt-1">{assessment.drainageDistanceMeters}m away • {assessment.nearbyRoadsAndBridges[0]}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <Building className="w-5 h-5 text-teal-deep mb-2" />
          <div className="text-xs text-slate-500">6. Historical &amp; 8. Building</div>
          <div className="text-sm font-bold text-navy-900 mt-0.5">{assessment.floorLevel}</div>
          <div className="text-xs text-slate-600 mt-1">{assessment.buildingType}</div>
        </div>
      </div>

      <div className="flex justify-end">
        <Link
          to="/household/history"
          className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <span>View 10-Year Historical Disaster Analysis</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
