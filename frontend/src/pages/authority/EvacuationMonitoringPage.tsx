import React, { useEffect, useState } from 'react';
import { Navigation } from 'lucide-react';
import { api } from '../../services/api';
import { Household } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const EvacuationMonitoringPage: React.FC = () => {
  const [households, setHouseholds] = useState<Household[]>([]);

  useEffect(() => {
    api.get<{ households: Household[] }>('/authority/households').then((r) => setHouseholds(r.households)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-3">
        <Navigation className="w-6 h-6 text-teal-deep" />
        <div>
          <h2 className="text-lg font-bold text-navy-900">Evacuation Status Monitoring</h2>
          <p className="text-xs text-slate-500">Real-time resident self-reported evacuation progress and shelter arrivals.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Household</th>
              <th className="px-5 py-3.5">Locality</th>
              <th className="px-5 py-3.5">Risk Stage</th>
              <th className="px-5 py-3.5">Evacuation Status</th>
              <th className="px-5 py-3.5">Assigned Shelter</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {households.map((h) => (
              <tr key={h._id} className="hover:bg-slate-50">
                <td className="px-5 py-4">
                  <div className="font-semibold text-navy-900">{h.headName}</div>
                  <div className="text-xs text-slate-500">{h.registrationId} • {h.currentOccupantCount} occupants</div>
                </td>
                <td className="px-5 py-4 text-xs text-slate-700">{h.address.locality}</td>
                <td className="px-5 py-4"><RiskBadge stage={h.currentRiskStage} compact /></td>
                <td className="px-5 py-4">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-navy-900 text-xs font-semibold capitalize">
                    {h.evacuationStatus.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-5 py-4 text-xs text-slate-700">
                  {typeof h.assignedShelterId === 'object' && h.assignedShelterId
                    ? h.assignedShelterId.name
                    : 'Not assigned'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
