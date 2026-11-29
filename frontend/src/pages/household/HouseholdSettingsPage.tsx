import React, { useEffect, useState } from 'react';
import { Bell, Smartphone, Globe, CheckCircle2, Save } from 'lucide-react';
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
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      {saved && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Communication preferences saved.</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <h2 className="text-lg font-bold text-navy-900">Multi-Channel Alert &amp; Communication Settings</h2>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Mobile Number (for SMS Alerts)</label>
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full sm:w-80 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Notification Channels</div>

          {[
            { label: 'In-App Dashboard Alerts', desc: 'Configured & Active', checked: inApp, toggle: setInApp, icon: Bell },
            { label: 'Browser / Mobile Push Notifications', desc: 'Configured (Simulated in Prototype)', checked: push, toggle: setPush, icon: Smartphone },
            { label: 'Cellular SMS Alerts & Assistant', desc: 'Configured (Works without mobile data when cellular signal is active)', checked: sms, toggle: setSms, icon: Smartphone },
          ].map((ch) => {
            const Icon = ch.icon;
            return (
              <label key={ch.label} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <div className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-teal-deep mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-navy-900">{ch.label}</div>
                    <div className="text-xs text-slate-500">{ch.desc}</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={ch.checked}
                  onChange={(e) => ch.toggle(e.target.checked)}
                  className="w-4 h-4"
                />
              </label>
            );
          })}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-teal-deep" />
            <span>Preferred Alert Language</span>
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'ta' | 'hi')}
            className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          >
            <option value="en">English</option>
            <option value="ta">Tamil (தமிழ்)</option>
            <option value="hi">Hindi (हिंदी)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
        </button>
      </div>
    </form>
  );
};
