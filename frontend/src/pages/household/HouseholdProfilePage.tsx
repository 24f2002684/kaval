import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, FileText, CheckCircle2, User, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LeafletMap } from '../../components/LeafletMap';
import { FamilyMember, Household } from '../../types';

export const HouseholdProfilePage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [headName, setHeadName] = useState('');
  const [mobile, setMobile] = useState('');
  const [street, setStreet] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [currentOccupantCount, setCurrentOccupantCount] = useState(1);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!household) return;
    setHeadName(household.headName);
    setMobile(household.mobile);
    setStreet(household.address.street);
    setLocality(household.address.locality);
    setCity(household.address.city);
    setDistrict(household.address.district || household.address.city);
    setStateName(household.address.state || 'Telangana');
    setPinCode(household.address.pinCode);
    setCurrentOccupantCount(household.currentOccupantCount);
    setMembers(household.members || []);
  }, [household]);

  if (!household) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await api.put<{ household: Household }>(`/households/${household._id}`, {
        headName,
        mobile,
        address: { ...household.address, street, locality, city, district, state: stateName, pinCode },
        currentOccupantCount,
        registeredMemberCount: members.length,
        members,
      });
      await refreshProfile();
      setSavedMsg(
        `Profile updated! Re-geocoded to (${res.household.coordinates.lat.toFixed(4)}, ${res.household.coordinates.lng.toFixed(4)}), elevation ${res.household.geographicalAssessment?.elevationMeters}m, live stage: ${res.household.currentRiskStage.toUpperCase()}.`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-page-switch">
      {savedMsg && (
        <div className="telemetry-card p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-medium flex items-center gap-2 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Household Info Card */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Household Information &amp; Address</h2>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 font-semibold">
            {household.registrationId}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
          <div>
            <label className="block text-slate-300 mb-1">Household Head Name</label>
            <input value={headName} onChange={(e) => setHeadName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Mobile Contact</label>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Current Occupants in House</label>
            <input
              type="number"
              min={0}
              value={currentOccupantCount}
              onChange={(e) => setCurrentOccupantCount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Door / Street Address</label>
            <input value={street} onChange={(e) => setStreet(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Locality</label>
            <input value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">City &amp; PIN Code</label>
            <div className="flex gap-2">
              <input value={city} onChange={(e) => setCity(e.target.value)} className="w-2/3 px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
              <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="w-1/3 px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
            </div>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">District</label>
            <input value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">State</label>
            <input value={stateName} onChange={(e) => setStateName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans" />
          </div>
        </div>

        <div className="pt-2">
          <LeafletMap
            center={[household.coordinates.lat, household.coordinates.lng]}
            zoom={14}
            heightClass="h-56"
            markers={[
              {
                id: 'household-pin',
                lat: household.coordinates.lat,
                lng: household.coordinates.lng,
                title: `${household.headName}'s House`,
                subtitle: `${household.address.locality}, ${household.address.city}`,
                color: 'teal',
              },
            ]}
          />
        </div>
      </div>

      {/* Family Members Card */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF]/80 to-transparent" />
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Family Members ({members.length})</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              setMembers([
                ...members,
                { name: '', age: 30, gender: 'Female', relationship: 'Member', mobilityStatus: 'independent', requiresAssistance: false },
              ])
            }
            className="btn-telemetry px-3 py-1.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,112,255,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="space-y-3">
          {members.map((m, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-sky-400/15 bg-[#060E1C] grid sm:grid-cols-12 gap-3 items-end font-mono text-xs">
              <div className="sm:col-span-3">
                <label className="block text-slate-300 mb-1">Name</label>
                <input
                  value={m.name}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))}
                  className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-slate-300 mb-1">Age</label>
                <input
                  type="number"
                  value={m.age}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, age: Number(e.target.value) } : item)))}
                  className="w-full px-2 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1">Gender</label>
                <select
                  value={m.gender}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, gender: e.target.value as FamilyMember['gender'] } : item)))}
                  className="w-full px-2 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                >
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1">Relation</label>
                <input
                  value={m.relationship}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, relationship: e.target.value } : item)))}
                  className="w-full px-2 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                />
              </div>
              <div className="sm:col-span-3 flex items-center gap-2 pb-2">
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 text-[11px]">
                  <input
                    type="checkbox"
                    checked={m.requiresAssistance}
                    onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, requiresAssistance: e.target.checked } : item)))}
                    className="w-4 h-4 rounded border-slate-700 text-[#0070FF]"
                  />
                  <span>Needs Assistance</span>
                </label>
              </div>
              <div className="sm:col-span-1 flex justify-end pb-1.5">
                <button
                  type="button"
                  onClick={() => setMembers(members.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-telemetry px-6 py-3 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_18px_rgba(0,112,255,0.4)] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
