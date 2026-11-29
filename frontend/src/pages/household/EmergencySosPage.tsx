import React, { useEffect, useState } from 'react';
import { Siren, CheckCircle2, PhoneCall } from 'lucide-react';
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
    <div className="space-y-6">
      {createdSos && (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-1">
          <div className="flex items-center gap-2 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>SOS Request Recorded — Ticket {createdSos.ticketId}</span>
          </div>
          <p className="text-xs">
            Your emergency request has been sent to the Authority Command Dashboard. Keep your phone ({createdSos.contactNumber}) reachable. Rescue dispatch will update once a team is assigned.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
            <Siren className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy-900">Raise Emergency SOS Request</h2>
            <p className="text-xs text-slate-600">
              Use this when your household needs immediate rescue, medical help, or assisted evacuation.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-500">Registration ID</span>
              <div className="font-mono font-bold text-navy-900 mt-0.5">{household?.registrationId || 'KVL-CHN-1042'}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-500">Registered Location</span>
              <div className="font-semibold text-navy-900 mt-0.5">
                {household
                  ? `${household.address.houseNumber}, ${household.address.street}, ${household.address.locality}`
                  : 'Velachery, Chennai'}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Type of Emergency *</label>
              <select
                value={emergencyType}
                onChange={(e) => setEmergencyType(e.target.value as SosRequest['emergencyType'])}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option value="evacuation_assist">Assisted Evacuation Needed</option>
                <option value="flood_trapped">Trapped by Floodwater</option>
                <option value="medical">Medical Emergency</option>
                <option value="structural">Building / Structural Damage</option>
                <option value="cyclone_damage">Cyclone Wind Damage</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">People Needing Help *</label>
              <input
                type="number"
                min={1}
                required
                value={peopleCount}
                onChange={(e) => setPeopleCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number *</label>
              <input
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={injuredOrTrapped}
                onChange={(e) => setInjuredOrTrapped(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300"
              />
              <span>Someone is injured or trapped</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={elderlyOrDisabledNeed}
                onChange={(e) => setElderlyOrDisabledNeed(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300"
              />
              <span>Elderly or person with disability needs assistance</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Information</label>
            <textarea
              rows={3}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Describe water depth, floor level, medical needs, or access obstacles..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{submitting ? 'Sending SOS...' : 'Send Emergency SOS Request'}</span>
          </button>
        </form>
      </div>

      {/* Active / Past SOS Requests */}
      {myRequests.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-navy-900">Your Household SOS Requests</h3>
          <div className="space-y-3">
            {myRequests.map((r) => (
              <div key={r._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-bold text-sm text-navy-900">{r.ticketId} — {r.emergencyType.replace('_', ' ')}</div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {r.peopleCount} people • {r.assignedTeam ? `Assigned: ${r.assignedTeam}` : 'Awaiting team assignment'}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-semibold capitalize">
                  {r.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
