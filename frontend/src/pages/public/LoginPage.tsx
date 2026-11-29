import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, User, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLoadingOverlay } from '../../components/AuthLoadingOverlay';
import { api } from '../../services/api';
import logoImg from '../../assets/logo.png';

interface LoginPageProps {
  defaultTab?: 'login' | 'signup';
}

export const LoginPage: React.FC<LoginPageProps> = ({ defaultTab = 'login' }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = (searchParams.get('mode') as 'login' | 'signup') || defaultTab;

  const { login, demoLogin, setSession } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);

  // Form fields
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('resident@octus.demo');
  const [password, setPassword] = useState('octus2026');
  const [showPassword, setShowPassword] = useState(false);

  // UI States
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Loading Overlay
  const [loadingActive, setLoadingActive] = useState(false);
  const [loadingRole, setLoadingRole] = useState<'household' | 'authority'>('household');
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      setLoadingRole('household');
      setLoadingActive(true);

      if (mode === 'login') {
        const user = await login(identifier, password);
        const target = user.role === 'authority' ? '/authority' : '/household';
        setPendingRedirect(target);
      } else {
        // Quick Sign up
        const payload = {
          headName: name || 'Resident',
          mobile: identifier.includes('@') ? '+919840112233' : identifier,
          email: identifier.includes('@') ? identifier : `${identifier.replace(/\D/g, '')}@octus.demo`,
          password: password || 'octus2026',
          address: {
            houseNumber: '14',
            street: 'Gandhi Salai',
            locality: 'Velachery',
            city: 'Chennai',
            district: 'Chennai',
            state: 'Tamil Nadu',
            pinCode: '600042',
          },
          coordinates: { lat: 12.9781, lng: 80.2202 },
          registeredMemberCount: 1,
          currentOccupantCount: 1,
          members: [
            {
              name: name || 'Resident',
              age: 35,
              gender: 'Other',
              relationship: 'Head',
              mobilityStatus: 'independent',
              medicalNeeds: '',
              requiresAssistance: false,
            },
          ],
        };

        const res = await api.post<{ token: string; user: any; household: any }>(
          '/households/register-profile',
          payload
        );

        setSession(res.token, res.user, res.household);
        setPendingRedirect('/household');
      }
    } catch (err: unknown) {
      setLoadingActive(false);
      setBusy(false);
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const handleDemo = async (role: 'household' | 'authority') => {
    setError('');
    setBusy(true);
    setLoadingRole(role);
    setLoadingActive(true);

    try {
      const user = await demoLogin(role);
      const target = user.role === 'authority' ? '/authority' : '/household';
      setPendingRedirect(target);
    } catch (err: unknown) {
      setLoadingActive(false);
      setBusy(false);
      setError(err instanceof Error ? err.message : 'Demo sign in failed.');
    }
  };

  const onLoadingComplete = () => {
    setLoadingActive(false);
    setBusy(false);
    if (pendingRedirect) {
      navigate(pendingRedirect);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#060D1A] flex items-center justify-center p-3 sm:p-5 lg:p-7 select-none">
      {/* Loading Overlay */}
      <AuthLoadingOverlay
        isVisible={loadingActive}
        mode={mode}
        targetRole={loadingRole}
        onFinished={onLoadingComplete}
      />

      {/* Main Container Card (Framed split layout with entrance animation) */}
      <div className="w-full max-w-6xl h-full max-h-[720px] rounded-3xl bg-[#081326] border border-sky-400/20 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative">
        
        {/* LEFT PANEL: Rich Blue Branded Showcase with Large Side Logo & Entrance Animation */}
        <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-[#004899] via-[#0060C4] to-[#0084FF] p-8 lg:p-10 flex-col justify-between relative overflow-hidden text-white animate-auth-left">
          {/* Subtle Ambient Mesh & Rings */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-0 w-80 h-80 rounded-full bg-[#00E5D4]/20 blur-3xl" />

          {/* Top Row: Back to Home Button & Large Side Logo */}
          <div className="relative z-10 space-y-5">
            {/* Back to Home Button */}
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-mono font-medium tracking-wide transition-all duration-200 hover:-translate-x-1 group cursor-pointer shadow-sm w-fit"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Home</span>
            </Link>

            {/* Enriched & Enlarged Side Logo */}
            <div className="flex items-center gap-4 group pt-1">
              <div className="relative shrink-0">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-white/35 to-[#00E5D4]/45 blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
                <div className="w-16 h-16 sm:w-20 sm:h-20 relative rounded-2xl bg-white/15 backdrop-blur-md border border-white/35 flex items-center justify-center p-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.3)] group-hover:scale-105 transition-transform duration-300">
                  <img src={logoImg} alt="OCTUS" className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]" />
                </div>
              </div>
              <div className="leading-tight">
                <div className="text-3xl sm:text-4xl font-black tracking-[0.08em] text-white flex items-center gap-2">
                  <span>OCTUS</span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md bg-white/20 border border-white/30 text-sky-100 font-bold tracking-widest">
                    v2.4
                  </span>
                </div>
                <div className="text-[11px] font-mono tracking-widest text-sky-200 uppercase mt-1 font-semibold">
                  Disaster Intelligence
                </div>
              </div>
            </div>

            <div className="pt-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Doorstep Flood Defense &amp; Evacuation Intel
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/85 mt-2 max-w-md leading-relaxed font-sans">
                Predictive hydrometric radar and tailored safety guidance delivered to every home before water rises.
              </p>
            </div>
          </div>

          {/* Floating Miniature Product Dashboard Preview (Reference-Inspired) */}
          <div className="relative z-10 my-3 flex items-center justify-center">
            <div className="w-full max-w-sm rounded-2xl bg-[#061122]/90 backdrop-blur-xl border border-white/20 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.4)] space-y-3 transform -rotate-1 hover:rotate-0 transition-transform duration-500">
              {/* Mini App Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-mono font-bold tracking-wide text-white">Velachery Radar</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00E5D4]/20 text-[#00E5D4] border border-[#00E5D4]/30 font-semibold">
                  LIVE TELEMETRY
                </span>
              </div>

              {/* Mini Metrics Row */}
              <div className="grid grid-cols-3 gap-2 text-left">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono text-sky-200">Rainfall</div>
                  <div className="text-xs font-bold text-white mt-0.5">44 mm/h</div>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono text-sky-200">Elevation</div>
                  <div className="text-xs font-bold text-white mt-0.5">4.2 m</div>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono text-sky-200">Stage</div>
                  <div className="text-xs font-bold text-amber-300 mt-0.5">Orange</div>
                </div>
              </div>

              {/* Floating Status Pill Tags */}
              <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                <span className="px-2 py-1 rounded-lg bg-white/10 text-slate-200">
                  Nearest Shelter: 450m
                </span>
                <span className="px-2 py-1 rounded-lg bg-[#00E5D4]/20 text-[#00E5D4] font-semibold">
                  Safe Route Clear
                </span>
              </div>
            </div>
          </div>

          {/* Footer Copyright */}
          <div className="relative z-10 text-[11px] font-mono text-sky-200/70">
            &copy; OCTUS 2026. All Rights Reserved.
          </div>
        </div>

        {/* RIGHT PANEL: Clean, Spacious, Minimal Floating Auth Card with Entrance Animation */}
        <div className="col-span-1 lg:col-span-6 bg-[#07101E] flex items-center justify-center p-6 sm:p-8 lg:p-10 relative">
          {/* Mobile Back to Home Link */}
          <Link
            to="/"
            className="lg:hidden absolute top-4 left-5 inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          {/* Central Floating Card (Reference Inspired with 4 Corner Rivet Dots & Card Entrance) */}
          <div className="w-full max-w-md rounded-3xl bg-[#0B172E] border border-sky-400/25 p-7 sm:p-8 shadow-glass-lg relative animate-auth-card">
            {/* 4 Corner Subtle Rivet Dots (Matching Reference Aesthetic) */}
            <span className="absolute top-3.5 left-3.5 w-1.5 h-1.5 rounded-full bg-sky-400/30" />
            <span className="absolute top-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-sky-400/30" />
            <span className="absolute bottom-3.5 left-3.5 w-1.5 h-1.5 rounded-full bg-sky-400/30" />
            <span className="absolute bottom-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-sky-400/30" />

            {/* Centered Circular Logo (Top of form remains clean & compact) */}
            <div className="flex flex-col items-center text-center space-y-1 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0070FF] to-[#00E5D4] p-0.5 shadow-md flex items-center justify-center mb-1">
                <div className="w-full h-full rounded-[14px] bg-[#061122] flex items-center justify-center p-2">
                  <img src={logoImg} alt="OCTUS" className="w-full h-full object-contain" />
                </div>
              </div>

              {/* Dynamic Animated Form Headline */}
              <div key={`header-${mode}`} className="animate-form-switch">
                <h2 className="text-xl font-bold tracking-tight text-white">
                  {mode === 'login' ? 'Sign In to ' : 'Create '}
                  <span className="text-[#00E5D4]">OCTUS</span>
                  {mode === 'signup' ? ' Account' : ''}
                </h2>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  {mode === 'login'
                    ? 'Access your household flood defense dashboard.'
                    : 'Start protecting your doorstep with real-time alerts.'}
                </p>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs font-mono text-red-300 text-center animate-shake">
                {error}
              </div>
            )}

            {/* Animated Form Switch Container */}
            <div key={`form-${mode}`} className="animate-form-switch">
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Full name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Meenakshi Sundaram"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/25 bg-[#060E1D] text-slate-100 text-sm focus:outline-none focus:border-[#0070FF]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {mode === 'login' ? 'Email or mobile' : 'Email'}
                  </label>
                  <input
                    type={mode === 'login' ? 'text' : 'email'}
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={mode === 'login' ? 'resident@octus.demo' : 'resident@example.com'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/25 bg-[#060E1D] text-slate-100 text-sm focus:outline-none focus:border-[#0070FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-sky-400/25 bg-[#060E1D] text-slate-100 text-sm focus:outline-none focus:border-[#0070FF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Primary Dark Pill Button */}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#0070FF] to-[#0EA5E9] hover:from-[#0060E0] hover:to-[#0090D0] text-white text-xs font-bold tracking-wider uppercase shadow-[0_4px_16px_rgba(0,112,255,0.4)] disabled:opacity-60 cursor-pointer transition-all duration-200 mt-2"
                >
                  {busy ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              </form>
            </div>

            {/* Fast Demo Buttons */}
            <div className="mt-4 pt-4 border-t border-sky-400/15">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemo('household')}
                  className="py-2 px-3 rounded-full bg-[#060E1C] border border-sky-400/20 hover:border-sky-400/50 hover:bg-[#0c1a2e] text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#00E5D4]" />
                  <span>Resident</span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemo('authority')}
                  className="py-2 px-3 rounded-full bg-[#060E1C] border border-amber-400/20 hover:border-amber-400/50 hover:bg-[#1a1508] text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Authority</span>
                </button>
              </div>
            </div>

            {/* Bottom Smooth Form Switcher Link */}
            <div className="mt-5 text-center text-xs text-slate-400 font-sans">
              {mode === 'login' ? (
                <>
                  <span>Don&apos;t have an account? </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className="text-[#00E5D4] hover:underline font-semibold cursor-pointer"
                  >
                    Sign Up &gt;
                  </button>
                </>
              ) : (
                <>
                  <span>Already have an account? </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="text-[#00E5D4] hover:underline font-semibold cursor-pointer"
                  >
                    Sign In &gt;
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
