import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, MapPin, ArrowRight, Building2, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap } from '../../components/LeafletMap';
import { LoadingState } from '../../components/LoadingState';
import { Shelter } from '../../types';

export const ShelterSuitabilityPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [selecting, setSelecting] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ shelters: Shelter[] }>('/shelters/suitable').then((r) => setShelters(r.shelters)).catch(() => {});
  }, [household?._id]);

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

  const assignedId =
    typeof household?.assignedShelterId === 'string'
      ? household.assignedShelterId
      : household?.assignedShelterId?._id;

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Header Overview Card */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
              <h2 className="text-lg font-bold text-white tracking-tight">Household-Specific Shelter Suitability</h2>
            </div>
            <p className="text-xs font-mono text-slate-300 mt-1">
              Shelters are ranked by wheelchair ramps, ground-floor medical support, water supply, and capacity—not simple aerial distance.
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
            Vulnerability-Aware Matching
          </span>
        </div>

        {household && (
          <div className="pt-2">
            <LeafletMap
              center={[household.coordinates.lat, household.coordinates.lng]}
              zoom={13}
              heightClass="h-72"
              markers={[
                { id: 'home', lat: household.coordinates.lat, lng: household.coordinates.lng, title: 'Your Household', color: 'teal' },
                ...shelters.map((s) => ({
                  id: s._id,
                  lat: s.coordinates.lat,
                  lng: s.coordinates.lng,
                  title: s.name,
                  subtitle: `Suitability: ${s.suitabilityScore}/100 • ${s.remainingSeats} seats open`,
                  color: s.isRecommended ? ('green' as const) : ('teal' as const),
                })),
              ]}
            />
          </div>
        )}
      </div>

      {/* Shelter Ranking Cards */}
      <div className="space-y-4">
        {shelters.map((s) => {
          const isAssigned = assignedId === s._id;
          return (
            <div
              key={s._id}
              className={`telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-4 transition-all duration-300 ${
                s.isRecommended ? 'border-[#00E5D4]/50 shadow-[0_0_24px_rgba(0,229,212,0.18)]' : ''
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{s.name}</h3>
                    {s.isRecommended && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-[11px] font-bold">
                        Top Household Match
                      </span>
                    )}
                    {isAssigned && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0070FF] text-white font-mono text-[11px] font-bold">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5 font-mono">
                    <MapPin className="w-3.5 h-3.5 text-[#00E5D4]" />
                    <span>{s.address} ({s.distanceKm} km away)</span>
                  </p>
                </div>
                <div className="text-right font-mono">
                  <div className="text-xl font-black text-white">{s.suitabilityScore}/100</div>
                  <div className="text-xs text-slate-400">{s.remainingSeats} of {s.capacity} seats open</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {s.facilities.map((f) => (
                  <span key={f} className="px-2.5 py-1 rounded-lg bg-[#060E1C] border border-sky-400/15 text-slate-200 text-xs font-mono font-medium">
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
                  Sanitation: <strong className="text-slate-200">{s.sanitationQuality}</strong> &bull; Contact: {s.contactNumber}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => assignShelter(s._id)}
                    disabled={selecting === s._id || isAssigned}
                    className={`btn-telemetry px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      isAssigned
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 cursor-default'
                        : 'bg-[#0070FF] hover:bg-[#0EA5E9] text-white shadow-[0_0_14px_rgba(0,112,255,0.4)]'
                    }`}
                  >
                    {selecting === s._id ? 'Saving...' : isAssigned ? 'Active Assigned Shelter' : 'Set as Preferred Shelter'}
                  </button>
                  <Link
                    to={`/household/directions?shelterId=${s._id}`}
                    className="btn-telemetry px-4 py-2 rounded-xl bg-[#060E1C] border border-sky-400/25 hover:border-sky-400/50 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Walking Directions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
