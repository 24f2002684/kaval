import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  PhoneCall,
  Plus,
  Siren,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { EmergencyContact, SosRequest } from '../../types';

export const EmergencySosPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [peopleCount, setPeopleCount] = useState(household?.currentOccupantCount || 1);
  const [emergencyType, setEmergencyType] = useState<SosRequest['emergencyType']>('evacuation_assist');
  const [injuredOrTrapped, setInjuredOrTrapped] = useState(false);
  const [elderlyOrDisabledNeed, setElderlyOrDisabledNeed] = useState(true);
  const [contactNumber, setContactNumber] = useState(household?.mobile || '+919840112233');
  const [additionalInfo, setAdditionalInfo] = useState('');

  // Optional Emergency Contacts
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [notifyContacts, setNotifyContacts] = useState(true);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactRel, setNewContactRel] = useState('Relative');
  const [newContactPhone, setNewContactPhone] = useState('');

  // Confirmation Modal & Submission States
  const [confirmOpen, setConfirmOpen] = useState(false);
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
      setContacts(household.emergencyContacts || []);
    }
  }, [household?._id]);

  const handleAddInlineContact = () => {
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    setContacts([
      ...contacts,
      {
        name: newContactName.trim(),
        relationship: newContactRel.trim() || 'Relative',
        phone: newContactPhone.trim(),
      },
    ]);
    setNewContactName('');
    setNewContactRel('Relative');
    setNewContactPhone('');
    setShowAddContact(false);
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmOpen(true);
  };

  const handleConfirmSend = async () => {
    setSubmitting(true);
    try {
      const validContacts = notifyContacts
        ? contacts.filter((c) => c.name.trim() && c.phone.trim())
        : [];

      const res = await api.post<{ request: SosRequest }>('/sos', {
        registrationId: household?.registrationId,
        headName: household?.headName,
        contactNumber,
        peopleCount,
        emergencyType,
        injuredOrTrapped,
        elderlyOrDisabledNeed,
        additionalInfo,
        emergencyContacts: validContacts,
      });
      setCreatedSos(res.request);
      setAdditionalInfo('');
      setConfirmOpen(false);
      loadSos();
      refreshProfile();
    } finally {
      setSubmitting(false);
    }
  };

  const activeContacts = contacts.filter((c) => c.name.trim() && c.phone.trim());

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="telemetry-card w-full max-w-lg rounded-2xl border border-red-500/45 bg-[#060E1C] p-6 space-y-5 shadow-glass-lg animate-fade-slide">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
                  <Siren className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Confirm Emergency SOS Dispatch</h3>
                  <p className="text-xs font-mono text-slate-400">
                    This alerts Rescue Command immediately.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#040914] border border-sky-400/15 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Emergency:</span>
                <span className="text-red-300 font-bold capitalize">{emergencyType.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Occupants:</span>
                <span className="text-white font-bold">{peopleCount} person(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Callback Mobile:</span>
                <span className="text-[#00E5D4] font-bold">{contactNumber}</span>
              </div>
            </div>

            {/* Optional Emergency Contacts Preview */}
            <div className="p-3.5 rounded-xl bg-[#040914] border border-sky-400/15 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-amber-300 uppercase tracking-wider text-[10px]">
                  Emergency Contacts Notification (Optional)
                </span>
                {activeContacts.length > 0 && (
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer font-mono text-[11px]">
                    <input
                      type="checkbox"
                      checked={notifyContacts}
                      onChange={(e) => setNotifyContacts(e.target.checked)}
                      className="w-3.5 h-3.5 accent-[#0070FF]"
                    />
                    <span>Notify ({activeContacts.length})</span>
                  </label>
                )}
              </div>

              {activeContacts.length === 0 ? (
                <p className="text-slate-400 font-mono text-[11px]">
                  No emergency contacts configured. Only Rescue Command will be notified.
                </p>
              ) : notifyContacts ? (
                <div className="space-y-1.5 font-mono text-[11px]">
                  {activeContacts.map((c, idx) => (
                    <div key={idx} className="flex items-center justify-between text-slate-200">
                      <span>
                        {c.name} ({c.relationship})
                      </span>
                      <span className="text-[#00E5D4]">{c.phone}</span>
                    </div>
                  ))}
                  <div className="text-slate-400 pt-1">
                    Each contact will receive your live location, emergency type, and ticket ID.
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 font-mono text-[11px]">
                  Contact notifications skipped for this SOS.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-sky-400/20 text-xs font-mono font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmSend}
                className="btn-telemetry px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.5)] cursor-pointer disabled:opacity-60"
              >
                <Siren className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Confirm & Send SOS'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Confirmation Receipt & Contact Acknowledgement */}
      {createdSos && (
        <div className="telemetry-card p-5 sm:p-6 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-100 space-y-3 shadow-[0_0_24px_rgba(16,185,129,0.2)] animate-fade-slide">
          <div className="flex items-center gap-2 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>SOS Request Broadcasted — Ticket {createdSos.ticketId}</span>
          </div>
          <p className="text-xs font-mono text-emerald-200/90">
            Your emergency request has been delivered to the Authority Command Console. Keep your phone ({createdSos.contactNumber}) reachable.
          </p>

          {createdSos.notifiedContacts && createdSos.notifiedContacts.length > 0 && (
            <div className="pt-2 border-t border-emerald-400/25 space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00E5D4]">
                Emergency Contacts Acknowledged ({createdSos.notifiedContacts.length})
              </div>
              <div className="space-y-2">
                {createdSos.notifiedContacts.map((nc, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#060E1C]/85 border border-emerald-400/25 text-xs space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-white">
                        {nc.name} ({nc.relationship}) • {nc.phone}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                        {nc.channel || 'Notified'}
                      </span>
                    </div>
                    <p className="text-slate-300 font-mono text-[11px] leading-relaxed">{nc.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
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
              Instant priority dispatch to District Disaster Management &amp; your optional emergency contacts.
            </p>
          </div>
        </div>

        <form onSubmit={handleOpenConfirm} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 text-xs font-mono">
            <div>
              <span className="text-slate-400 uppercase tracking-wider">Household ID</span>
              <div className="font-bold text-[#00E5D4] mt-1 text-sm">{household?.registrationId || 'KVL-UNREG'}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-400 uppercase tracking-wider">Registered Coordinates / Address</span>
              <div className="font-semibold text-white mt-1">
                {household
                  ? `${household.address.houseNumber}, ${household.address.street}, ${household.address.locality}, ${household.address.city}`
                  : 'Registered Locality'}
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

          {/* Optional Emergency Contacts Panel */}
          <div className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
                <Users className="w-4 h-4 text-amber-400" />
                <span>Emergency Contacts to Notify (Optional)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddContact((v) => !v)}
                className="text-xs font-mono font-bold text-[#00E5D4] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Contact</span>
              </button>
            </div>

            {showAddContact && (
              <div className="grid sm:grid-cols-4 gap-2 pt-2 border-t border-sky-400/15 text-xs">
                <input
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Contact Name"
                  className="px-3 py-2 rounded-xl border border-sky-400/20 text-xs"
                />
                <input
                  value={newContactRel}
                  onChange={(e) => setNewContactRel(e.target.value)}
                  placeholder="Relation (Neighbor/Son)"
                  className="px-3 py-2 rounded-xl border border-sky-400/20 text-xs"
                />
                <input
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="Phone (+91...)"
                  className="px-3 py-2 rounded-xl border border-sky-400/20 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddInlineContact}
                  className="px-3 py-2 rounded-xl bg-[#0070FF] text-white font-mono font-bold text-xs cursor-pointer"
                >
                  Save Contact
                </button>
              </div>
            )}

            {activeContacts.length === 0 ? (
              <p className="text-[11px] font-mono text-slate-400">
                No emergency contacts added. You can add trusted relatives or neighbors above, or proceed without them.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {activeContacts.map((c, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#091526] border border-sky-400/25 text-xs font-mono text-slate-200"
                  >
                    <PhoneCall className="w-3 h-3 text-[#00E5D4]" />
                    <span>
                      {c.name} ({c.relationship}) • {c.phone}
                    </span>
                    <button
                      type="button"
                      onClick={() => setContacts(contacts.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
            className="btn-telemetry w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(220,38,38,0.5)] cursor-pointer"
          >
            <Siren className="w-5 h-5 animate-pulse" />
            <span>Transmit Emergency SOS to Rescue Command</span>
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
                    {req.notifiedContacts && req.notifiedContacts.length > 0
                      ? ` • ${req.notifiedContacts.length} contact(s) notified`
                      : ''}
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
