import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Siren } from 'lucide-react';
import { api } from '../../services/api';
import { SosRequest } from '../../types';
import { LeafletMap } from '../../components/LeafletMap';

export const SosDetailPage: React.FC = () => {
  const { id } = useParams();
  const [sos, setSos] = useState<SosRequest | null>(null);
  const [status, setStatus] = useState<SosRequest['status']>('pending');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get<{ request: SosRequest }>(`/sos/${id}`).then((r) => {
      setSos(r.request);
      setStatus(r.request.status);
      setAssignedTeam(r.request.assignedTeam || '');
      setResolutionNotes(r.request.resolutionNotes || '');
    });
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await api.patch<{ request: SosRequest }>(`/sos/${id}/status`, {
        status,
        assignedTeam,
        resolutionNotes,
      });
      setSos(res.request);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  if (!sos) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">Loading SOS request details...</div>;
  }

  return (
    <div className="space-y-6">
      <Link to="/authority/sos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to SOS Management</span>
      </Link>

      {saved && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>SOS dispatch &amp; status updated.</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-xs font-bold text-red-700 flex items-center gap-1.5">
                  <Siren className="w-4 h-4" />
                  <span>{sos.ticketId}</span>
                </div>
                <h2 className="text-xl font-bold text-navy-900 mt-1">{sos.headName}</h2>
                <div className="text-xs text-slate-500">Reg ID: {sos.registrationId} • Contact: {sos.contactNumber}</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-semibold capitalize">
                {sos.status.replace('_', ' ')}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><span className="text-slate-500">Emergency Type:</span> <strong className="capitalize">{sos.emergencyType.replace('_', ' ')}</strong></div>
              <div><span className="text-slate-500">People Needing Help:</span> <strong>{sos.peopleCount}</strong></div>
              <div><span className="text-slate-500">Injured / Trapped:</span> <strong>{sos.injuredOrTrapped ? 'Yes' : 'No'}</strong></div>
              <div><span className="text-slate-500">Elderly / Disability Need:</span> <strong>{sos.elderlyOrDisabledNeed ? 'Yes' : 'No'}</strong></div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Location &amp; Notes</div>
              <p className="text-sm text-navy-900 mt-1">{sos.location.address}</p>
              {sos.additionalInfo && <p className="text-xs text-slate-600 mt-2">{sos.additionalInfo}</p>}
            </div>

            <LeafletMap
              center={[sos.location.lat, sos.location.lng]}
              zoom={15}
              heightClass="h-60"
              markers={[{ id: 'sos', lat: sos.location.lat, lng: sos.location.lng, title: sos.ticketId, color: 'red' }]}
            />
          </div>
        </div>

        <form onSubmit={handleUpdate} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
          <h3 className="text-base font-bold text-navy-900">Response &amp; Dispatch Controls</h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Request Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SosRequest['status'])}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            >
              <option value="pending">Pending</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">Assistance in Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assign Emergency Response Team (leave blank if not dispatched)
            </label>
            <input
              value={assignedTeam}
              onChange={(e) => setAssignedTeam(e.target.value)}
              placeholder="e.g. SDRF Boat Unit 3 / Medical Van 2"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resolution / Field Notes</label>
            <textarea
              rows={4}
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              placeholder="Record dispatch updates or resolution details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
          >
            {saving ? 'Updating...' : 'Update SOS Status'}
          </button>
        </form>
      </div>
    </div>
  );
};
