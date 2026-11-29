import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  MapPin,
  ArrowRight,
  Search,
  User,
  Activity,
  Layers,
  Lock,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { AuthLoadingOverlay } from '../../components/AuthLoadingOverlay';
import { api } from '../../services/api';
import { LeafletMap } from '../../components/LeafletMap';
import { FamilyMember } from '../../types';

export const RegisterHouseholdPage: React.FC = () => {
  const navigate = useNavigate();
  const [headName, setHeadName] = useState('Meenakshi Sundaram');
  const [mobile, setMobile] = useState('+919840112233');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('octus2026');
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

  // Loading animation overlay state
  const [loadingActive, setLoadingActive] = useState(false);

  const [members, setMembers] = useState<FamilyMember[]>([
    {
      name: 'Meenakshi Sundaram',
      age: 48,
      gender: 'Female',
      relationship: 'Head',
      mobilityStatus: 'independent',
      medicalNeeds: '',
      requiresAssistance: false,
    },
    {
      name: 'Lakshmi Natarajan',
      age: 75,
      gender: 'Female',
      relationship: 'Mother',
      mobilityStatus: 'slow_mobility',
      medicalNeeds: 'Arthritis, BP medication',
      requiresAssistance: true,
    },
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
      {
        name: '',
        age: 30,
        gender: 'Male',
        relationship: 'Member',
        mobilityStatus: 'independent',
        medicalNeeds: '',
        requiresAssistance: false,
      },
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
      password: password || 'octus2026',
      address: { houseNumber, street, locality, city, district, state, pinCode },
      coordinates: coords,
      registeredMemberCount: members.length,
      currentOccupantCount,
      members,
    };
    sessionStorage.setItem('octus_onboarding_draft', JSON.stringify(draft));
    sessionStorage.setItem('kaval_onboarding_draft', JSON.stringify(draft));

    // Show minimal, noticeable telemetry loading sequence
    setLoadingActive(true);
  };

  const onLoadingComplete = () => {
    setLoadingActive(false);
    navigate('/register/document');
  };

  return (
    <div className="min-h-screen lg:h-screen lg:max-h-screen bg-[#030712] bg-telemetry-grid bg-radial-telemetry text-slate-100 flex flex-col justify-between p-3 sm:p-5 lg:p-6 lg:overflow-hidden relative selection:bg-[#0070FF] selection:text-white">
      {/* Loading Overlay */}
      <AuthLoadingOverlay
        isVisible={loadingActive}
        mode="signup"
        customTitle="Calibrating Doorstep Radar"
        onFinished={onLoadingComplete}
      />

      {/* Subtle ambient lighting */}
      <div className="pointer-events-none absolute top-1/4 left-1/3 w-[500px] h-[300px] bg-[#0070FF]/12 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 w-[400px] h-[280px] bg-[#00E5D4]/10 blur-[120px]" />

      {/* COMPACT TOP NAVIGATION BAR */}
      <header className="flex items-center justify-between gap-4 pb-2 border-b border-sky-400/15 shrink-0">
        <Link to="/" className="inline-flex items-center transition-transform hover:scale-105 duration-200">
          <BrandLogo subtitle="Doorstep Onboarding" size="sm" />
        </Link>

        {/* Minimal Stepper Bar */}
        <div className="hidden sm:flex items-center gap-2 font-mono text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0070FF]/20 border border-[#00E5D4]/50 text-[#00E5D4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-pulse" />
            <span className="font-bold">1. Details &amp; GPS</span>
          </div>
          <span className="text-slate-600">&rarr;</span>
          <span className="text-slate-500 px-2 py-1">2. Ration OCR</span>
          <span className="text-slate-600">&rarr;</span>
          <span className="text-slate-500 px-2 py-1">3. AI Review</span>
          <span className="text-slate-600">&rarr;</span>
          <span className="text-slate-500 px-2 py-1">4. Node Online</span>
        </div>

        <Link
          to="/login"
          className="text-xs font-mono text-slate-400 hover:text-white underline decoration-sky-400/40"
        >
          Sign In &rarr;
        </Link>
      </header>

      {/* MAIN 2-COLUMN LANDSCAPE BODY (NO OVERFLOW) */}
      <form onSubmit={handleContinue} className="flex-1 min-h-0 my-3 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* LEFT COLUMN: Head Details, Address & Interactive Geocoding Map */}
        <div className="lg:col-span-6 telemetry-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-sky-400/20 backdrop-blur-xl overflow-hidden">
          {/* Specular Top Rim */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4] to-transparent" />

          <div className="space-y-3 flex-1 min-h-0">
            <div className="flex items-center justify-between border-b border-sky-400/15 pb-2">
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#00E5D4]" />
                <span>A. Household Head &amp; Address</span>
              </span>
              <span className="text-[10px] font-mono text-sky-400">DOORSTEP RADAR</span>
            </div>

            {/* Head info inputs */}
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <div>
                <label className="block text-slate-300 mb-1 text-[11px]">Head Name *</label>
                <input
                  required
                  value={headName}
                  onChange={(e) => setHeadName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1 text-[11px]">Mobile Contact *</label>
                <input
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1 text-[11px]">Passcode *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans focus:outline-none"
                />
              </div>
            </div>

            {/* Address inputs */}
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <div>
                <label className="block text-slate-300 mb-1 text-[11px]">Door / Flat No *</label>
                <input
                  required
                  value={houseNumber}
                  onChange={(e) => setHouseNumber(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1 text-[11px]">Street Name *</label>
                <input
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1 text-[11px]">Locality / Ward *</label>
                <input
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans focus:outline-none"
                />
              </div>
            </div>

            {/* Geocode & Map Bar */}
            <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[11px]">
              <div className="text-slate-300 flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#00E5D4] shrink-0" />
                <span className="truncate">
                  GPS: <strong className="text-sky-300">{coords.lat}, {coords.lng}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleGeocode}
                disabled={geocoding}
                className="btn-telemetry shrink-0 px-2.5 py-1 rounded-lg bg-[#060E1C] border border-sky-400/25 hover:border-sky-400/50 text-white text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Search className="w-3 h-3 text-[#00E5D4]" />
                <span>{geocoding ? 'Locating...' : 'Geocode'}</span>
              </button>
            </div>

            {/* Compact Map Window */}
            <div className="rounded-xl overflow-hidden border border-sky-400/20 h-40 sm:h-44 shrink-0">
              <LeafletMap
                center={[coords.lat, coords.lng]}
                zoom={15}
                heightClass="h-full"
                markers={[{ id: 'home', lat: coords.lat, lng: coords.lng, title: 'Doorstep Node', color: 'teal' }]}
                onMapClick={(lat, lng) => setCoords({ lat, lng })}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Family Members & Vulnerability Matrix */}
        <div className="lg:col-span-6 telemetry-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-sky-400/20 backdrop-blur-xl overflow-hidden">
          {/* Specular Top Rim */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF] to-transparent" />

          {/* Header */}
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-2 shrink-0">
            <div>
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>B. Family Vulnerability Profile</span>
              </span>
              <p className="text-[10px] font-mono text-slate-400">
                Pre-identifies wheelchair &amp; elderly care for accessible shelters.
              </p>
            </div>
            <button
              type="button"
              onClick={addMember}
              className="btn-telemetry px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#0070FF] to-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(0,112,255,0.4)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Member</span>
            </button>
          </div>

          {/* Occupants Counter Pill */}
          <div className="grid grid-cols-2 gap-2 bg-[#060E1C]/80 p-2.5 rounded-xl border border-sky-400/15 font-mono text-xs shrink-0 my-2">
            <div className="flex items-center justify-between pr-2 border-r border-sky-400/10">
              <span className="text-slate-400 text-[11px]">Registered Members</span>
              <span className="text-base font-black text-white">{members.length}</span>
            </div>
            <div className="flex items-center justify-between pl-2">
              <span className="text-slate-400 text-[11px]">Current In-House</span>
              <input
                type="number"
                min={1}
                max={30}
                value={currentOccupantCount}
                onChange={(e) => setCurrentOccupantCount(Number(e.target.value))}
                className="w-14 px-2 py-0.5 rounded-lg border border-sky-400/20 text-xs font-sans text-center"
              />
            </div>
          </div>

          {/* Scrollable Members List (Constrained Height, Zero Page Overflow) */}
          <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
            {members.map((m, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl border border-sky-400/15 bg-[#060E1C]/90 grid grid-cols-12 gap-2 items-center font-mono text-xs"
              >
                <div className="col-span-4">
                  <label className="block text-[10px] text-slate-400 mb-0.5">Name</label>
                  <input
                    required
                    value={m.name}
                    onChange={(e) => updateMember(idx, { name: e.target.value })}
                    className="w-full px-2 py-1 rounded-lg border border-sky-400/20 text-xs font-sans"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] text-slate-400 mb-0.5">Age</label>
                  <input
                    type="number"
                    required
                    value={m.age}
                    onChange={(e) => updateMember(idx, { age: Number(e.target.value) })}
                    className="w-full px-1.5 py-1 rounded-lg border border-sky-400/20 text-xs font-sans"
                  />
                </div>

                <div className="col-span-5">
                  <label className="block text-[10px] text-slate-400 mb-0.5">Mobility / Needs</label>
                  <select
                    value={m.mobilityStatus}
                    onChange={(e) => {
                      const status = e.target.value as FamilyMember['mobilityStatus'];
                      updateMember(idx, {
                        mobilityStatus: status,
                        requiresAssistance: status !== 'independent',
                      });
                    }}
                    className="w-full px-1.5 py-1 rounded-lg border border-sky-400/20 text-xs font-sans"
                  >
                    <option value="independent">Independent</option>
                    <option value="slow_mobility">Slow / Elderly</option>
                    <option value="wheelchair">Wheelchair User</option>
                    <option value="bedridden">Bedridden</option>
                    <option value="infant_care">Infant / Child</option>
                  </select>
                </div>

                <div className="col-span-1 flex justify-end pt-3">
                  <button
                    type="button"
                    onClick={() => removeMember(idx)}
                    disabled={members.length <= 1}
                    className="p-1 rounded text-slate-400 hover:text-red-400 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-sky-400/15 flex items-center justify-between gap-3 shrink-0">
            <span className="text-[10px] font-mono text-slate-400">
              Step 1 of 4: Household Registration
            </span>

            <button
              type="submit"
              className="btn-telemetry px-5 py-2 rounded-xl bg-gradient-to-r from-[#0070FF] via-[#0EA5E9] to-[#00E5D4] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,112,255,0.45)] hover:shadow-[0_0_25px_rgba(0,229,212,0.6)] cursor-pointer"
            >
              <span>Continue to OCR</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>

      {/* FOOTER BAR (MINIMAL) */}
      <footer className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 shrink-0">
        <div className="flex items-center gap-3">
          <span>OCTUS GRID: WGS84</span>
          <span>&bull;</span>
          <span>TELEMETRY: ACTIVE</span>
        </div>
        <div>CIPHERCOP 2026 DISASTER RESILIENCE</div>
      </footer>
    </div>
  );
};
