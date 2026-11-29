import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Plus, Trash2, MapPin, ArrowRight, Search } from 'lucide-react';
import { api } from '../../services/api';
import { LeafletMap } from '../../components/LeafletMap';
import { FamilyMember } from '../../types';

export const RegisterHouseholdPage: React.FC = () => {
  const navigate = useNavigate();
  const [headName, setHeadName] = useState('Meenakshi Sundaram');
  const [mobile, setMobile] = useState('+919840112233');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('kaval2026');
  const [houseNumber, setHouseNumber] = useState('No. 14');
  const [street, setStreet] = useState('Gandhi Salai');
  const [locality, setLocality] = useState('Ram Nagar, Velachery');
  const [city, setCity] = useState('Chennai');
  const [district, setDistrict] = useState('Chennai');
  const [state, setState] = useState('Tamil Nadu');
  const [pinCode, setPinCode] = useState('600042');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 12.9781, lng: 80.2202 });
  const [currentOccupantCount, setCurrentOccupantCount] = useState(4);
  const [geocoding, setGeocoding] = useState(false);

  const [members, setMembers] = useState<FamilyMember[]>([
    { name: 'Meenakshi Sundaram', age: 48, gender: 'Female', relationship: 'Head', mobilityStatus: 'independent', medicalNeeds: '', requiresAssistance: false },
    { name: 'Lakshmi Natarajan', age: 75, gender: 'Female', relationship: 'Mother', mobilityStatus: 'slow_mobility', medicalNeeds: 'Arthritis, BP medication', requiresAssistance: true },
  ]);

  const handleGeocode = async () => {
    setGeocoding(true);
    try {
      const q = `${street}, ${locality}, ${city}, ${state}`;
      const res = await api.get<{ results: Array<{ lat: number; lng: number }> }>(
        `/monitoring/geocode?q=${encodeURIComponent(q)}`
      );
      if (res.results && res.results[0]) {
        setCoords({ lat: res.results[0].lat, lng: res.results[0].lng });
      }
    } catch {
      // Keep current coords
    } finally {
      setGeocoding(false);
    }
  };

  const addMember = () => {
    setMembers([
      ...members,
      { name: '', age: 30, gender: 'Male', relationship: 'Member', mobilityStatus: 'independent', medicalNeeds: '', requiresAssistance: false },
    ]);
  };

  const updateMember = (idx: number, patch: Partial<FamilyMember>) => {
    setMembers(members.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const removeMember = (idx: number) => {
    if (members.length <= 1) return;
    setMembers(members.filter((_, i) => i !== idx));
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const draft = {
      headName,
      mobile,
      email,
      password,
      address: { houseNumber, street, locality, city, district, state, pinCode },
      coordinates: coords,
      registeredMemberCount: members.length,
      currentOccupantCount,
      members,
    };
    sessionStorage.setItem('kaval_onboarding_draft', JSON.stringify(draft));
    navigate('/register/document');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-2 text-navy-900 font-bold text-lg">
            <Shield className="w-6 h-6 text-teal-deep" />
            <span>KAVAL Registration</span>
          </Link>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-navy-900 text-white">
            Step 1 of 4: Household &amp; Family Details
          </span>
        </div>

        <form onSubmit={handleContinue} className="space-y-6">
          {/* Household Head Info */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-navy-900">A. Household Head &amp; Contact</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={headName}
                  onChange={(e) => setHeadName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number *</label>
                <input
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="resident@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Account Password *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <h3 className="text-sm font-bold text-navy-900 pt-2">Residential Address &amp; Map Coordinates</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">House Number *</label>
                <input required value={houseNumber} onChange={(e) => setHouseNumber(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Street Name *</label>
                <input required value={street} onChange={(e) => setStreet(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Locality *</label>
                <input required value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">City *</label>
                <input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">District *</label>
                <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">State &amp; PIN *</label>
                <div className="flex gap-2">
                  <input required value={state} onChange={(e) => setState(e.target.value)} className="w-2/3 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                  <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="w-1/3 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-deep" />
                <span>
                  Coordinates: <strong>{coords.lat}, {coords.lng}</strong> (Click map to adjust pin)
                </span>
              </div>
              <button
                type="button"
                onClick={handleGeocode}
                disabled={geocoding}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-semibold flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{geocoding ? 'Locating...' : 'Geocode Address'}</span>
              </button>
            </div>

            <LeafletMap
              center={[coords.lat, coords.lng]}
              zoom={15}
              heightClass="h-60"
              markers={[{ id: 'home', lat: coords.lat, lng: coords.lng, title: 'Your House Location', color: 'teal' }]}
              onMapClick={(lat, lng) => setCoords({ lat, lng })}
            />
          </div>

          {/* Family Members */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-navy-900">B. Family Members &amp; Occupancy</h2>
                <p className="text-xs text-slate-500">
                  Add everyone in the household so shelter recommendations account for elderly or mobility needs.
                </p>
              </div>
              <button
                type="button"
                onClick={addMember}
                className="px-3.5 py-2 rounded-lg bg-teal-deep hover:bg-navy-900 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-medium text-slate-600">Total Registered Members</label>
                <div className="text-lg font-bold text-navy-900 mt-1">{members.length}</div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">People Currently Residing in House</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={currentOccupantCount}
                  onChange={(e) => setCurrentOccupantCount(Number(e.target.value))}
                  className="w-32 px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
            </div>

            <div className="space-y-3">
              {members.map((m, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 grid sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-xs text-slate-600 mb-1">Name *</label>
                    <input
                      required
                      value={m.name}
                      onChange={(e) => updateMember(idx, { name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs text-slate-600 mb-1">Age</label>
                    <input
                      type="number"
                      required
                      value={m.age}
                      onChange={(e) => updateMember(idx, { age: Number(e.target.value) })}
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-600 mb-1">Gender</label>
                    <select
                      value={m.gender}
                      onChange={(e) => updateMember(idx, { gender: e.target.value as FamilyMember['gender'] })}
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-600 mb-1">Relationship</label>
                    <input
                      required
                      value={m.relationship}
                      onChange={(e) => updateMember(idx, { relationship: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs text-slate-600 mb-1">Mobility</label>
                    <select
                      value={m.mobilityStatus}
                      onChange={(e) => {
                        const status = e.target.value as FamilyMember['mobilityStatus'];
                        updateMember(idx, { mobilityStatus: status, requiresAssistance: status !== 'independent' });
                      }}
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="independent">Independent</option>
                      <option value="slow_mobility">Slow Mobility / Elderly</option>
                      <option value="wheelchair">Wheelchair User</option>
                      <option value="bedridden">Bedridden</option>
                      <option value="infant_care">Infant / Child Care</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      disabled={members.length <= 1}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30"
                      aria-label="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm flex items-center gap-2"
            >
              <span>Continue to Document Upload &amp; OCR</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
