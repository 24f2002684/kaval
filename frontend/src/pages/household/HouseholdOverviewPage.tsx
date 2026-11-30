import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  MapPin,
  CloudRain,
  Wind,
  Bell,
  Navigation,
  Siren,
  ArrowRight,
  ShieldCheck,
  CheckSquare,
  Square,
  Activity,
  Layers,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { AlertItem, EvacuationStatus, SimulationState } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

const READINESS_ITEMS = [
  { id: 'meds', label: 'Essential medicines (7-day supply)' },
  { id: 'docs', label: 'Ration card & IDs in waterproof pouch' },
  { id: 'water', label: 'Drinking water & dry rations' },
  { id: 'power', label: 'Charged phone, power bank & torch' },
];

export const HouseholdOverviewPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [weather, setWeather] = useState<{ temperatureC: number; windSpeedKmh: number; precipitationMm: number } | null>(null);
  const [sim, setSim] = useState<SimulationState | null>(null);
  const [liveLoading, setLiveLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('octus_readiness') || localStorage.getItem('kaval_readiness') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setAlertsLoading(true);
    api
      .get<{ alerts: AlertItem[] }>('/alerts?activeOnly=true')
      .then((r) => setAlerts(r.alerts))
      .catch(() => {})
      .finally(() => setAlertsLoading(false));

    if (household) {
      setLiveLoading(true);
      api
        .get<{ weather: { temperatureC: number; windSpeedKmh: number; precipitationMm: number }; simulation: SimulationState }>(
          `/monitoring/live?lat=${household.coordinates.lat}&lng=${household.coordinates.lng}`
        )
        .then((r) => {
          setWeather(r.weather);
          setSim(r.simulation);
        })
        .catch(() => {})
        .finally(() => setLiveLoading(false));
    }
  }, [household?._id]);

  if (!household) {
    return <LoadingState message="Loading Household Profile..." subtext="Syncing address, occupants, and latest risk stage" />;
  }

  const toggleCheck = (id: string) => {
    const next = { ...checkedItems, [id]: !checkedItems[id] };
    setCheckedItems(next);
    localStorage.setItem('octus_readiness', JSON.stringify(next));
  };

  const quickUpdateStatus = async (evacuationStatus: EvacuationStatus) => {
    setUpdatingStatus(true);
    try {
      await api.patch(`/households/${household._id}/evacuation-status`, { evacuationStatus });
      await refreshProfile();
    } finally {
      setUpdatingStatus(false);
    }
  };

  const latestAlert = alerts[0];
  const readyCount = READINESS_ITEMS.filter((i) => checkedItems[i.id]).length;

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Top Specular Status Hero Bar */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md flex flex-col md:flex-row md:items-center md:justify-between gap-5 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {household.headName}&apos;s Household
            </h2>
            <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[#0F223D] text-sky-300 font-semibold border border-sky-400/30">
              {household.registrationId}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 flex items-center gap-2 font-mono">
            <MapPin className="w-4 h-4 text-[#00E5D4] shrink-0" />
            <span>
              {household.address.houseNumber}, {household.address.street}, {household.address.locality}, {household.address.city} - {household.address.pinCode}
            </span>
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2.5">
          <RiskBadge stage={household.currentRiskStage} />
          <span className="text-xs font-mono text-slate-400">
            Evacuation State: <strong className="text-white capitalize">{household.evacuationStatus.replace('_', ' ')}</strong>
          </span>
        </div>
      </div>

      {/* 4 CarbonIQ-Grade Key Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span className="uppercase tracking-wider">Occupants</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {household.currentOccupantCount} <span className="text-xs font-normal text-slate-400">/ {household.registeredMemberCount} reg.</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">
            {household.members.filter((m) => m.requiresAssistance).length} require assisted evacuation
          </div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/70 to-transparent" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span className="uppercase tracking-wider">Rainfall (Doppler)</span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4]">
              <CloudRain className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {liveLoading ? (
              <div className="h-8 w-24 rounded-lg bg-slate-800/80 animate-pulse" />
            ) : (
              <>
                {sim?.rainfallMmHr ?? weather?.precipitationMm ?? 0}{' '}
                <span className="text-xs font-normal text-[#00E5D4]">mm/hr</span>
              </>
            )}
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">
            {liveLoading ? 'Syncing Doppler feed...' : `24h total: ${sim?.accumulatedRainfallMm ?? 0} mm`}
          </div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span className="uppercase tracking-wider">Wind Speed</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {liveLoading ? (
              <div className="h-8 w-24 rounded-lg bg-slate-800/80 animate-pulse" />
            ) : (
              <>
                {sim?.windSpeedKmh ?? weather?.windSpeedKmh ?? 0}{' '}
                <span className="text-xs font-normal text-amber-400">km/h</span>
              </>
            )}
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">
            {liveLoading ? 'Syncing surface wind...' : `Temp: ${weather?.temperatureC ?? 28}°C`}
          </div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span className="uppercase tracking-wider">Risk Score</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {household.riskScore} <span className="text-xs font-normal text-slate-400">/ 100</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">Elevation: {household.geographicalAssessment.elevationMeters}m MSL</div>
        </div>
      </div>

      {/* Dynamic Evacuation & Emergency Kit — only shown when risk stage warrants preparation or evacuation */}
      {(household.currentRiskStage !== 'green' || household.evacuationStatus !== 'not_needed') && (
        <div className="grid lg:grid-cols-2 gap-6">
          {(household.currentRiskStage === 'orange' ||
            household.currentRiskStage === 'red' ||
            household.evacuationStatus !== 'not_needed') && (
            <div className="telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-4">
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#00E5D4]" />
                  <span>Quick Evacuation Status Check-In</span>
                </h3>
                <span className="text-xs font-mono text-slate-400">Tap to broadcast</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'not_needed', label: 'Safe at Home' },
                    { id: 'preparing', label: 'Preparing Bag' },
                    { id: 'evacuating', label: 'En Route to Shelter' },
                    { id: 'reached_shelter', label: 'Inside Shelter' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => quickUpdateStatus(st.id)}
                    className={`btn-telemetry py-3 px-3 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                      household.evacuationStatus === st.id
                        ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_16px_rgba(0,112,255,0.4)] scale-[1.02]'
                        : 'bg-[#060E1C] text-slate-300 border-sky-400/15 hover:border-sky-400/35 hover:bg-[#0c1a2e]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-3">
            <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Family Emergency Grab-Bag Kit</span>
              </h3>
              <span className="text-xs font-mono font-semibold text-[#00E5D4]">
                {readyCount} / {READINESS_ITEMS.length} packed
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {READINESS_ITEMS.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
                    className={`btn-telemetry p-3 rounded-xl border text-left text-xs flex items-center gap-2.5 transition-all cursor-pointer ${
                      checked
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                        : 'bg-[#060E1C] border-sky-400/15 text-slate-300 hover:border-sky-400/30 hover:bg-[#0c1a2e]'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className={checked ? 'line-through opacity-75' : 'font-medium'}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Alert & Geographical Summary */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                <Bell className="w-4 h-4 text-orange-400" />
                <span>Personalized Alert Advisory</span>
              </h3>
              {latestAlert && <RiskBadge stage={latestAlert.stage} compact />}
            </div>
            {alertsLoading ? (
              <div className="mt-4 space-y-3 animate-fade-slide">
                <div className="h-4 w-48 rounded-md bg-slate-800/90 animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-3 w-full rounded bg-slate-800/70 animate-pulse" />
                  <div className="h-3 w-5/6 rounded bg-slate-800/60 animate-pulse" />
                </div>
                <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 space-y-2">
                  <div className="h-3 w-3/4 rounded bg-sky-500/20 animate-pulse" />
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#0070FF] via-[#00E5D4] to-[#0EA5E9] animate-shimmer-bar" />
                  </div>
                </div>
              </div>
            ) : latestAlert ? (
              <div className="mt-3.5 space-y-2.5 animate-fade-slide">
                <div className="font-bold text-sm text-white">{latestAlert.title}</div>
                <p className="text-xs text-slate-300 leading-relaxed font-mono">{latestAlert.whyReceiving}</p>
                <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/20 text-xs text-slate-200">
                  <strong className="text-sky-300">Action:</strong> {latestAlert.recommendedAction}
                </div>
              </div>
            ) : (
              <p className="text-xs font-mono text-slate-400 mt-3">No active high-risk alerts at this time.</p>
            )}
          </div>
          <Link
            to="/household/alerts"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#38BDF8] hover:text-[#00E5D4] transition-colors"
          >
            <span>Open Alert Center</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="telemetry-card rounded-2xl p-6 shadow-glass-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-[#38BDF8]" />
                <span>Geographical Risk Summary</span>
              </h3>
              <span className="font-mono text-[10px] text-sky-300 uppercase px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30">
                Terrain Analysis
              </span>
            </div>
            <div className="mt-3.5 space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-sky-400/10">
                <span className="text-slate-400">Elevation:</span>
                <span className="text-white font-bold">{household.geographicalAssessment.elevationMeters}m MSL</span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-400/10">
                <span className="text-slate-400">Distance to Major Drain:</span>
                <span className="text-[#00E5D4] font-bold">{household.geographicalAssessment.drainageDistanceMeters}m</span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-400/10">
                <span className="text-slate-400">Distance to River:</span>
                <span className="text-sky-300 font-bold">{household.geographicalAssessment.riverDistanceMeters}m</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Historical Flood Exposure:</span>
                <span className="text-amber-400 font-bold capitalize">{household.geographicalAssessment.historicalFloodExposure}</span>
              </div>
            </div>
          </div>
          <Link
            to="/household/geography"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#38BDF8] hover:text-[#00E5D4] transition-colors"
          >
            <span>Full Geographical Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
