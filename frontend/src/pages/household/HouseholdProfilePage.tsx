import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, FileText, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { FamilyMember, Household } from '../../types';

export const HouseholdProfilePage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [headName, setHeadName] = useState('');
  const [mobile, setMobile] = useState('');
  const [street, setStreet] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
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
      await api.put<{ household: Household }>(`/households/${household._id}`, {
        headName,
        mobile,
        address: { ...household.address, street, locality, city, pinCode },
        currentOccupantCount,
        registeredMemberCount: members.length,
        members,
      });
      await refreshProfile();
      setSavedMsg('Household profile updated and geographical assessment refreshed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {savedMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-navy-900">Household Information &amp; Address</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Head Name</label>
            <input value={headName} onChange={(e) => setHeadName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Mobile Number</label>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Current Occupants in House</label>
            <input
              type="number"
              min={0}
              value={currentOccupantCount}
              onChange={(e) => setCurrentOccupantCount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Street</label>
            <input value={street} onChange={(e) => setStreet(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Locality</label>
            <input value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">City &amp; PIN</label>
            <div className="flex gap-2">
              <input value={city} onChange={(e) => setCity(e.target.value)} className="w-2/3 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="w-1/3 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
        </div>
      </div>

      {/* Family Members */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">Family Members ({members.length})</h2>
          <button
            type="button"
            onClick={() =>
              setMembers([
                ...members,
                { name: '', age: 30, gender: 'Female', relationship: 'Member', mobilityStatus: 'independent', requiresAssistance: false },
              ])
            }
            className="px-3 py-2 rounded-lg bg-teal-deep text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="space-y-3">
          {members.map((m, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 grid sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-slate-600 mb-1">Name</label>
                <input
                  value={m.name}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-[11px] text-slate-600 mb-1">Age</label>
                <input
                  type="number"
                  value={m.age}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, age: Number(e.target.value) } : item)))}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-600 mb-1">Relationship</label>
                <input
                  value={m.relationship}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, relationship: e.target.value } : item)))}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-slate-600 mb-1">Mobility Status</label>
                <select
                  value={m.mobilityStatus}
                  onChange={(e) => {
                    const status = e.target.value as FamilyMember['mobilityStatus'];
                    setMembers(members.map((item, i) => (i === idx ? { ...item, mobilityStatus: status, requiresAssistance: status !== 'independent' } : item)));
                  }}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="independent">Independent</option>
                  <option value="slow_mobility">Slow Mobility / Elderly</option>
                  <option value="wheelchair">Wheelchair</option>
                  <option value="bedridden">Bedridden</option>
                  <option value="infant_care">Infant Care</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-600 mb-1">Medical Needs</label>
                <input
                  value={m.medicalNeeds || ''}
                  onChange={(e) => setMembers(members.map((item, i) => (i === idx ? { ...item, medicalNeeds: e.target.value } : item)))}
                  placeholder="Optional"
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => members.length > 1 && setMembers(members.filter((_, i) => i !== idx))}
                  className="p-2 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Uploaded Document Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
            <FileText className="w-5 h-5 text-navy-900" />
          </div>
          <div>
            <div className="text-sm font-bold text-navy-900">
              {household.documentInfo?.documentType || 'Ration Card'} — {household.documentInfo?.cardNumber || 'Verified'}
            </div>
            <div className="text-xs text-slate-500">
              File: {household.documentInfo?.fileName || 'On file'}
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </form>
  );
};
