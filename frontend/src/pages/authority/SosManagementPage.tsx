import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { SosRequest } from '../../types';

export const SosManagementPage: React.FC = () => {
  const [requests, setRequests] = useState<SosRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    api.get<{ requests: SosRequest[] }>('/sos').then((r) => setRequests(r.requests)).catch(() => {});
  }, []);

  const filtered = statusFilter === 'all' ? requests : requests.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Emergency SOS Management</h2>
          <p className="text-xs text-slate-500">Acknowledge requests, assign response teams, and track resolution.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'acknowledged', 'assigned', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border ${
                statusFilter === st ? 'bg-navy-900 text-white border-navy-900' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Ticket</th>
              <th className="px-5 py-3.5">Household &amp; Contact</th>
              <th className="px-5 py-3.5">Emergency</th>
              <th className="px-5 py-3.5">Team Assigned</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((r) => (
              <tr key={r._id} className="hover:bg-slate-50">
                <td className="px-5 py-4 font-mono text-xs font-bold text-navy-900">{r.ticketId}</td>
                <td className="px-5 py-4">
                  <div className="font-semibold text-navy-900">{r.headName} ({r.peopleCount} ppl)</div>
                  <div className="text-xs text-slate-500">{r.contactNumber} • {r.location.address}</div>
                </td>
                <td className="px-5 py-4 text-xs capitalize">
                  <span className="font-semibold text-red-700">{r.emergencyType.replace('_', ' ')}</span>
                  {r.elderlyOrDisabledNeed && <div className="text-amber-700">Elderly/Disability Need</div>}
                </td>
                <td className="px-5 py-4 text-xs text-slate-700">
                  {r.assignedTeam ? r.assignedTeam : <span className="text-slate-400 italic">Not yet assigned</span>}
                </td>
                <td className="px-5 py-4">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-navy-900 text-xs font-semibold capitalize">
                    {r.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <Link
                    to={`/authority/sos/${r._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-deep hover:underline"
                  >
                    <span>Manage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
