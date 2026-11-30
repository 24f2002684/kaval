import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, AlertTriangle, Siren, CheckCircle2, Navigation, ArrowRight, ShieldAlert, Radio } from 'lucide-react';
import { api } from '../../services/api';
import { Household, Shelter, SimulationState, SosRequest } from '../../types';
import { LeafletMap, MapMarker } from '../../components/LeafletMap';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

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
    return <LoadingState message="Loading Command Overview..." subtext="Aggregating registered households, SOS tickets, and shelters" />;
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
    <div className="space-y-6 animate-page-switch">
      {/* 4 CarbonIQ-Grade KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Registered Households */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Registered Households</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {stats.totalHouseholds}
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span>{stats.underActiveAlert} under active alert</span>
          </div>
        </div>

        {/* Card 2: High Risk */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-orange-400/80 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">High-Risk Dwellings</span>
            <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-400/30 flex items-center justify-center text-orange-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-orange-400 mt-2 tracking-tight">
            {stats.highRiskHouseholds}
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">
            Orange &amp; Red stages prioritized
          </div>
        </div>

        {/* Card 3: Evacuation Queue */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Requiring Evacuation</span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4]">
              <Navigation className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {stats.requiringEvacuation}
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">
            Preparing / Transit / Assisted
          </div>
        </div>

        {/* Card 4: SOS Requests */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group border-red-500/35">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/80 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Active SOS Requests</span>
            <div className="w-8 h-8 rounded-xl bg-red-500/15 border border-red-500/35 flex items-center justify-center text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.3)]">
              <Siren className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-red-300 mt-2 tracking-tight">
            {stats.totalSos} <span className="text-xs font-mono font-normal text-slate-400">({stats.pendingSos} pending)</span>
          </div>
          <div className="text-xs font-mono text-emerald-400 mt-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{stats.resolvedSos} resolved rescues</span>
          </div>
        </div>
      </div>

      {/* Geographical Emergency Map Section */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
              <h2 className="text-base font-bold text-white">Geographical Emergency Monitoring Map</h2>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Active Scenario: <strong className="text-sky-300 capitalize">{simulation?.activeScenario.replace('_', ' ')}</strong> &bull; Rain: {simulation?.rainfallMmHr} mm/hr &bull; Wind: {simulation?.windSpeedKmh} km/h
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-300">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" /> High Risk / SOS</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Watch / Prepare</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#00E5D4]" /> Accessible Shelters</span>
          </div>
        </div>
        <LeafletMap center={[17.415, 78.465]} zoom={11} heightClass="h-96" markers={markers} />
      </div>

      {/* Recent SOS & High-Risk Households */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Siren className="w-4 h-4 text-red-500 animate-pulse" />
              <span>Active Emergency SOS Queue</span>
            </h3>
            <Link to="/authority/sos" className="text-xs font-mono text-sky-400 hover:text-white flex items-center gap-1">
              <span>View All ({sosRequests.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {sosRequests.filter((s) => s.status !== 'resolved').slice(0, 4).map((sos) => (
              <div
                key={sos._id}
                className="p-3.5 rounded-xl bg-[#060E1C] border border-red-500/25 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>{sos.ticketId}: {sos.headName}</span>
                    <span className="px-2 py-0.5 rounded-md bg-red-500/15 border border-red-500/30 text-red-300 font-mono text-[10px]">
                      {sos.emergencyType.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-slate-400 font-mono mt-0.5">
                    Occupants: {sos.peopleCount} &bull; {sos.location.address}
                  </div>
                </div>
                <Link
                  to={`/authority/sos/${sos._id}`}
                  className="btn-telemetry px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-[11px] shrink-0"
                >
                  Dispatch
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" />
              <span>Top High-Risk Households</span>
            </h3>
            <Link to="/authority/affected" className="text-xs font-mono text-sky-400 hover:text-white flex items-center gap-1">
              <span>View Affected</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {households
              .filter((h) => h.currentRiskStage === 'red' || h.currentRiskStage === 'orange')
              .slice(0, 4)
              .map((hh) => (
                <div
                  key={hh._id}
                  className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-2">
                      <span>{hh.headName}</span>
                      <span className="font-mono text-[10px] text-sky-300">({hh.registrationId})</span>
                    </div>
                    <div className="text-slate-400 font-mono mt-0.5">
                      {hh.address.locality} &bull; {hh.currentOccupantCount} occupants
                    </div>
                  </div>
                  <RiskBadge stage={hh.currentRiskStage} compact />
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
