import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Siren, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { SosRequest } from '../../types';
import { LoadingState } from '../../components/LoadingState';

export const SosManagementPage: React.FC = () => {
  const [requests, setRequests] = useState<SosRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    api
      .get<{ requests: SosRequest[] }>('/sos')
      .then((r) => setRequests(r.requests))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingState variant="alerts" message="Loading SOS Dispatch Queue..." subtext="Retrieving active distress beacons & rescue assignments" />;
  }

  const filtered = statusFilter === 'all' ? requests : requests.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6 animate-page-switch">
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex flex-wrap items-center justify-between gap-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/80 to-transparent" />
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Emergency SOS Incident Management</h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">Acknowledge incoming household distress beacons, deploy NDRF/SDRF teams, and track rescue closures.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'acknowledged', 'assigned', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`btn-telemetry px-3 py-1.5 rounded-xl text-xs font-mono font-semibold capitalize border transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_14px_rgba(0,112,255,0.4)]'
                  : 'bg-[#060E1C] text-slate-300 border-sky-400/20 hover:border-sky-400/40'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="telemetry-card rounded-2xl shadow-glass-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead className="bg-[#060E1C] border-b border-sky-400/15 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Ticket</th>
                <th className="px-5 py-4 font-sans font-bold">Household &amp; Contact</th>
                <th className="px-5 py-4">Emergency Type</th>
                <th className="px-5 py-4">Dispatch Team</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-400/10">
              {filtered.map((r) => (
                <tr key={r._id} className="hover:bg-[#09172c]/60 transition-colors">
                  <td className="px-5 py-4 text-xs font-bold text-[#00E5D4]">{r.ticketId}</td>
                  <td className="px-5 py-4 font-sans">
                    <div className="font-bold text-white">{r.headName} ({r.peopleCount} ppl)</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">{r.contactNumber} &bull; {r.location.address}</div>
                  </td>
                  <td className="px-5 py-4 text-xs capitalize">
                    <span className="font-semibold text-red-300">{r.emergencyType.replace('_', ' ')}</span>
                    {r.elderlyOrDisabledNeed && <div className="text-amber-400 text-[11px] font-bold">Elderly/Disability Flag</div>}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-300">
                    {r.assignedTeam ? <strong className="text-white">{r.assignedTeam}</strong> : <span className="text-slate-500 italic">Unassigned</span>}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize font-mono text-[11px] ${
                      r.status === 'resolved'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-red-500/15 text-red-300 border border-red-500/30'
                    }`}>
                      {r.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      to={`/authority/sos/${r._id}`}
                      className="btn-telemetry inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-[#00E5D4]"
                    >
                      <span>Dispatch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
