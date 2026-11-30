import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, CheckCircle2, Users, Home, Building2, ShieldAlert, PhoneCall, Lock, KeyRound, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LeafletMap } from '../../components/LeafletMap';
import { EmergencyContact, FamilyMember, Household } from '../../types';

export const HouseholdProfilePage: React.FC = () => {
  const { user, household, refreshProfile } = useAuth();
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

  // House & Structural Features
  const [buildingAge, setBuildingAge] = useState('5-15 years');
  const [totalFloors, setTotalFloors] = useState(2);
  const [floorLevel, setFloorLevel] = useState('Ground Floor');
  const [structureType, setStructureType] = useState('Reinforced Concrete (RCC)');
  const [roofType, setRoofType] = useState('Concrete Slab');
  const [plinthLevel, setPlinthLevel] = useState('Level with street');
  const [otherFamiliesLiving, setOtherFamiliesLiving] = useState(false);
  const [otherFamiliesCount, setOtherFamiliesCount] = useState(0);
  const [totalBuildingOccupants, setTotalBuildingOccupants] = useState(1);
  const [hasBasement, setHasBasement] = useState(false);
  const [hasBackupPowerAndWater, setHasBackupPowerAndWater] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Password Reset State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  useEffect(() => {
    if (!household) return;
    setHeadName(household.headName);
    setMobile(household.mobile);
    setStreet(household.address.street);
    setLocality(household.address.locality);
    setCity(household.address.city);
    setDistrict(household.address.district || household.address.city);
    setStateName(household.address.state || 'Tamil Nadu');
    setPinCode(household.address.pinCode);
    setCurrentOccupantCount(household.currentOccupantCount);
    setMembers(household.members || []);

    const hd = household.houseDetails;
    setBuildingAge(hd?.buildingAge || '5-15 years');
    setTotalFloors(hd?.totalFloors ?? 2);
    setFloorLevel(hd?.floorLevel || household.geographicalAssessment?.floorLevel || 'Ground Floor');
    setStructureType(hd?.structureType || household.geographicalAssessment?.buildingType || 'Reinforced Concrete (RCC)');
    setRoofType(hd?.roofType || 'Concrete Slab');
    setPlinthLevel(hd?.plinthLevel || 'Level with street');
    setOtherFamiliesLiving(Boolean(hd?.otherFamiliesLiving));
    setOtherFamiliesCount(hd?.otherFamiliesCount ?? 0);
    setTotalBuildingOccupants(hd?.totalBuildingOccupants ?? household.currentOccupantCount);
    setHasBasement(Boolean(hd?.hasBasement));
    setHasBackupPowerAndWater(Boolean(hd?.hasBackupPowerAndWater));
    setEmergencyContacts(household.emergencyContacts || []);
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
        houseDetails: {
          buildingAge,
          totalFloors,
          floorLevel,
          structureType,
          roofType,
          otherFamiliesLiving,
          otherFamiliesCount: otherFamiliesLiving ? otherFamiliesCount : 0,
          totalBuildingOccupants: otherFamiliesLiving ? totalBuildingOccupants : currentOccupantCount,
          plinthLevel,
          hasBasement,
          hasBackupPowerAndWater,
        },
        emergencyContacts: emergencyContacts.filter((c) => c.name.trim() && c.phone.trim()),
      });
      await refreshProfile();
      setSavedMsg(
        `Profile updated! Re-geocoded to (${res.household.coordinates.lat.toFixed(4)}, ${res.household.coordinates.lng.toFixed(4)}), elevation ${res.household.geographicalAssessment?.elevationMeters}m, live stage: ${res.household.currentRiskStage.toUpperCase()}.`
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdErr('');

    if (newPassword.length < 6) {
      setPwdErr('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdErr('New password and confirmation do not match.');
      return;
    }

    setChangingPwd(true);
    try {
      const res = await api.post<{ message: string }>('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setPwdMsg(res.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: unknown) {
      setPwdErr(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="space-y-6 animate-page-switch">
    <form onSubmit={handleSave} className="space-y-6">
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
            <label className="block text-slate-300 mb-1 flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Account Email (Locked)</span>
            </label>
            <input
              type="email"
              value={user?.email || household.email || 'Not set'}
              readOnly
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/15 bg-[#040914] text-slate-400 text-sm font-sans cursor-not-allowed opacity-80"
            />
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

      {/* House & Structural Features Card */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-[#00E5D4]" />
            <h2 className="text-lg font-bold text-white tracking-tight">House &amp; Structural Features</h2>
          </div>
          <span className="font-mono text-[10px] uppercase px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 font-semibold">
            Used in Risk Prediction
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
          <div>
            <label className="block text-slate-300 mb-1">Building Age</label>
            <select value={buildingAge} onChange={(e) => setBuildingAge(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans">
              <option value="< 5 years">Less than 5 years</option>
              <option value="5-15 years">5 – 15 years</option>
              <option value="15-30 years">15 – 30 years</option>
              <option value="30+ years">30+ years</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Total Floors</label>
            <select value={totalFloors} onChange={(e) => setTotalFloors(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans">
              <option value={1}>1 Floor (Single Storey)</option>
              <option value={2}>2 Floors (G + 1)</option>
              <option value={3}>3 Floors (G + 2)</option>
              <option value={4}>4+ Floors (Multi-Storey)</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Floor Lived On</label>
            <select value={floorLevel} onChange={(e) => setFloorLevel(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans">
              <option value="Basement / Semi-Basement">Basement / Semi-Basement</option>
              <option value="Ground Floor">Ground Floor</option>
              <option value="1st Floor">1st Floor</option>
              <option value="2nd Floor">2nd Floor</option>
              <option value="3rd Floor+">3rd Floor or Higher</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Building Structure</label>
            <select value={structureType} onChange={(e) => setStructureType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans">
              <option value="Reinforced Concrete (RCC)">Reinforced Concrete (RCC)</option>
              <option value="Brick & Mortar">Brick &amp; Mortar</option>
              <option value="Load-Bearing Masonry">Load-Bearing Masonry</option>
              <option value="Timber / Metal Sheet / Semi-Permanent">Timber / Metal Sheet / Semi-Permanent</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Roof Type</label>
            <select value={roofType} onChange={(e) => setRoofType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans">
              <option value="Concrete Slab">Concrete Slab</option>
              <option value="Tiled / Sloped Roof">Tiled / Sloped Roof</option>
              <option value="Metal / Asbestos Sheet">Metal / Asbestos Sheet</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Plinth vs. Street Level</label>
            <select value={plinthLevel} onChange={(e) => setPlinthLevel(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans">
              <option value="Below street level">Below street level</option>
              <option value="Level with street">Level with street</option>
              <option value="Raised plinth (0.5m+)">Raised plinth (0.5m+)</option>
            </select>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono font-bold text-white">Other families living in this building?</span>
            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setOtherFamiliesLiving(false)}
                className={`px-3 py-1.5 rounded-xl border cursor-pointer ${!otherFamiliesLiving ? 'bg-[#0070FF] border-sky-400 text-white font-bold' : 'bg-[#091526] border-sky-400/20 text-slate-300'}`}
              >
                No (Single Family)
              </button>
              <button
                type="button"
                onClick={() => setOtherFamiliesLiving(true)}
                className={`px-3 py-1.5 rounded-xl border cursor-pointer ${otherFamiliesLiving ? 'bg-[#0070FF] border-sky-400 text-white font-bold' : 'bg-[#091526] border-sky-400/20 text-slate-300'}`}
              >
                Yes (Shared)
              </button>
            </div>
          </div>
          {otherFamiliesLiving && (
            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-sky-400/15 font-mono text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Other Families Count</label>
                <input type="number" min={1} max={50} value={otherFamiliesCount} onChange={(e) => setOtherFamiliesCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Total Building Residents</label>
                <input type="number" min={2} max={250} value={totalBuildingOccupants} onChange={(e) => setTotalBuildingOccupants(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans" />
              </div>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <label className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between gap-3 cursor-pointer">
            <span className="flex items-center gap-2 font-bold text-white"><Building2 className="w-4 h-4 text-amber-400" /> Basement / Underground Parking</span>
            <input type="checkbox" checked={hasBasement} onChange={(e) => setHasBasement(e.target.checked)} className="w-4 h-4 accent-[#0070FF]" />
          </label>
          <label className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between gap-3 cursor-pointer">
            <span className="flex items-center gap-2 font-bold text-white"><ShieldAlert className="w-4 h-4 text-[#00E5D4]" /> Backup Power &amp; Water Storage</span>
            <input type="checkbox" checked={hasBackupPowerAndWater} onChange={(e) => setHasBackupPowerAndWater(e.target.checked)} className="w-4 h-4 accent-[#0070FF]" />
          </label>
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

      {/* Optional Emergency Contacts Card */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                Emergency Contacts (Optional)
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Trusted relatives or neighbors automatically notified with your location &amp; status when you confirm an SOS.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEmergencyContacts([
                ...emergencyContacts,
                { name: '', relationship: 'Relative', phone: '', email: '' },
              ])
            }
            className="btn-telemetry px-3 py-1.5 rounded-xl bg-[#091526] border border-sky-400/30 hover:border-sky-400/60 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#00E5D4]" />
            <span>Add Contact</span>
          </button>
        </div>

        {emergencyContacts.length === 0 ? (
          <p className="text-xs font-mono text-slate-400">
            No emergency contacts added yet. This is completely optional.
          </p>
        ) : (
          <div className="space-y-3">
            {emergencyContacts.map((c, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-sky-400/15 bg-[#060E1C] grid sm:grid-cols-12 gap-3 items-end font-mono text-xs">
                <div className="sm:col-span-3">
                  <label className="block text-slate-300 mb-1">Contact Name *</label>
                  <input
                    value={c.name}
                    onChange={(e) =>
                      setEmergencyContacts(emergencyContacts.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))
                    }
                    placeholder="e.g. Karthik"
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-slate-300 mb-1">Relationship</label>
                  <input
                    value={c.relationship}
                    onChange={(e) =>
                      setEmergencyContacts(emergencyContacts.map((item, i) => (i === idx ? { ...item, relationship: e.target.value } : item)))
                    }
                    placeholder="Neighbor / Son"
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-slate-300 mb-1">Phone Number *</label>
                  <input
                    value={c.phone}
                    onChange={(e) =>
                      setEmergencyContacts(emergencyContacts.map((item, i) => (i === idx ? { ...item, phone: e.target.value } : item)))
                    }
                    placeholder="+91 98401 12233"
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={c.email || ''}
                    onChange={(e) =>
                      setEmergencyContacts(emergencyContacts.map((item, i) => (i === idx ? { ...item, email: e.target.value } : item)))
                    }
                    placeholder="optional"
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end pb-1.5">
                  <button
                    type="button"
                    onClick={() => setEmergencyContacts(emergencyContacts.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={saving}
            className="btn-telemetry px-6 py-3 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_18px_rgba(0,112,255,0.4)] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Profile Changes'}</span>
          </button>
        </div>
      </div>
    </form>

    {/* Security & Password Reset Card */}
    <form onSubmit={handlePasswordReset} className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF]/80 to-transparent" />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#38BDF8]" />
            <h2 className="text-lg font-bold text-white tracking-tight">Account Security &amp; Password Reset</h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Verify your current password before setting a new account password.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowPasswords((v) => !v)}
          className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
        >
          {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showPasswords ? 'Hide' : 'Show'} Passwords</span>
        </button>
      </div>

      {pwdErr && (
        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/35 text-xs font-mono text-red-300 animate-shake">
          {pwdErr}
        </div>
      )}
      {pwdMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{pwdMsg}</span>
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4 font-mono text-xs">
        <div>
          <label className="block text-slate-300 mb-1">Current (Old) Password *</label>
          <input
            type={showPasswords ? 'text' : 'password'}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
          />
        </div>
        <div>
          <label className="block text-slate-300 mb-1">New Password *</label>
          <input
            type={showPasswords ? 'text' : 'password'}
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min. 6 characters"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
          />
        </div>
        <div>
          <label className="block text-slate-300 mb-1">Confirm New Password *</label>
          <input
            type={showPasswords ? 'text' : 'password'}
            required
            minLength={6}
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            placeholder="Re-enter new password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
          />
        </div>
      </div>

      <div className="pt-1">
        <button
          type="submit"
          disabled={changingPwd}
          className="btn-telemetry px-6 py-2.5 rounded-xl bg-[#091526] hover:bg-[#0e223d] border border-sky-400/30 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <KeyRound className="w-4 h-4 text-[#00E5D4]" />
          <span>{changingPwd ? 'Updating Password...' : 'Reset Password'}</span>
        </button>
      </div>
    </form>
    </div>
  );
};
