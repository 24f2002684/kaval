import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, AlertTriangle, Siren, CheckCircle2, Navigation, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { Household, Shelter, SimulationState, SosRequest } from '../../types';
import { LeafletMap, MapMarker } from '../../components/LeafletMap';
import { RiskBadge } from '../../components/RiskBadge';

interface OverviewResponse {
  stats: {
    totalHouseholds: number;
    underActiveAlert: number;
    highRiskHouseholds: number;
    requiringEvacuation: number;
    totalSos: number;
    pendingSos: number;
    resolvedSos: number;
  };
  households: Household[];
  sosRequests: SosRequest[];
  shelters: Shelter[];
  simulation: SimulationState;
}

export const AuthorityOverviewPage: React.FC = () => {
  const [data, setData] = useState<OverviewResponse | null>(null);

  const load = () => {
    api.get<OverviewResponse>('/authority/overview').then(setData).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  if (!data) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">Loading authority command overview...</div>;
  }

  const { stats, households, sosRequests, shelters, simulation } = data;

  const markers: MapMarker[] = [
    ...households.map((h) => ({
      id: `hh-${h._id}`,
      lat: h.coordinates.lat,
      lng: h.coordinates.lng,
      title: `${h.headName} (${h.registrationId})`,
      subtitle: `Risk: ${h.currentRiskStage.toUpperCase()} (${h.riskScore}/100) • ${h.currentOccupantCount} occupants`,
      color: h.currentRiskStage === 'red' ? ('red' as const) : h.currentRiskStage === 'orange' ? ('orange' as const) : h.currentRiskStage === 'yellow' ? ('yellow' as const) : ('green' as const),
    })),
    ...shelters.map((s) => ({
      id: `sh-${s._id}`,
      lat: s.coordinates.lat,
      lng: s.coordinates.lng,
      title: `Shelter: ${s.name}`,
      subtitle: `${s.capacity - s.currentOccupancy} spots open`,
      color: 'teal' as const,
    })),
    ...sosRequests
      .filter((s) => s.status !== 'resolved')
      .map((s) => ({
        id: `sos-${s._id}`,
        lat: s.location.lat,
        lng: s.location.lng,
        title: `SOS ${s.ticketId}: ${s.headName}`,
        subtitle: `${s.emergencyType.replace('_', ' ')} • ${s.status}`,
        color: 'red' as const,
      })),
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Registered Households</span>
            <Users className="w-4 h-4 text-navy-900" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{stats.totalHouseholds}</div>
          <div className="text-xs text-slate-500 mt-1">{stats.underActiveAlert} under active alert</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>High-Risk Households</span>
            <AlertTriangle className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-orange-700 mt-2">{stats.highRiskHouseholds}</div>
          <div className="text-xs text-slate-500 mt-1">Orange &amp; Red stages</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Requiring Evacuation</span>
            <Navigation className="w-4 h-4 text-teal-deep" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{stats.requiringEvacuation}</div>
          <div className="text-xs text-slate-500 mt-1">Preparing / Evacuating / Assist</div>
        </div>

        <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Emergency SOS Requests</span>
            <Siren className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-red-700 mt-2">
            {stats.totalSos} <span className="text-xs font-normal text-slate-500">({stats.pendingSos} pending)</span>
          </div>
          <div className="text-xs text-emerald-700 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{stats.resolvedSos} resolved</span>
          </div>
        </div>
      </div>

      {/* Geographical Emergency Map */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-navy-900">Geographical Emergency Monitoring Map</h2>
            <p className="text-xs text-slate-500">
              Scenario: <strong className="capitalize">{simulation?.activeScenario.replace('_', ' ')}</strong> • Rainfall: {simulation?.rainfallMmHr} mm/hr • Wind: {simulation?.windSpeedKmh} km/h (Demo)
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-slate-600">
            <span>Red: High Risk / SOS</span>
            <span>Orange: Elevated</span>
            <span>Teal: Shelters</span>
          </div>
        </div>
        <LeafletMap center={[12.982, 80.225]} zoom={12} heightClass="h-96" markers={markers} />
      </div>

      {/* Recent SOS & High-Risk Households */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy-900 text-sm">Active SOS Requests</h3>
            <Link to="/authority/sos" className="text-xs font-semibold text-teal-deep hover:underline flex items-center gap-1">
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {sosRequests.slice(0, 4).map((s) => (
              <Link
                key={s._id}
                to={`/authority/sos/${s._id}`}
                className="block p-3.5 rounded-xl border border-slate-200 hover:border-navy-900 bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-navy-900">{s.ticketId} — {s.headName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-300 text-[11px] font-semibold capitalize">
                    {s.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-xs text-slate-600 mt-1">{s.location.address}</div>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy-900 text-sm">Highest-Risk Households</h3>
            <Link to="/authority/affected" className="text-xs font-semibold text-teal-deep hover:underline flex items-center gap-1">
              <span>View Affected</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {households.slice(0, 4).map((h) => (
              <div key={h._id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-navy-900">{h.headName} ({h.registrationId})</div>
                  <div className="text-xs text-slate-500">{h.address.locality} • Score {h.riskScore}/100</div>
                </div>
                <RiskBadge stage={h.currentRiskStage} compact />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
