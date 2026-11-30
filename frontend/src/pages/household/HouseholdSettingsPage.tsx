import React, { useEffect, useState } from 'react';
import { Bell, Smartphone, Globe, CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const HouseholdSettingsPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [mobile, setMobile] = useState('');
  const [inApp, setInApp] = useState(true);
  const [push, setPush] = useState(true);
  const [sms, setSms] = useState(true);
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'ta' | 'hi'>('en');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!household) return;
    setMobile(household.mobile);
    setInApp(household.communicationPrefs?.inApp ?? true);
    setPush(household.communicationPrefs?.push ?? true);
    setSms(household.communicationPrefs?.sms ?? true);
    setPreferredLanguage(household.communicationPrefs?.preferredLanguage || 'en');
  }, [household]);

  if (!household) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await api.put(`/households/${household._id}`, {
        mobile,
        communicationPrefs: { inApp, push, sms, preferredLanguage },
      });
      await refreshProfile();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6 animate-page-switch">
      {saved && (
        <div className="telemetry-card p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-medium flex items-center gap-2 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Communication &amp; alerting preferences updated.</span>
        </div>
      )}

      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex items-center gap-2 border-b border-sky-400/15 pb-3">
          <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
          <h2 className="text-lg font-bold text-white tracking-tight">Multi-Channel Telemetry &amp; Alert Preferences</h2>
        </div>

        <div className="font-mono text-xs">
          <label className="block font-semibold text-slate-200 mb-1.5">Registered Mobile Number (for SMS Broadcasts)</label>
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full sm:w-80 px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Dispatch Channels</div>

          {[
            { label: 'In-App Telemetry Dashboard Advisories', desc: 'Active & Continuous Stream', checked: inApp, toggle: setInApp, icon: Bell },
            { label: 'Push Notifications (Mobile / Desktop)', desc: 'Immediate Audible Escalation', checked: push, toggle: setPush, icon: Smartphone },
            { label: 'Cellular SMS Offline Relay (56070)', desc: 'Operational without mobile internet data via cellular towers', checked: sms, toggle: setSms, icon: Smartphone },
          ].map((ch) => {
            const Icon = ch.icon;
            return (
              <label key={ch.label} className="flex items-center justify-between p-4 rounded-xl border border-sky-400/15 bg-[#060E1C] hover:border-sky-400/35 transition-all cursor-pointer">
                <div className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-[#00E5D4] mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-white font-sans">{ch.label}</div>
                    <div className="text-xs font-mono text-slate-400">{ch.desc}</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={ch.checked}
                  onChange={(e) => ch.toggle(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 text-[#0070FF]"
                />
              </label>
            );
          })}
        </div>

        <div className="font-mono text-xs">
          <label className="block font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-sky-400" />
            <span>Preferred Advisory Language</span>
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'ta' | 'hi')}
            className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
          >
            <option value="en">English (Primary)</option>
            <option value="ta">Tamil (தமிழ்)</option>
            <option value="hi">Hindi (हिन्दी)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-telemetry px-7 py-3 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_18px_rgba(0,112,255,0.4)] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Updating...' : 'Save Preferences'}</span>
        </button>
      </div>
    </form>
  );
};
