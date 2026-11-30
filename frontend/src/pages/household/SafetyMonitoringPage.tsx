import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, Users, MessageSquare, Siren, Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';
import { AlertItem, Shelter, SmsMessage, SosRequest } from '../../types';

export const SafetyMonitoringPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [sosList, setSosList] = useState<SosRequest[]>([]);
  const [smsList, setSmsList] = useState<SmsMessage[]>([]);
  const [matchedShelterName, setMatchedShelterName] = useState<string>('');
  const [shelterNeeded, setShelterNeeded] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get<{ alerts: AlertItem[] }>('/alerts?activeOnly=true').then((r) => setAlerts(r.alerts)).catch(() => {}),
      api.get<{ requests: SosRequest[] }>('/sos').then((r) => setSosList(r.requests)).catch(() => {}),
      api.get<{ messages: SmsMessage[] }>('/sms/history').then((r) => setSmsList(r.messages)).catch(() => {}),
      api
        .get<{ shelterNeeded?: boolean; shelters?: Shelter[] }>('/shelters/suitable')
        .then((r) => {
          setShelterNeeded(Boolean(r.shelterNeeded));
          setMatchedShelterName(r.shelters?.[0]?.name || '');
        })
        .catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (!household || loading) {
    return (
      <LoadingState
        message="Loading Safety & Check-In Telemetry..."
        subtext="Syncing active alerts, SOS status & SMS history"
      />
    );
  }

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
    <div className="space-y-6 animate-page-switch">
      {/* All Clear or Active Monitoring Banner */}
      <div
        className={`telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isAllClear ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' : ''
        }`}
      >
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex items-start gap-3.5">
          <ShieldCheck className={`w-8 h-8 shrink-0 mt-0.5 ${isAllClear ? 'text-emerald-400' : 'text-[#00E5D4]'}`} />
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              {isAllClear ? 'All Clear — Conditions Stabilized' : 'Continuous Household Safety Monitoring Active'}
            </h2>
            <p className="text-xs font-mono text-slate-300 mt-1 leading-relaxed">
              {isAllClear
                ? 'Based on regional sensors and drainage outflow telemetry, immediate flood/cyclone hazard has receded.'
                : 'OCTUS continuously evaluates rain gauges, drainage backflow, and resident safety check-ins.'}
            </p>
          </div>
        </div>
        <RiskBadge stage={household.currentRiskStage} />
      </div>

      {/* 4 Status KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="text-[11px] text-slate-400 uppercase tracking-wider">Evacuation Status</div>
          <div className="text-xl font-black text-white mt-2 capitalize font-mono">
            {household.evacuationStatus.replace('_', ' ')}
          </div>
        </div>
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/70 to-transparent" />
          <div className="text-[11px] text-slate-400 uppercase tracking-wider">Assigned Safe Shelter</div>
          <div className="text-sm font-bold text-[#00E5D4] mt-2 truncate font-sans">
            {!shelterNeeded && isAllClear
              ? 'None Required (Safe)'
              : matchedShelterName ||
                (typeof household.assignedShelterId === 'object' && household.assignedShelterId
                  ? household.assignedShelterId.name
                  : `${household.address.locality} Relief Center`)}
          </div>
        </div>
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/70 to-transparent" />
          <div className="text-[11px] text-slate-400 uppercase tracking-wider">Active SOS Beacons</div>
          <div className="text-xl font-black text-white mt-2">
            {sosList.filter((s) => s.status !== 'resolved').length} <span className="text-xs font-normal text-slate-400">pending</span>
          </div>
        </div>
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
          <div className="text-[11px] text-slate-400 uppercase tracking-wider">Last Safety Check-In</div>
          <div className="text-sm font-bold text-white mt-2">
            {new Date(household.safetyStatus.lastCheckInAt).toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Family Member Status & Check-in */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" />
              <span>Family Member Safety Status</span>
            </h3>
            <span className="text-xs font-mono text-[#00E5D4] font-semibold">{household.members.length} Members Logged</span>
          </div>
          <div className="space-y-2.5 font-mono text-xs">
            {household.members.map((m, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white font-sans text-sm">{m.name}</div>
                  <div className="text-slate-400 mt-0.5">{m.relationship} &bull; Age {m.age}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold capitalize">
                  {(m.safetyCheckIn || household.evacuationStatus).replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex gap-2 font-mono">
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional status note (e.g. Moved upstairs, rations ready)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
            />
            <button
              onClick={handleCheckIn}
              disabled={checkingIn}
              className="btn-telemetry px-5 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_0_14px_rgba(0,112,255,0.4)] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{checkingIn ? 'Updating...' : 'Check In Safe'}</span>
            </button>
          </div>
        </div>

        {/* Latest Communications */}
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
            <h3 className="font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#00E5D4]" />
              <span>Latest Communications &amp; SMS Relays</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">Node Feed</span>
          </div>

          {alerts[0] && (
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 text-xs font-mono space-y-1">
              <div className="font-bold text-white flex items-center justify-between">
                <span>Active Advisory: {alerts[0].title}</span>
                <span className="text-sky-300">{new Date(alerts[0].issuedAt).toLocaleTimeString()}</span>
              </div>
              <p className="text-slate-300 font-sans mt-1">{alerts[0].recommendedAction}</p>
            </div>
          )}

          <div className="space-y-2 font-mono text-xs">
            <div className="text-slate-400 uppercase tracking-wider text-[10px]">Recent Cellular SMS Inquiries</div>
            {smsList.slice(-2).map((m) => (
              <div key={m._id} className="p-3 rounded-xl bg-[#060E1C] border border-sky-400/10 text-slate-300">
                <span className="text-[#00E5D4] font-bold uppercase text-[10px] block mb-1">
                  {m.sender === 'user' ? 'Outgoing Resident SMS' : 'Incoming OCTUS Dispatch'}
                </span>
                <p className="font-sans text-xs">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
