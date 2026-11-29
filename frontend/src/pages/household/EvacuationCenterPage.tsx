import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { EvacuationStatus, Shelter } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const EvacuationCenterPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [recommendedShelter, setRecommendedShelter] = useState<Shelter | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api
      .get<{ shelters: Shelter[] }>('/shelters/suitable')
      .then((res) => setRecommendedShelter(res.shelters[0] || null))
      .catch(() => {});
  }, [household?._id]);

  if (!household) return null;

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
    <div className="space-y-6">
      {/* Danger & Recommendation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Evacuation Recommendation &amp; Status</h2>
            <p className="text-xs text-slate-500">
              Tailored for {household.currentOccupantCount} occupants currently at home
            </p>
          </div>
          <RiskBadge stage={household.currentRiskStage} />
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-2">
          <div className="font-semibold text-navy-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-orange-600" />
            <span>
              {household.currentRiskStage === 'red'
                ? 'Immediate evacuation advised due to high inundation risk.'
                : household.currentRiskStage === 'orange'
                  ? 'Early preparation & assisted movement recommended before approach roads flood.'
                  : 'Evacuation is not currently required, but keep your family plan ready.'}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Reason: {household.geographicalAssessment.riskSummary}
          </p>
        </div>

        {/* Status Selector */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Update Your Household Evacuation Status
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            {(
              [
                { id: 'preparing', label: 'Preparing to Evacuate' },
                { id: 'evacuating', label: 'Evacuating Now' },
                { id: 'reached_shelter', label: 'Reached Shelter Safely' },
                { id: 'need_assistance', label: 'Need Assistance' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                disabled={updating}
                onClick={() => updateStatus(st.id)}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  household.evacuationStatus === st.id
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {household.evacuationStatus === st.id && <CheckCircle2 className="w-4 h-4 text-teal-bright shrink-0" />}
                <span>{st.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Family-Aware Evacuation Plan */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-deep" />
            <span>Family-Aware Evacuation Arrangement</span>
          </h3>
          <span className="text-xs text-slate-500">Family kept together by default</span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
            <div className="text-xs font-bold uppercase text-amber-900">
              Members Requiring Assistance ({assistMembers.length})
            </div>
            {assistMembers.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {assistMembers.map((m, i) => (
                  <li key={i} className="bg-white p-3 rounded-lg border border-amber-200">
                    <div className="font-semibold text-navy-900">{m.name} (Age {m.age})</div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Mobility: {m.mobilityStatus.replace('_', ' ')} {m.medicalNeeds ? `• ${m.medicalNeeds}` : ''}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-600">No members flagged with special mobility constraints.</p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold uppercase text-slate-600">
              Accompanying &amp; Independent Members ({independentMembers.length})
            </div>
            <ul className="space-y-2 text-sm">
              {independentMembers.map((m, i) => (
                <li key={i} className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="font-semibold text-navy-900">{m.name} (Age {m.age})</div>
                  <div className="text-xs text-slate-500">{m.relationship} • Can assist vulnerable members</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Recommended Shelter Card */}
      {recommendedShelter && (
        <div className="bg-teal-50/60 border-2 border-teal-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-teal-800">
              Best-Suited Shelter for Your Family
            </div>
            <h3 className="text-lg font-bold text-navy-900 mt-1">{recommendedShelter.name}</h3>
            <p className="text-xs text-slate-600 mt-1">{recommendedShelter.address}</p>
            <div className="text-xs font-semibold text-teal-800 mt-2">
              Suitability Score: {recommendedShelter.suitabilityScore}/100 • {recommendedShelter.distanceKm} km away
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/household/shelters"
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-navy-900 text-xs font-semibold border border-slate-300"
            >
              Compare All Shelters
            </Link>
            <Link
              to="/household/directions"
              className="px-5 py-2.5 rounded-xl bg-teal-deep hover:bg-navy-900 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <span>Step-by-Step Directions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
