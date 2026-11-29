import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { AlertItem, RiskStage } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const AlertHistoryPage: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [stageFilter, setStageFilter] = useState<'all' | RiskStage>('all');

  useEffect(() => {
    api.get<{ alerts: AlertItem[] }>('/alerts').then((r) => setAlerts(r.alerts)).catch(() => {});
  }, []);

  const filtered = stageFilter === 'all' ? alerts : alerts.filter((a) => a.stage === stageFilter);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Alert History</h2>
          <p className="text-xs text-slate-500">Complete log of alerts issued for your household.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'green', 'yellow', 'orange', 'red'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStageFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border ${
                stageFilter === s
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Date &amp; Time</th>
              <th className="px-5 py-3.5">Severity</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Description &amp; Recommended Action</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((a) => (
              <tr key={a._id} className="hover:bg-slate-50/70">
                <td className="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                  {new Date(a.issuedAt).toLocaleString()}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <RiskBadge stage={a.stage} compact />
                </td>
                <td className="px-5 py-4 text-xs font-semibold uppercase text-slate-700">{a.type}</td>
                <td className="px-5 py-4">
                  <div className="font-semibold text-navy-900">{a.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{a.recommendedAction}</div>
                </td>
                <td className="px-5 py-4 text-xs font-semibold capitalize text-slate-700">{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
