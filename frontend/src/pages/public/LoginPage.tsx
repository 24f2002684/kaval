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
            street: 'Balkampet Main Road',
            locality: 'Begumpet',
            city: 'Hyderabad',
            district: 'Hyderabad',
            state: 'Telangana',
            pinCode: '500016',
          },
          coordinates: { lat: 17.4447, lng: 78.4664 },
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
    <div className="h-screen w-screen overflow-hidden bg-[#030713] flex items-center justify-center p-3 sm:p-5 lg:p-7 select-none relative">
      {/* Loading Overlay */}
      <AuthLoadingOverlay
        isVisible={loadingActive}
        mode={mode}
        targetRole={loadingRole}
        onFinished={onLoadingComplete}
      />

      {/* DYNAMIC AMBIENT GRADIENT MESH BACKGROUND */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#0052CC]/30 via-[#0EA5E9]/18 to-transparent blur-[120px] animate-dynamic-mesh" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-[650px] h-[650px] rounded-full bg-gradient-to-tl from-[#00E5D4]/22 via-[#0048B3]/25 to-transparent blur-[130px] animate-dynamic-mesh-counter" />

      {/* Main Container Card */}
      <div className="w-full max-w-6xl h-full max-h-[720px] rounded-3xl bg-[#081326] border border-white/10 shadow-[0_20px_70px_rgba(0,0,0,0.7)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative">
        
        {/* ========================================================================= */}
        {/* LEFT PANEL: Clean, Solid Blue Gradient Showcase */}
        {/* ========================================================================= */}
        <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-[#004DB3] to-[#0070FF] p-8 lg:p-10 flex-col justify-between relative text-white animate-auth-left">
          
          {/* Top Row: Back to Home Button & Large Side Logo */}
          <div className="space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-medium tracking-wide transition-all duration-200 hover:-translate-x-1 group cursor-pointer w-fit"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Home</span>
            </Link>

            {/* Enriched Large Side Logo (Clean, No v2.4, No Clutter) */}
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center p-2.5 shadow-lg">
                <img src={logoImg} alt="OCTUS" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="text-3xl sm:text-4xl font-black tracking-wider text-white">OCTUS</span>
              </div>
            </div>

            <div className="pt-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Doorstep Flood Defense &amp; Evacuation Intel
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/90 mt-2 max-w-md leading-relaxed font-sans">
                Predictive hydrometric radar and tailored safety guidance delivered to every home before water rises.
              </p>
            </div>
          </div>

          {/* Floating Miniature Product Dashboard Preview Card (Clean, Minimal Content) */}
          <div className="my-2 flex items-center justify-center">
            <div className="w-full max-w-sm rounded-2xl bg-[#061122]/90 border border-white/15 p-4 shadow-xl space-y-3">
              {/* Mini App Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-semibold tracking-wide text-white">Begumpet Radar</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00E5D4]/20 text-[#00E5D4] font-semibold">
                  LIVE
                </span>
              </div>

              {/* Mini Metrics Row */}
              <div className="grid grid-cols-3 gap-2 text-left">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] text-sky-200">Rainfall</div>
                  <div className="text-xs font-bold text-white mt-0.5">44 mm/h</div>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] text-sky-200">Elevation</div>
                  <div className="text-xs font-bold text-white mt-0.5">4.2 m</div>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] text-sky-200">Stage</div>
                  <div className="text-xs font-bold text-amber-300 mt-0.5">Orange</div>
                </div>
              </div>

              {/* Status Pill Tag */}
              <div className="flex items-center justify-between pt-0.5 text-[10px]">
                <span className="text-slate-300">
                  Nearest Shelter: 450m
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#00E5D4]/20 text-[#00E5D4] font-semibold">
                  Safe Route Clear
                </span>
              </div>
            </div>
          </div>

          {/* Clean Copyright Footer (No Technical Jargon) */}
          <div className="text-xs text-sky-200/80">
            &copy; OCTUS 2026. All Rights Reserved.
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT PANEL: Sleek Dark Surface & Minimal Floating Auth Card */}
        {/* ========================================================================= */}
        <div className="col-span-1 lg:col-span-6 bg-[#07101E] flex items-center justify-center p-6 sm:p-8 lg:p-10 relative">
          
          {/* Mobile Back to Home Link */}
          <Link
            to="/"
            className="lg:hidden absolute top-4 left-5 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          {/* Central Floating Card (Reference Inspired) */}
          <div className="w-full max-w-md rounded-3xl bg-[#0B172E] border border-white/10 p-7 sm:p-8 shadow-2xl relative animate-auth-card">
            
            {/* 4 Corner Subtle Rivet Dots */}
            <span className="absolute top-3.5 left-3.5 w-1.5 h-1.5 rounded-full bg-white/20" />
            <span className="absolute top-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-white/20" />
            <span className="absolute bottom-3.5 left-3.5 w-1.5 h-1.5 rounded-full bg-white/20" />
            <span className="absolute bottom-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-white/20" />

            {/* Centered Circular Logo */}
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
              <div className="mb-4 p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 text-center animate-shake">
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
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#060E1D] text-slate-100 text-sm focus:outline-none focus:border-[#0070FF] transition-colors"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#060E1D] text-slate-100 text-sm focus:outline-none focus:border-[#0070FF] transition-colors"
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
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-white/10 bg-[#060E1D] text-slate-100 text-sm focus:outline-none focus:border-[#0070FF] transition-colors"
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

                {/* Primary Pill Button */}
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
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemo('household')}
                  className="py-2 px-3 rounded-full bg-[#060E1C] border border-white/10 hover:border-white/30 hover:bg-[#0c1a2e] text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group"
                >
                  <User className="w-3.5 h-3.5 text-[#00E5D4] group-hover:scale-110 transition-transform" />
                  <span>Resident</span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemo('authority')}
                  className="py-2 px-3 rounded-full bg-[#060E1C] border border-white/10 hover:border-white/30 hover:bg-[#1a1508] text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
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
