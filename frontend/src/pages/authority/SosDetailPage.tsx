import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Siren, Radio, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { SosRequest } from '../../types';
import { LeafletMap } from '../../components/LeafletMap';
import { LoadingState } from '../../components/LoadingState';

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
    return <LoadingState message="Loading SOS Incident Telemetry..." subtext="Retrieving household GPS coordinates and dispatch history" />;
  }

  return (
    <div className="space-y-6 animate-page-switch">
      <Link to="/authority/sos" className="btn-telemetry inline-flex items-center gap-1.5 text-xs font-mono font-bold text-sky-400 hover:text-white cursor-pointer">
        <ArrowLeft className="w-4 h-4" />
        <span>&larr; Return to SOS Incident Management</span>
      </Link>

      {saved && (
        <div className="telemetry-card p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-mono font-medium flex items-center gap-2 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-4 h-4" />
          <span>SOS dispatch assignment &amp; status successfully recorded.</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/80 to-transparent" />
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-xs font-bold text-red-400 flex items-center gap-1.5">
                  <Siren className="w-4 h-4 animate-pulse" />
                  <span>Ticket {sos.ticketId}</span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1">{sos.headName}</h2>
                <div className="text-xs font-mono text-slate-400 mt-0.5">Reg ID: {sos.registrationId} &bull; Mobile: {sos.contactNumber}</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0070FF] text-white text-xs font-mono font-bold capitalize">
                {sos.status.replace('_', ' ')}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs font-mono bg-[#060E1C] p-4 rounded-xl border border-sky-400/15">
              <div><span className="text-slate-400">Emergency Type:</span> <strong className="capitalize text-red-300">{sos.emergencyType.replace('_', ' ')}</strong></div>
              <div><span className="text-slate-400">Occupants Needing Help:</span> <strong className="text-white">{sos.peopleCount}</strong></div>
              <div><span className="text-slate-400">Injured / Trapped:</span> <strong className={sos.injuredOrTrapped ? 'text-red-400 font-bold' : 'text-slate-200'}>{sos.injuredOrTrapped ? 'Yes' : 'No'}</strong></div>
              <div><span className="text-slate-400">Elderly / Disability:</span> <strong className={sos.elderlyOrDisabledNeed ? 'text-amber-400 font-bold' : 'text-slate-200'}>{sos.elderlyOrDisabledNeed ? 'Yes' : 'No'}</strong></div>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Reported Address &amp; Landmarks</div>
              <p className="text-sm text-white font-medium">{sos.location.address}</p>
              {sos.additionalInfo && <p className="text-xs font-mono text-sky-200 mt-2 bg-[#060E1C] p-3 rounded-lg border border-sky-400/15">{sos.additionalInfo}</p>}
            </div>

            <LeafletMap
              center={[sos.location.lat, sos.location.lng]}
              zoom={15}
              heightClass="h-60"
              markers={[
                {
                  id: 'sos',
                  lat: sos.location.lat,
                  lng: sos.location.lng,
                  title: `${sos.ticketId} • ${sos.headName}`,
                  subtitle: `${sos.emergencyType.replace('_', ' ')} (${sos.peopleCount} occupants)`,
                  color: 'red',
                },
              ]}
            />
          </div>
        </div>

        {/* Dispatch Form Controls */}
        <form onSubmit={handleUpdate} className="lg:col-span-5 telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4 h-fit">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF]/80 to-transparent" />
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#00E5D4]" />
            <span>Response &amp; Dispatch Controls</span>
          </h3>

          <div className="font-mono text-xs">
            <label className="block font-semibold text-slate-200 mb-1">Incident Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SosRequest['status'])}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
            >
              <option value="pending">Pending</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">Assistance in Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="font-mono text-xs">
            <label className="block font-semibold text-slate-200 mb-1">
              Assign Rescue Unit / Team
            </label>
            <input
              value={assignedTeam}
              onChange={(e) => setAssignedTeam(e.target.value)}
              placeholder="e.g. SDRF Boat Unit 3 / Medical Van 2"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
            />
          </div>

          <div className="font-mono text-xs">
            <label className="block font-semibold text-slate-200 mb-1">Field &amp; Resolution Notes</label>
            <textarea
              rows={4}
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              placeholder="Record dispatch notes or resolution status..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-telemetry w-full py-3 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_18px_rgba(0,112,255,0.4)] cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{saving ? 'Updating Incident...' : 'Commit Dispatch Update'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
