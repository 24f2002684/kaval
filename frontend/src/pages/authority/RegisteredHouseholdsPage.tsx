import React, { useEffect, useState } from 'react';
import { Search, Users, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { Household } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

export const RegisteredHouseholdsPage: React.FC = () => {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get<{ households: Household[] }>('/authority/households')
      .then((r) => setHouseholds(r.households))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingState message="Loading Registered Households..." subtext="Fetching census directory & mobility profiles" />;
  }

  const filtered = households.filter(
    (h) =>
      h.headName.toLowerCase().includes(query.toLowerCase()) ||
      h.registrationId.toLowerCase().includes(query.toLowerCase()) ||
      h.address.locality.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-page-switch">
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex flex-wrap items-center justify-between gap-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Registered Households Directory ({households.length})</h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">Census database of registered families with OCR-verified vulnerability flags.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resident name, KVL ID, locality..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sky-400/20 text-xs font-mono focus:outline-none"
          />
        </div>
      </div>

      <div className="telemetry-card rounded-2xl shadow-glass-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead className="bg-[#060E1C] border-b border-sky-400/15 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Reg. ID</th>
                <th className="px-5 py-4 font-sans font-bold">Household Head</th>
                <th className="px-5 py-4">Locality</th>
                <th className="px-5 py-4">Occupants</th>
                <th className="px-5 py-4">Assistance Needs</th>
                <th className="px-5 py-4">Risk Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-400/10">
              {filtered.map((h) => {
                const assistCount = h.members.filter((m) => m.requiresAssistance).length;
                return (
                  <tr key={h._id} className="hover:bg-[#09172c]/60 transition-colors">
                    <td className="px-5 py-4 text-xs font-bold text-[#00E5D4]">{h.registrationId}</td>
                    <td className="px-5 py-4 font-sans">
                      <div className="font-bold text-white">{h.headName}</div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">{h.mobile}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300 font-sans">{h.address.locality}, {h.address.city}</td>
                    <td className="px-5 py-4 text-xs text-slate-200">{h.currentOccupantCount} / {h.registeredMemberCount}</td>
                    <td className="px-5 py-4 text-xs">
                      {assistCount > 0 ? (
                        <span className="text-amber-400 font-bold">{assistCount} vulnerable</span>
                      ) : (
                        <span className="text-slate-500">None</span>
                      )}
                    </td>
                    <td className="px-5 py-4"><RiskBadge stage={h.currentRiskStage} compact /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
