import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, Users, MessageSquare, Siren } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { RiskBadge } from '../../components/RiskBadge';
import { AlertItem, SmsMessage, SosRequest } from '../../types';

export const SafetyMonitoringPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [sosList, setSosList] = useState<SosRequest[]>([]);
  const [smsList, setSmsList] = useState<SmsMessage[]>([]);
  const [notes, setNotes] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);

  useEffect(() => {
    api.get<{ alerts: AlertItem[] }>('/alerts').then((r) => setAlerts(r.alerts)).catch(() => {});
    api.get<{ requests: SosRequest[] }>('/sos').then((r) => setSosList(r.requests)).catch(() => {});
    api.get<{ messages: SmsMessage[] }>('/sms/history').then((r) => setSmsList(r.messages)).catch(() => {});
  }, []);

  if (!household) return null;

  const isAllClear = household.currentRiskStage === 'green' || household.safetyStatus?.allClear;

  const handleCheckIn = async () => {
    setCheckingIn(true);
    try {
      await api.patch(`/households/${household._id}/safety-checkin`, { notes });
      await refreshProfile();
      setNotes('');
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* All Clear or Active Monitoring Banner */}
      <div
        className={`rounded-2xl border p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isAllClear ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-start gap-3">
          <ShieldCheck className={`w-7 h-7 shrink-0 mt-0.5 ${isAllClear ? 'text-emerald-600' : 'text-teal-deep'}`} />
          <div>
            <h2 className="text-lg font-bold">
              {isAllClear ? 'All Clear — Conditions Have Stabilized' : 'Continuous Household Safety Monitoring Active'}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {isAllClear
                ? 'Based on the latest sample hazard telemetry, immediate flood/cyclone danger has passed. Continue following local civic advisories.'
                : 'KAVAL continues tracking rainfall, drainage levels, and your family status until conditions return to normal.'}
            </p>
          </div>
        </div>
        <RiskBadge stage={household.currentRiskStage} />
      </div>

      {/* Status Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-slate-500">Evacuation Status</div>
          <div className="text-base font-bold text-navy-900 mt-1 capitalize">
            {household.evacuationStatus.replace('_', ' ')}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-slate-500">Assigned Shelter</div>
          <div className="text-sm font-bold text-navy-900 mt-1">
            {typeof household.assignedShelterId === 'object' && household.assignedShelterId
              ? household.assignedShelterId.name
              : 'Velachery Govt School'}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-slate-500">Pending SOS Requests</div>
          <div className="text-base font-bold text-navy-900 mt-1">
            {sosList.filter((s) => s.status !== 'resolved').length} active
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-slate-500">Last Safety Check-In</div>
          <div className="text-sm font-bold text-navy-900 mt-1">
            {new Date(household.safetyStatus.lastCheckInAt).toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Family Member Status & Check-in */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-navy-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-deep" />
            <span>Family Member Safety Status</span>
          </h3>
          <div className="space-y-2.5">
            {household.members.map((m, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-sm">
                <div>
                  <div className="font-semibold text-navy-900">{m.name}</div>
                  <div className="text-xs text-slate-500">{m.relationship} • Age {m.age}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold capitalize text-navy-900">
                  {(m.safetyCheckIn || household.evacuationStatus).replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex gap-2">
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional safety note (e.g. Everyone safe upstairs)"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              onClick={handleCheckIn}
              disabled={checkingIn}
              className="px-4 py-2 rounded-xl bg-teal-deep hover:bg-navy-900 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{checkingIn ? 'Updating...' : 'Check In Safe'}</span>
            </button>
          </div>
        </div>

        {/* Latest Communications */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-navy-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal-deep" />
            <span>Latest Communications &amp; Updates</span>
          </h3>
          {alerts[0] && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-navy-900">Latest Alert: {alerts[0].title}</div>
              <p className="text-slate-600">{alerts[0].recommendedAction}</p>
            </div>
          )}
          {smsList[smsList.length - 1] && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-navy-900">Latest SMS Message</div>
              <p className="text-slate-600">{smsList[smsList.length - 1].text}</p>
            </div>
          )}
          {sosList[0] && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs space-y-1 flex items-start gap-2">
              <Siren className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-red-900">SOS {sosList[0].ticketId} ({sosList[0].status})</div>
                <p className="text-red-800">{sosList[0].assignedTeam || 'Pending rescue team assignment'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
