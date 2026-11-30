import React, { useEffect, useState } from 'react';
import { AlertTriangle, MapPin, Users, ShieldAlert } from 'lucide-react';
import { api } from '../../services/api';
import { Household } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

export const AffectedHouseholdsPage: React.FC = () => {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ households: Household[] }>('/authority/households')
      .then((r) => setHouseholds(r.households.filter((h) => h.currentRiskStage !== 'green')))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingState message="Loading Affected Households..." subtext="Filtering dwellings in Yellow, Orange, and Red stages" />;
  }

  return (
    <div className="space-y-6 animate-page-switch">
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex items-center gap-3.5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
        <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Affected &amp; Elevated-Risk Households ({households.length})</h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">Dwellings currently filtered into Yellow (Watch), Orange (Prepare), or Red (Danger) risk stages.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {households.map((h) => (
          <div key={h._id} className="telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-3.5 group">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-bold text-white text-base">
                  {h.headName} <span className="font-mono text-xs text-sky-300">({h.registrationId})</span>
                </div>
                <div className="text-xs font-mono text-slate-400 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00E5D4]" />
                  <span>{h.address.houseNumber}, {h.address.street}, {h.address.locality}</span>
                </div>
              </div>
              <RiskBadge stage={h.currentRiskStage} compact />
            </div>
            <p className="text-xs font-mono text-slate-300 bg-[#060E1C] p-3.5 rounded-xl border border-sky-400/15 leading-relaxed">
              {h.geographicalAssessment.riskSummary}
            </p>
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1 border-t border-sky-400/15">
              <span>Risk Score: <strong className="text-white">{h.riskScore} / 100</strong></span>
              <span>Evacuation: <strong className="text-white capitalize">{h.evacuationStatus.replace('_', ' ')}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
