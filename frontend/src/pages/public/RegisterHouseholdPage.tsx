import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  FileText,
  Layers,
  MapPin,
  Plus,
  Search,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { AuthLoadingOverlay } from '../../components/AuthLoadingOverlay';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap } from '../../components/LeafletMap';
import { FamilyMember } from '../../types';

function readSignupDefaults() {
  try {
    const raw = sessionStorage.getItem('octus_signup_user');
    return raw ? (JSON.parse(raw) as { name?: string; email?: string }) : {};
  } catch {
    return {};
  }
}

export const RegisterHouseholdPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const signupDefaults = readSignupDefaults();

  // Onboarding Mode: choose between Ration Card Upload OR Manual Entry
  const [onboardingMode, setOnboardingMode] = useState<'choose' | 'manual'>('choose');

  // Personal & Contact Details (pre-filled from Step 1 Signup)
  const [headName, setHeadName] = useState(user?.name || signupDefaults.name || '');
  const [email, setEmail] = useState(user?.email || signupDefaults.email || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [headDob, setHeadDob] = useState('');
  const [headGender, setHeadGender] = useState<'Male' | 'Female' | 'Other'>('Female');

  // Address & GPS Coordinates
  const [houseNumber, setHouseNumber] = useState('');
  const [street, setStreet] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 13.0827, lng: 80.2707 });
  const [currentOccupantCount, setCurrentOccupantCount] = useState(1);
  const [geocoding, setGeocoding] = useState(false);

  // Family Members
  const [members, setMembers] = useState<FamilyMember[]>([
    {
      name: user?.name || signupDefaults.name || '',
      age: 35,
      gender: 'Female',
      relationship: 'Head',
      mobilityStatus: 'independent',
      medicalNeeds: '',
      requiresAssistance: false,
    },
  ]);

  const [error, setError] = useState('');
  const [loadingActive, setLoadingActive] = useState(false);
  const [nextRoute, setNextRoute] = useState('/register/house-details');

  // Auto-geocode whenever locality and city are entered
  useEffect(() => {
    if (onboardingMode !== 'manual') return;
    if (!locality.trim() || !city.trim()) return;

    const timer = window.setTimeout(async () => {
      try {
        const q = [street, locality, city, state, pinCode].filter(Boolean).join(', ');
        const res = await api.get<{ ok?: boolean; results: Array<{ lat: number; lng: number }> }>(
          `/monitoring/geocode?q=${encodeURIComponent(q)}`
        );
        if (res.results && res.results[0]) {
          setCoords({ lat: res.results[0].lat, lng: res.results[0].lng });
        }
      } catch {
        // Keep current coordinates
      }
    }, 750);

    return () => window.clearTimeout(timer);
  }, [onboardingMode, street, locality, city, state, pinCode]);

  const computeAgeFromDob = (dobStr: string): number => {
    if (!dobStr) return 35;
    const dob = new Date(dobStr);
    if (Number.isNaN(dob.getTime())) return 35;
    const diff = Date.now() - dob.getTime();
    const age = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
    return Math.max(0, Math.min(120, age));
  };

  const handleDobChange = (dobStr: string) => {
    setHeadDob(dobStr);
    const computedAge = computeAgeFromDob(dobStr);
    setMembers((prev) =>
      prev.map((m, idx) =>
        idx === 0
          ? {
              ...m,
              name: headName || m.name,
              age: computedAge,
              gender: headGender,
            }
          : m
      )
    );
  };

  const handleGeocode = async () => {
    setGeocoding(true);
    setError('');
    try {
      const q = [street, locality, city, state, pinCode].filter(Boolean).join(', ');
      if (!q) {
        setError('Enter a street, locality, or city before pinning on the map.');
        return;
      }
      const res = await api.get<{ results: Array<{ lat: number; lng: number }> }>(
        `/monitoring/geocode?q=${encodeURIComponent(q)}`
      );
      if (res.results && res.results[0]) {
        setCoords({ lat: res.results[0].lat, lng: res.results[0].lng });
      }
    } catch {
      // Keep current coordinates
    } finally {
      setGeocoding(false);
    }
  };

  const addMember = () => {
    const nextList = [
      ...members,
      {
        name: '',
        age: 30,
        gender: 'Male' as const,
        relationship: 'Member',
        mobilityStatus: 'independent' as const,
        medicalNeeds: '',
        requiresAssistance: false,
      },
    ];
    setMembers(nextList);
    setCurrentOccupantCount(nextList.length);
  };

  const updateMember = (idx: number, patch: Partial<FamilyMember>) => {
    setMembers(members.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const removeMember = (idx: number) => {
    if (members.length <= 1) return;
    const nextList = members.filter((_, i) => i !== idx);
    setMembers(nextList);
    setCurrentOccupantCount(nextList.length);
  };

  const buildDraftPayload = () => {
    const cleanedMembers = members.map((m, idx) => ({
      ...m,
      name: m.name.trim() || (idx === 0 ? headName.trim() : `Member ${idx + 1}`),
    }));

    return {
      headName: headName.trim(),
      headDob,
      mobile: mobile.trim(),
      email: email.trim(),
      address: {
        houseNumber: houseNumber.trim(),
        street: street.trim(),
        locality: locality.trim(),
        city: city.trim(),
        district: (district || city).trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
      },
      coordinates: coords,
      registeredMemberCount: cleanedMembers.length,
      currentOccupantCount,
      members: cleanedMembers,
    };
  };

  const goToRationUpload = () => {
    const draft = buildDraftPayload();
    sessionStorage.setItem('octus_onboarding_draft', JSON.stringify(draft));
    sessionStorage.setItem('kaval_onboarding_draft', JSON.stringify(draft));
    navigate('/register/document');
  };

  const handleManualContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!headName.trim() || !mobile.trim() || !locality.trim() || !city.trim()) {
      setError('Full Name, Mobile Number, Locality, and City are required.');
      return;
    }

    const draft = {
      ...buildDraftPayload(),
      documentInfo: {
        documentType: 'Manual Entry',
        cardNumber: '',
        fileName: 'manual-onboarding',
        fileType: 'manual',
      },
    };
    sessionStorage.setItem('octus_onboarding_draft', JSON.stringify(draft));
    sessionStorage.setItem('kaval_onboarding_draft', JSON.stringify(draft));

    setNextRoute('/register/house-details');
    setLoadingActive(true);
  };

  const onLoadingComplete = () => {
    setLoadingActive(false);
    navigate(nextRoute);
  };

  return (
    <div className="min-h-screen bg-[#030712] bg-telemetry-grid bg-radial-telemetry text-slate-100 flex flex-col justify-between p-3 sm:p-5 lg:p-6 relative selection:bg-[#0070FF] selection:text-white">
      <AuthLoadingOverlay
        isVisible={loadingActive}
        mode="signup"
        customTitle="Saving Personal & Family Profile"
        onFinished={onLoadingComplete}
      />

      <div className="pointer-events-none absolute top-1/4 left-1/3 w-[500px] h-[300px] bg-[#0070FF]/12 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 w-[400px] h-[280px] bg-[#00E5D4]/10 blur-[120px]" />

      {/* Header & Stepper */}
      <header className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-sky-400/15 shrink-0">
        <Link to="/" className="inline-flex items-center transition-transform hover:scale-105 duration-200">
          <BrandLogo subtitle="Household Onboarding" size="sm" />
        </Link>

        <div className="hidden md:flex items-center gap-2 font-mono text-xs">
          <span className="text-emerald-300 px-2 py-1">1. Account Created</span>
          <span className="text-slate-600">&rarr;</span>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0070FF]/20 border border-[#00E5D4]/50 text-[#00E5D4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-pulse" />
            <span className="font-bold">2. Personal &amp; Family</span>
          </div>
          <span className="text-slate-600">&rarr;</span>
          <span className="text-slate-400 px-2 py-1">3. House Structure</span>
          <span className="text-slate-600">&rarr;</span>
          <span className="text-slate-400 px-2 py-1">4. Complete</span>
        </div>

        <Link to="/login" className="text-xs font-mono text-slate-300 hover:text-white underline decoration-sky-400/40">
          Sign In &rarr;
        </Link>
      </header>

      <main className="max-w-7xl w-full mx-auto flex-1 my-6 flex flex-col justify-center">
        {/* Step 2 Mode Selector: Ration Card Extraction vs Manual Entry */}
        {onboardingMode === 'choose' ? (
          <div className="max-w-4xl mx-auto w-full space-y-6 animate-page-switch">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#0070FF]/15 border border-sky-400/30 text-[11px] font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
                Welcome{headName ? `, ${headName}` : ''} — Step 2 of 4
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                How would you like to add your family details?
              </h1>
              <p className="text-sm text-slate-300 max-w-xl mx-auto">
                Upload your Ration Card or family document to extract your own details and family members automatically, or enter everything manually.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {/* Option A: Upload Ration Card / Family Document */}
              <div className="telemetry-card rounded-2xl p-6 sm:p-7 border border-sky-400/30 flex flex-col justify-between space-y-6">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4] to-transparent" />
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-black text-white">Upload Ration / Family Card</h2>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#00E5D4]/15 text-[#00E5D4] border border-[#00E5D4]/30">
                      FASTER
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Automatically extracts your name, age/DOB, address, and all family members from your Ration Card or Smart Card. You can review and edit every field before saving.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={goToRationUpload}
                  className="btn-telemetry w-full py-3 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,112,255,0.45)] cursor-pointer"
                >
                  <span>Upload Ration / Family Card</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Option B: Enter Details Manually */}
              <div className="telemetry-card rounded-2xl p-6 sm:p-7 border border-sky-400/20 flex flex-col justify-between space-y-6">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-white">Enter Details Manually</h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Prefer not to upload a document? Enter your date of birth, mobile number, address, GPS location, and family members directly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOnboardingMode('manual')}
                  className="btn-telemetry w-full py-3 rounded-xl bg-[#091526] hover:bg-[#0e223d] border border-sky-400/30 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Fill Details Manually</span>
                  <ArrowRight className="w-4 h-4 text-[#38BDF8]" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Manual Entry Form */
          <form onSubmit={handleManualContinue} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-page-switch">
            {/* LEFT COLUMN: Registrant Info, DOB, Address & Map */}
            <div className="lg:col-span-6 telemetry-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between border border-sky-400/20 space-y-4">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4] to-transparent" />

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-[#00E5D4]" />
                    <span>A. About You &amp; Address</span>
                  </span>
                  <button
                    type="button"
                    onClick={goToRationUpload}
                    className="text-[11px] font-mono text-[#00E5D4] hover:underline cursor-pointer"
                  >
                    Switch to Ration Card OCR &rarr;
                  </button>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/35 text-xs font-mono text-red-300 animate-shake">
                    {error}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3 font-mono text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">Full Name *</label>
                    <input
                      required
                      value={headName}
                      onChange={(e) => setHeadName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">Mobile Number *</label>
                    <input
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98401 12233"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#00E5D4]" />
                      <span>Date of Birth *</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={headDob}
                      onChange={(e) => handleDobChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">Gender</label>
                    <select
                      value={headGender}
                      onChange={(e) => setHeadGender(e.target.value as 'Male' | 'Female' | 'Other')}
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Address */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs pt-1">
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">Door / Flat No</label>
                    <input
                      value={houseNumber}
                      onChange={(e) => setHouseNumber(e.target.value)}
                      placeholder="No. 14"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 mb-1 text-[11px]">Street Name</label>
                    <input
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Gandhi Salai"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">Locality / Ward *</label>
                    <input
                      required
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Velachery"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">City *</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Chennai"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">PIN Code</label>
                    <input
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="600042"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 text-[11px]">District</label>
                    <input
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Chennai"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 mb-1 text-[11px]">State</label>
                    <input
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Tamil Nadu"
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-xs font-sans focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[11px]">
                  <div className="text-slate-300 flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#00E5D4] shrink-0" />
                    <span className="truncate">
                      GPS: <strong className="text-sky-300">{coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGeocode}
                    disabled={geocoding}
                    className="btn-telemetry shrink-0 px-3 py-1.5 rounded-xl bg-[#060E1C] border border-sky-400/25 hover:border-sky-400/50 text-white text-[11px] font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5 text-[#00E5D4]" />
                    <span>{geocoding ? 'Locating...' : 'Pin from Address'}</span>
                  </button>
                </div>

                <div className="rounded-xl overflow-hidden border border-sky-400/20 h-36">
                  <LeafletMap
                    center={[coords.lat, coords.lng]}
                    zoom={14}
                    heightClass="h-full"
                    markers={[{ id: 'home', lat: coords.lat, lng: coords.lng, title: 'Doorstep Node', color: 'teal' }]}
                    onMapClick={(lat, lng) => setCoords({ lat, lng })}
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Family Members */}
            <div className="lg:col-span-6 telemetry-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between border border-sky-400/20 space-y-4">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF] to-transparent" />

              <div className="space-y-4 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between border-b border-sky-400/15 pb-2.5">
                  <div>
                    <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#0EA5E9]" />
                      <span>B. Family Members &amp; Mobility</span>
                    </span>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      Include everyone living with you so rescue teams can plan ahead.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addMember}
                    className="btn-telemetry px-3 py-1.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Member</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-[#060E1C]/80 p-3 rounded-xl border border-sky-400/15 font-mono text-xs">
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
                      className="w-16 px-2 py-1 rounded-lg border border-sky-400/20 text-xs font-sans text-center"
                    />
                  </div>
                </div>

                <div className="flex-1 min-h-[200px] max-h-[340px] overflow-y-auto space-y-2.5 pr-1">
                  {members.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-sky-400/15 bg-[#060E1C]/90 grid grid-cols-12 gap-2 items-center font-mono text-xs"
                    >
                      <div className="col-span-5 sm:col-span-4">
                        <label className="block text-[10px] text-slate-400 mb-0.5">Name</label>
                        <input
                          required
                          value={m.name}
                          onChange={(e) => updateMember(idx, { name: e.target.value })}
                          placeholder={idx === 0 ? headName || 'Your name' : 'Member name'}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] text-slate-400 mb-0.5">Age</label>
                        <input
                          type="number"
                          required
                          min={0}
                          max={120}
                          value={m.age}
                          onChange={(e) => updateMember(idx, { age: Number(e.target.value) })}
                          className="w-full px-2 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans"
                        />
                      </div>

                      <div className="col-span-4 sm:col-span-5">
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
                          className="w-full px-2 py-1.5 rounded-lg border border-sky-400/20 text-xs font-sans"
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
              </div>

              <div className="pt-3 border-t border-sky-400/15 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingMode('choose')}
                  className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
                >
                  &larr; Back to options
                </button>

                <button
                  type="submit"
                  className="btn-telemetry px-6 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_18px_rgba(0,112,255,0.45)] cursor-pointer"
                >
                  <span>Next: House Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      <footer className="max-w-7xl w-full mx-auto flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 shrink-0">
        <div>OCTUS HOUSEHOLD ONBOARDING</div>
        <div>STEP 2 OF 4: PERSONAL &amp; FAMILY</div>
      </footer>
    </div>
  );
};
