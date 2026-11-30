import React, { useEffect, useState } from 'react';
import { Siren, CheckCircle2, PhoneCall, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { SosRequest } from '../../types';

export const EmergencySosPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [peopleCount, setPeopleCount] = useState(household?.currentOccupantCount || 1);
  const [emergencyType, setEmergencyType] = useState<SosRequest['emergencyType']>('evacuation_assist');
  const [injuredOrTrapped, setInjuredOrTrapped] = useState(false);
  const [elderlyOrDisabledNeed, setElderlyOrDisabledNeed] = useState(true);
  const [contactNumber, setContactNumber] = useState(household?.mobile || '+919840112233');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdSos, setCreatedSos] = useState<SosRequest | null>(null);
  const [myRequests, setMyRequests] = useState<SosRequest[]>([]);

  const loadSos = () => {
    api.get<{ requests: SosRequest[] }>('/sos').then((r) => setMyRequests(r.requests)).catch(() => {});
  };

  useEffect(() => {
    loadSos();
    if (household) {
      setPeopleCount(household.currentOccupantCount || 1);
      setContactNumber(household.mobile);
    }
  }, [household?._id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ request: SosRequest }>('/sos', {
        registrationId: household?.registrationId,
        headName: household?.headName,
        contactNumber,
        peopleCount,
        emergencyType,
        injuredOrTrapped,
        elderlyOrDisabledNeed,
        additionalInfo,
      });
      setCreatedSos(res.request);
      setAdditionalInfo('');
      loadSos();
      refreshProfile();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-page-switch">
      {createdSos && (
        <div className="telemetry-card p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 space-y-1 shadow-[0_0_24px_rgba(16,185,129,0.2)]">
          <div className="flex items-center gap-2 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>SOS Request Broadcasted — Ticket {createdSos.ticketId}</span>
          </div>
          <p className="text-xs font-mono">
            Your emergency request has been delivered to the Authority Command Console. Keep your phone ({createdSos.contactNumber}) reachable. Rescue team dispatch is pending.
          </p>
        </div>
      )}

      {/* SOS Form Card */}
      <div className="telemetry-card rounded-2xl border border-red-500/40 p-6 sm:p-7 shadow-glass-md space-y-5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(220,38,38,0.5)]">
            <Siren className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Raise Emergency SOS Request</h2>
            <p className="text-xs font-mono text-slate-300 mt-0.5">
              Instant priority dispatch link directly into the District Disaster Management console.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 text-xs font-mono">
            <div>
              <span className="text-slate-400 uppercase tracking-wider">Household ID</span>
              <div className="font-bold text-[#00E5D4] mt-1 text-sm">{household?.registrationId || 'KVL-CHN-1042'}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-400 uppercase tracking-wider">Registered Coordinates / Address</span>
              <div className="font-semibold text-white mt-1">
                {household
                  ? `${household.address.houseNumber}, ${household.address.street}, ${household.address.locality}`
                  : 'Begumpet, Hyderabad'}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 font-mono">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">Type of Emergency *</label>
              <select
                value={emergencyType}
                onChange={(e) => setEmergencyType(e.target.value as SosRequest['emergencyType'])}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value="evacuation_assist">Assisted Evacuation Needed</option>
                <option value="flood_trapped">Trapped by Floodwater</option>
                <option value="medical">Medical Emergency</option>
                <option value="structural">Building / Structural Damage</option>
                <option value="cyclone_damage">Cyclone Wind Damage</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">Occupants Needing Rescue *</label>
              <input
                type="number"
                min={1}
                required
                value={peopleCount}
                onChange={(e) => setPeopleCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">Active Callback Mobile *</label>
              <input
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 font-mono text-xs">
            <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={injuredOrTrapped}
                onChange={(e) => setInjuredOrTrapped(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 text-red-600 focus:ring-red-500"
              />
              <span className="text-red-400 font-bold">Occupant Injured / Physically Trapped</span>
            </label>
            <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={elderlyOrDisabledNeed}
                onChange={(e) => setElderlyOrDisabledNeed(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 text-[#0070FF] focus:ring-sky-500"
              />
              <span>Wheelchair / Bedridden / Infant Assistance Required</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold text-slate-200 mb-1">
              Surrounding Water Level &amp; Landmarks
            </label>
            <textarea
              rows={3}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="E.g., Water is knee-deep near gate. Elderly mother cannot walk down stairs."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-telemetry w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(220,38,38,0.5)] cursor-pointer"
          >
            <Siren className="w-5 h-5 animate-pulse" />
            <span>{submitting ? 'Transmitting Distress Signal...' : 'Transmit Emergency SOS to Rescue Command'}</span>
          </button>
        </form>
      </div>

      {/* Prior SOS Tickets */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <span>Active &amp; Historical SOS Tickets</span>
        </h3>
        {myRequests.length === 0 ? (
          <p className="text-xs font-mono text-slate-400">No active SOS requests logged for this household.</p>
        ) : (
          <div className="space-y-3">
            {myRequests.map((req) => (
              <div
                key={req._id}
                className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span className="text-[#00E5D4]">Ticket: {req.ticketId}</span>
                    <span className="capitalize text-slate-300">({req.emergencyType.replace('_', ' ')})</span>
                  </div>
                  <div className="text-slate-400 mt-1">
                    {req.peopleCount} occupants &bull; Registered {new Date(req.createdAt).toLocaleTimeString()}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full uppercase font-bold text-[10px] ${
                    req.status === 'resolved'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse'
                  }`}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
