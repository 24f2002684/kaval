import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { Household } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const AffectedHouseholdsPage: React.FC = () => {
  const [households, setHouseholds] = useState<Household[]>([]);

  useEffect(() => {
    api
      .get<{ households: Household[] }>('/authority/households')
      .then((r) => setHouseholds(r.households.filter((h) => h.currentRiskStage !== 'green')))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-3">
        <AlertTriangle className="w-6 h-6 text-orange-600" />
        <div>
          <h2 className="text-lg font-bold text-navy-900">Affected &amp; Elevated-Risk Households ({households.length})</h2>
          <p className="text-xs text-slate-500">Households currently in Yellow, Orange, or Red operational stages.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {households.map((h) => (
          <div key={h._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-bold text-navy-900">{h.headName} <span className="font-mono text-xs text-slate-500">({h.registrationId})</span></div>
                <div className="text-xs text-slate-600 mt-0.5">{h.address.houseNumber}, {h.address.street}, {h.address.locality}</div>
              </div>
              <RiskBadge stage={h.currentRiskStage} compact />
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              {h.geographicalAssessment.riskSummary}
            </p>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Risk Score: <strong className="text-navy-900">{h.riskScore}/100</strong></span>
              <span>Evacuation: <strong className="text-navy-900 capitalize">{h.evacuationStatus.replace('_', ' ')}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
