import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, MapPin, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap } from '../../components/LeafletMap';
import { LoadingState } from '../../components/LoadingState';
import { Shelter } from '../../types';

interface SuitableSheltersResponse {
  shelterNeeded: boolean;
  status: 'NO_SHELTER_NEEDED' | 'STANDBY_ADVISORY' | 'SHELTER_ACTIVATED';
  riskStage: string;
  headline: string;
  reason: string;
  shelters: Array<Shelter & { elevationMeters?: number; standbyOnly?: boolean }>;
}

export const ShelterSuitabilityPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [resData, setResData] = useState<SuitableSheltersResponse | null>(null);
  const [selecting, setSelecting] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<SuitableSheltersResponse>('/shelters/suitable')
      .then(setResData)
      .catch(() => {});
  }, [household?._id, household?.coordinates?.lat, household?.coordinates?.lng, household?.currentRiskStage]);

  const assignShelter = async (shelterId: string) => {
    if (!household) return;
    setSelecting(shelterId);
    try {
      await api.patch(`/households/${household._id}/evacuation-status`, { assignedShelterId: shelterId });
      await refreshProfile();
    } finally {
      setSelecting(null);
    }
  };

  if (!resData) {
    return (
      <LoadingState
        message="Evaluating Automated Shelter Status..."
        subtext="Checking live risk stage, elevation & nearby government relief centers"
      />
    );
  }

  const { shelterNeeded, status, headline, reason, shelters } = resData;
  const assignedId =
    typeof household?.assignedShelterId === 'string'
      ? household.assignedShelterId
      : household?.assignedShelterId?._id;

  const isSafe = status === 'NO_SHELTER_NEEDED';
  const isStandby = status === 'STANDBY_ADVISORY';

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Automated Status Banner */}
      <div
        className={`telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4 ${
          isSafe
            ? 'border-emerald-500/40 bg-emerald-500/5'
            : isStandby
              ? 'border-amber-500/40 bg-amber-500/5'
              : 'border-[#00E5D4]/45'
        }`}
      >
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              {isSafe ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              ) : isStandby ? (
                <Info className="w-5 h-5 text-amber-400" />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-[#00E5D4] animate-pulse" />
              )}
              <h2 className="text-lg font-bold text-white tracking-tight">{headline}</h2>
            </div>
            <p className="text-xs font-mono text-slate-300 mt-1.5 leading-relaxed">{reason}</p>
          </div>
          <span
            className={`font-mono text-xs px-3 py-1 rounded-full border font-semibold ${
              isSafe
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : isStandby
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
            }`}
          >
            {isSafe ? 'Safe • No Shelter Needed' : isStandby ? 'Advisory • Standby' : 'Automated Shelter Active'}
          </span>
        </div>

        {household && (
          <div className="pt-2">
            <LeafletMap
              center={[household.coordinates.lat, household.coordinates.lng]}
              zoom={13}
              heightClass="h-72"
              markers={[
                {
                  id: 'home',
                  lat: household.coordinates.lat,
                  lng: household.coordinates.lng,
                  title: 'Your Household',
                  subtitle: isSafe ? 'Condition Safe — No Evacuation Needed' : `${household.address.locality}`,
                  color: isSafe ? 'green' : 'teal',
                },
                ...shelters.map((s) => ({
                  id: s._id,
                  lat: s.coordinates.lat,
                  lng: s.coordinates.lng,
                  title: s.name,
                  subtitle: `Suitability: ${s.suitabilityScore}/100${typeof s.elevationMeters === 'number' ? ` • ${s.elevationMeters}m elev` : ''}`,
                  color: s.isRecommended ? ('green' as const) : ('teal' as const),
                })),
              ]}
            />
          </div>
        )}
      </div>

      {/* When Safe: Explicit Reassurance Card */}
      {isSafe && (
        <div className="telemetry-card rounded-2xl p-6 border border-emerald-500/30 bg-[#060E1C]/90 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-bold text-emerald-300">No Government Relief Camp Announced</div>
            <p className="text-xs font-mono text-slate-400">
              OCTUS continuously monitors live rainfall, river discharge, and IDRN alerts. Relief shelters will automatically activate here if your local risk escalates to Orange or Red.
            </p>
          </div>
          <Link
            to="/household/monitoring"
            className="btn-telemetry px-4 py-2 rounded-xl bg-[#060E1C] border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold hover:bg-emerald-500/10"
          >
            View Live Telemetry &rarr;
          </Link>
        </div>
      )}

      {/* Shelter Ranking Cards (Only shown on Advisory / Activated) */}
      {shelters.length > 0 && (
        <div className="space-y-4">
          {shelters.map((s) => {
            const isAssigned = assignedId === s._id;
            const isCustomOsm = !/^[0-9a-fA-F]{24}$/.test(s._id);
            const directionsUrl = isCustomOsm
              ? `/household/directions?lat=${s.coordinates.lat}&lng=${s.coordinates.lng}&name=${encodeURIComponent(s.name)}&address=${encodeURIComponent(s.address)}`
              : `/household/directions?shelterId=${s._id}`;

            return (
              <div
                key={s._id}
                className={`telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-4 transition-all duration-300 ${
                  s.isRecommended && shelterNeeded ? 'border-[#00E5D4]/50 shadow-[0_0_24px_rgba(0,229,212,0.18)]' : ''
                }`}
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{s.name}</h3>
                      {s.isRecommended && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-[11px] font-bold">
                          {s.standbyOnly ? 'Standby Match' : 'Top Household Match'}
                        </span>
                      )}
                      {isAssigned && shelterNeeded && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#0070FF] text-white font-mono text-[11px] font-bold">
                          Auto-Assigned
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5 font-mono">
                      <MapPin className="w-3.5 h-3.5 text-[#00E5D4]" />
                      <span>
                        {s.address} ({s.distanceKm} km away
                        {typeof s.elevationMeters === 'number' ? ` • ${s.elevationMeters}m elev` : ''})
                      </span>
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-xl font-black text-white">{s.suitabilityScore}/100</div>
                    <div className="text-xs text-slate-400">
                      {s.remainingSeats} of {s.capacity} seats open
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {s.facilities.map((f) => (
                    <span
                      key={f}
                      className="px-2.5 py-1 rounded-lg bg-[#060E1C] border border-sky-400/15 text-slate-200 text-xs font-mono font-medium"
                    >
                      {f}
                    </span>
                  ))}
                </div>

                {(s.suitabilityReasons?.length || s.suitabilityWarnings?.length) ? (
                  <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
                    {s.suitabilityReasons && s.suitabilityReasons.length > 0 && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                        {s.suitabilityReasons.map((r, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {s.suitabilityWarnings && s.suitabilityWarnings.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
                        {s.suitabilityWarnings.map((w, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-amber-200">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-sky-400/15">
                  <div className="text-xs font-mono text-slate-400">
                    Sanitation: <strong className="text-slate-200">{s.sanitationQuality}</strong> &bull; Contact:{' '}
                    {s.contactNumber}
                  </div>
                  <div className="flex gap-2">
                    {!isCustomOsm && shelterNeeded && (
                      <button
                        onClick={() => assignShelter(s._id)}
                        disabled={selecting === s._id || isAssigned}
                        className={`btn-telemetry px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                          isAssigned
                            ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 cursor-default'
                            : 'bg-[#0070FF] hover:bg-[#0EA5E9] text-white shadow-[0_0_14px_rgba(0,112,255,0.4)]'
                        }`}
                      >
                        {selecting === s._id ? 'Saving...' : isAssigned ? 'Active Assigned Shelter' : 'Set as Preferred'}
                      </button>
                    )}
                    <Link
                      to={directionsUrl}
                      className="btn-telemetry px-4 py-2 rounded-xl bg-[#060E1C] border border-sky-400/25 hover:border-sky-400/50 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Live Walking Route</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
