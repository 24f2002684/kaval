import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldAlert, ArrowRight, CheckCircle2, Navigation, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { EvacuationStatus, Shelter } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

export const EvacuationCenterPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [recommendedShelter, setRecommendedShelter] = useState<Shelter | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ shelters: Shelter[] }>('/shelters/suitable')
      .then((res) => setRecommendedShelter(res.shelters[0] || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [household?._id]);

  if (!household || loading) {
    return (
      <LoadingState
        message="Loading Evacuation & Shelter Match..."
        subtext="Evaluating accessible shelters and member mobility priorities"
      />
    );
  }

  const assistMembers = household.members.filter((m) => m.requiresAssistance || m.age >= 65 || m.age <= 6);
  const independentMembers = household.members.filter((m) => !assistMembers.includes(m));

  const updateStatus = async (evacuationStatus: EvacuationStatus) => {
    setUpdating(true);
    try {
      await api.patch(`/households/${household._id}/evacuation-status`, { evacuationStatus });
      await refreshProfile();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Danger & Recommendation */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
              <h2 className="text-lg font-bold text-white tracking-tight">Evacuation Recommendation &amp; Broadcast Status</h2>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Customized for {household.currentOccupantCount} family members currently residing at your doorstep.
            </p>
          </div>
          <RiskBadge stage={household.currentRiskStage} />
        </div>

        <div className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/20 text-xs font-mono text-slate-200 space-y-2">
          <div className="font-bold text-white flex items-center gap-2 text-sm">
            <ShieldAlert className="w-4 h-4 text-orange-400 shrink-0" />
            <span>
              {household.currentRiskStage === 'red'
                ? 'Immediate evacuation advised due to critical inundation danger.'
                : household.currentRiskStage === 'orange'
                  ? 'Early preparation & assisted movement recommended before approach roads flood.'
                  : 'Evacuation is not currently required; keep emergency kit packed.'}
            </span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Terrain rationale: {household.geographicalAssessment.riskSummary}
          </p>
        </div>

        {/* Status Selector */}
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Broadcast Realtime Evacuation Status to District Operations
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            {(
              [
                { id: 'preparing', label: 'Preparing to Evacuate' },
                { id: 'evacuating', label: 'Evacuating Now' },
                { id: 'reached_shelter', label: 'Reached Shelter' },
                { id: 'need_assistance', label: 'Need Assisted Rescue' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                disabled={updating}
                onClick={() => updateStatus(st.id)}
                className={`btn-telemetry p-3.5 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  household.evacuationStatus === st.id
                    ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_18px_rgba(0,112,255,0.45)] scale-[1.02]'
                    : 'bg-[#060E1C] text-slate-300 border-sky-400/15 hover:border-sky-400/35 hover:bg-[#0c1a2e]'
                }`}
              >
                {household.evacuationStatus === st.id && <CheckCircle2 className="w-4 h-4 text-[#00E5D4] shrink-0" />}
                <span>{st.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Family-Aware Evacuation Plan */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            <span>Family-Aware Evacuation Arrangement</span>
          </h3>
          <span className="text-xs font-mono text-sky-300">Unity First: Families kept together</span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 font-mono text-xs">
            <div className="font-bold uppercase tracking-wider text-amber-300">
              Members Requiring Assistance ({assistMembers.length})
            </div>
            {assistMembers.length > 0 ? (
              <ul className="space-y-2">
                {assistMembers.map((m, i) => (
                  <li key={i} className="bg-[#060E1C] p-3 rounded-lg border border-amber-500/25">
                    <div className="font-bold text-white font-sans text-sm">{m.name} (Age {m.age})</div>
                    <div className="text-slate-400 mt-1">
                      Mobility: <strong className="text-amber-300 capitalize">{m.mobilityStatus.replace('_', ' ')}</strong> {m.medicalNeeds ? `• ${m.medicalNeeds}` : ''}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400">No members flagged with mobility or medical constraints.</p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 space-y-2 font-mono text-xs">
            <div className="font-bold uppercase tracking-wider text-slate-300">
              Accompanying &amp; Independent Members ({independentMembers.length})
            </div>
            <ul className="space-y-2">
              {independentMembers.map((m, i) => (
                <li key={i} className="bg-[#091526] p-3 rounded-lg border border-sky-400/15">
                  <div className="font-bold text-white font-sans text-sm">{m.name} (Age {m.age})</div>
                  <div className="text-slate-400 mt-1">{m.relationship} &bull; Can assist vulnerable members</div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {recommendedShelter && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-sky-500/15 to-[#0070FF]/10 border border-sky-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 mt-2">
            <div>
              <div className="text-xs font-mono font-bold text-[#00E5D4] uppercase tracking-wider">
                Assigned Safe Shelter Match
              </div>
              <div className="text-base font-bold text-white mt-0.5">{recommendedShelter.name}</div>
              <div className="text-xs font-mono text-slate-300 mt-0.5">
                {recommendedShelter.address} &bull; {recommendedShelter.distanceKm} km away &bull; {recommendedShelter.remainingSeats} seats open
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                to={`/household/directions?shelterId=${recommendedShelter._id}`}
                className="btn-telemetry px-4 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono text-xs font-bold flex items-center gap-1.5 shadow-[0_0_14px_rgba(0,112,255,0.4)]"
              >
                <span>Walking Directions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
