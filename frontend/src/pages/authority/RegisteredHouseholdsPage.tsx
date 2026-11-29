import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../../services/api';
import { Household } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const RegisteredHouseholdsPage: React.FC = () => {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get<{ households: Household[] }>('/authority/households').then((r) => setHouseholds(r.households)).catch(() => {});
  }, []);

  const filtered = households.filter(
    (h) =>
      h.headName.toLowerCase().includes(query.toLowerCase()) ||
      h.registrationId.toLowerCase().includes(query.toLowerCase()) ||
      h.address.locality.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Registered Households ({households.length})</h2>
          <p className="text-xs text-slate-500">All verified resident profiles in the district.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, ID, locality..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Reg. ID</th>
              <th className="px-5 py-3.5">Household Head</th>
              <th className="px-5 py-3.5">Locality</th>
              <th className="px-5 py-3.5">Occupants</th>
              <th className="px-5 py-3.5">Assistance Needs</th>
              <th className="px-5 py-3.5">Risk Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((h) => {
              const assistCount = h.members.filter((m) => m.requiresAssistance).length;
              return (
                <tr key={h._id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-navy-900">{h.registrationId}</td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-navy-900">{h.headName}</div>
                    <div className="text-xs text-slate-500">{h.mobile}</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-700">{h.address.locality}, {h.address.city}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{h.currentOccupantCount} / {h.registeredMemberCount}</td>
                  <td className="px-5 py-4 text-xs text-slate-700">{assistCount > 0 ? `${assistCount} vulnerable` : 'None'}</td>
                  <td className="px-5 py-4"><RiskBadge stage={h.currentRiskStage} compact /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
