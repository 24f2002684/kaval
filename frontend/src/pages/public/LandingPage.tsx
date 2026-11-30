import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  FileText,
  Bell,
  Navigation,
  Siren,
  MessageSquare,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Pause,
  Play,
  Radio,
  Cpu,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { RiskStage } from '../../types';

const STAGE_ORDER: RiskStage[] = ['green', 'yellow', 'orange', 'red'];

const STAGE_PREVIEWS: Record<
  RiskStage,
  {
    label: string;
    badge: string;
    cardBorder: string;
    glow: string;
    reason: string;
    shelter: string;
    shelterNote: string;
    action: string;
  }
> = {
  green: {
    label: 'Green — Normal',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    cardBorder: 'border-emerald-500/40',
    glow: 'shadow-[0_0_40px_rgba(16,185,129,0.18)]',
    reason: 'Weather and local stormwater drains are within normal capacity.',
    shelter: 'Velachery Govt Higher Secondary School (Standby)',
    shelterNote: '3.2 km • Wheelchair ramp • Ground-floor rooms',
    action: 'No action needed. Continuous safety monitoring active.',
  },
  yellow: {
    label: 'Yellow — Watch',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    cardBorder: 'border-amber-500/40',
    glow: 'shadow-[0_0_40px_rgba(245,158,11,0.18)]',
    reason: 'Heavy rainband approaching; nearby storm drain is 190m from your home.',
    shelter: 'Velachery Govt Higher Secondary School (Standby)',
    shelterNote: 'Wheelchair ramp • Medical desk • Clean drinking water',
    action: 'Charge phones and pack medicines & ID cards in a waterproof bag.',
  },
  orange: {
    label: 'Orange — Prepare',
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/50',
    cardBorder: 'border-orange-500/50',
    glow: 'shadow-[0_0_40px_rgba(249,115,22,0.22)]',
    reason: 'Low-lying elevation (3.3m) + elderly occupant (age 75) with slow mobility.',
    shelter: 'Velachery Govt Higher Secondary School Relief Center',
    shelterNote: 'Wheelchair ramp • Ground-floor rooms • Medical first-aid',
    action: 'Prepare for early assisted movement before approach roads flood.',
  },
  red: {
    label: 'Red — Danger',
    badge: 'bg-red-500/15 text-red-300 border-red-500/50',
    cardBorder: 'border-red-500/60',
    glow: 'shadow-[0_0_45px_rgba(239,68,68,0.25)]',
    reason: 'River & drain levels exceed danger mark; ground-floor inundation likely.',
    shelter: 'Velachery Govt Higher Secondary School Relief Center',
    shelterNote: 'Confirmed open • 175 seats available • Medical aid on-site',
    action: 'Evacuate now using step-by-step directions or raise Emergency SOS.',
  },
};

const WORKFLOW_STEPS = [
  {
    icon: FileText,
    title: 'Registration & OCR',
    heading: 'Ration Card Upload & Instant Extraction',
    summary: 'Upload your family card for instant neural extraction, then edit and verify member ages and mobility needs.',
  },
  {
    icon: MapPin,
    title: 'Geographical Risk',
    heading: 'Terrain, Drainage & 10-Year History',
    summary: 'Evaluates house elevation, river/drain proximity, nearby bridges, and 10-year regional flood exposure.',
  },
  {
    icon: Bell,
    title: 'Explainable Alerts',
    heading: 'Plain-Language Personalized Warnings',
    summary: 'Explains what is happening, why your home is affected, and exact next steps across 4 risk stages.',
  },
  {
    icon: Navigation,
    title: 'Family Evacuation',
    heading: 'Accessible Shelters & Landmark Directions',
    summary: 'Matches elderly or wheelchair users with ground-floor medical shelters and gives clear walking directions.',
  },
  {
    icon: MessageSquare,
    title: 'SMS Assistant',
    heading: 'Basic Text Support Without Mobile Data',
    summary: 'Residents can ask what to pack, current risk, or shelter location over SMS when data is unavailable.',
  },
  {
    icon: Siren,
    title: 'Emergency SOS',
    heading: 'Instant Rescue Dispatch Coordination',
    summary: 'Sends occupant count, location, and disability needs directly to the Authority Command Console.',
  },
];

export const LandingPage: React.FC = () => {
  const [previewStage, setPreviewStage] = useState<RiskStage>('orange');
  const [previewPaused, setPreviewPaused] = useState(false);

  const [activeStep, setActiveStep] = useState(0);
  const [workflowPaused, setWorkflowPaused] = useState(false);

  // Auto-cycle the 4 alert stages
  useEffect(() => {
    if (previewPaused) return;
    const timer = window.setInterval(() => {
      setPreviewStage((prev) => {
        const nextIdx = (STAGE_ORDER.indexOf(prev) + 1) % STAGE_ORDER.length;
        return STAGE_ORDER[nextIdx];
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [previewPaused]);

  // Auto-cycle the 6 workflow steps
  useEffect(() => {
    if (workflowPaused) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [workflowPaused]);

  const current = STAGE_PREVIEWS[previewStage];
  const activeWorkflow = WORKFLOW_STEPS[activeStep];

  return (
    <div className="min-h-screen bg-[#040914] bg-telemetry-grid bg-radial-telemetry text-slate-100 flex flex-col selection:bg-[#0070FF] selection:text-white">
      {/* CarbonIQ Glass Navbar */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="transition-transform hover:scale-105 duration-200">
            <BrandLogo subtitle="Disaster Intelligence" size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider">
            <a href="#workflow" className="hover:text-[#00E5D4] transition-colors">Workflow</a>
            <a href="#stages" className="hover:text-[#00E5D4] transition-colors">Risk Stages</a>
            <Link to="/login" className="hover:text-[#00E5D4] transition-colors">Authority Console</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="btn-telemetry px-4 py-2 text-xs font-mono font-semibold text-slate-200 hover:text-white bg-[#091526] hover:bg-[#0d1f38] border border-sky-400/20 rounded-xl transition-all cursor-pointer"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="btn-telemetry px-5 py-2 text-xs font-mono font-bold bg-[#0070FF] hover:bg-[#0EA5E9] text-white rounded-xl flex items-center gap-1.5 transition-all shadow-[0_0_20px_rgba(0,112,255,0.4)] cursor-pointer"
            >
              <span>Register</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Atmospheric Hero with Interactive Auto-Cycling Stage Simulator */}
      <section className="relative overflow-hidden border-b border-sky-400/15 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        {/* Vibrant Gradient Circles and Ambient Light Spheres */}
        <div className="pointer-events-none absolute -top-28 -right-20 w-[520px] h-[520px] rounded-full bg-gradient-to-tr from-[#0070FF]/25 via-[#0EA5E9]/20 to-[#00E5D4]/20 blur-[130px] animate-pulse" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 w-[480px] h-[480px] rounded-full bg-gradient-to-br from-[#00E5D4]/20 via-[#7C3AED]/15 to-[#0070FF]/25 blur-[120px]" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-r from-[#0070FF]/10 to-[#00E5D4]/10 blur-[140px]" />

        {/* Subtle Concentric Orbital Radar Geometry */}
        <div className="pointer-events-none absolute -top-32 right-1/4 w-[480px] h-[480px] rounded-full border border-sky-400/10" />
        <div className="pointer-events-none absolute -top-16 right-1/4 w-[340px] h-[340px] rounded-full border border-dashed border-cyan-400/15 animate-spin" style={{ animationDuration: '60s' }} />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0070FF]/15 border border-sky-400/30 text-xs font-mono font-bold text-[#38BDF8] uppercase tracking-wider shadow-inner">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
              <span>Household-Centric Flood &amp; Cyclone Platform</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
              Protect every doorstep, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-[#00E5D4] to-cyan-200">
                not just the city.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              OCTUS assesses your home&apos;s elevation, nearby drains, and family mobility needs—delivering clear warnings, accessible shelters, and step-by-step evacuation guidance.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-1">
              <Link
                to="/register"
                className="btn-telemetry px-6 py-3.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-[0_0_25px_rgba(0,112,255,0.45)] cursor-pointer"
              >
                <span>Register Household</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="btn-telemetry px-6 py-3.5 rounded-xl bg-[#091526] hover:bg-[#0e223d] border border-sky-400/25 text-slate-100 font-mono font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Open Demo Dashboard
              </Link>
            </div>
          </div>

          {/* Dynamic Auto-Cycling Interactive Preview Card */}
          <div
            className="lg:col-span-6"
            onMouseEnter={() => setPreviewPaused(true)}
            onMouseLeave={() => setPreviewPaused(false)}
          >
            <div className={`telemetry-card rounded-2xl border ${current.cardBorder} ${current.glow} p-6 sm:p-7 space-y-4 transition-all duration-500 shadow-glass-md`}>
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                    Live Household Preview
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full border text-xs font-mono font-bold ${current.badge}`}>
                    {current.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewPaused((p) => !p)}
                    className="p-1.5 rounded-lg bg-[#060E1C] border border-sky-400/20 hover:border-sky-400/40 text-slate-300 cursor-pointer"
                    title={previewPaused ? 'Resume auto-cycle' : 'Pause auto-cycle'}
                  >
                    {previewPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Stage Selector + Auto-Progress Bar */}
              <div className="grid grid-cols-4 gap-2">
                {STAGE_ORDER.map((st) => {
                  const active = previewStage === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setPreviewStage(st);
                        setPreviewPaused(true);
                      }}
                      className={`btn-telemetry relative overflow-hidden py-2 px-2 rounded-xl text-xs font-mono font-bold capitalize border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_14px_rgba(0,112,255,0.4)]'
                          : 'bg-[#060E1C] text-slate-400 border-sky-400/15 hover:text-white hover:border-sky-400/30'
                      }`}
                    >
                      <span>{st}</span>
                      {active && !previewPaused && (
                        <span
                          key={`prog-${previewStage}`}
                          className="absolute bottom-0 left-0 h-0.5 bg-[#00E5D4] animate-stage-progress"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div key={previewStage} className="space-y-3 text-sm animate-fade-slide">
                <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Why This Household Is Alerted
                  </div>
                  <div className="text-slate-100 font-medium mt-1">{current.reason}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0070FF]/15 border border-sky-400/30">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                    Accessible Shelter Match
                  </div>
                  <div className="text-white font-bold mt-1">{current.shelter}</div>
                  <div className="text-xs text-[#7DD3FC] font-mono mt-0.5">{current.shelterNote}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Recommended Action
                  </div>
                  <div className="text-white font-semibold mt-1">{current.action}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Auto-Cycling 6-Stage Workflow Explorer */}
      <section
        id="workflow"
        className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full"
        onMouseEnter={() => setWorkflowPaused(true)}
        onMouseLeave={() => setWorkflowPaused(false)}
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">End-to-End Resilience Workflow</h2>
            <p className="text-xs sm:text-sm text-slate-400 font-mono mt-1">Autonomous walkthrough. Click any step to inspect.</p>
          </div>
          <button
            type="button"
            onClick={() => setWorkflowPaused((p) => !p)}
            className="btn-telemetry px-3 py-1.5 rounded-xl bg-[#091526] border border-sky-400/20 text-xs font-mono font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            {workflowPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{workflowPaused ? 'Resume Tour' : 'Auto-Touring'}</span>
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const active = activeStep === idx;
              return (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => {
                    setActiveStep(idx);
                    setWorkflowPaused(true);
                  }}
                  className={`btn-telemetry p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-sky-500/20 to-sky-600/10 border-sky-400/50 text-white shadow-[0_0_24px_rgba(0,112,255,0.2)] scale-[1.02]'
                      : 'bg-[#091526] border-sky-400/15 text-slate-400 hover:border-sky-400/30 hover:text-slate-200'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-[#0070FF] text-white shadow-[0_0_14px_rgba(0,112,255,0.5)]' : 'bg-[#060E1C] text-slate-300 border border-sky-400/15'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">Step {idx + 1}</div>
                    <div className="text-sm font-bold text-white">{step.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div key={activeStep} className="lg:col-span-7 telemetry-card rounded-2xl p-8 space-y-4 animate-fade-slide shadow-glass-md">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0070FF]/15 border border-sky-400/30 text-xs font-mono font-bold text-[#00E5D4]">
              Stage {activeStep + 1} of 6
            </div>
            <h3 className="text-2xl font-bold text-white">{activeWorkflow.heading}</h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{activeWorkflow.summary}</p>
            <div className="pt-2">
              <Link
                to="/register"
                className="btn-telemetry inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold transition-all shadow-[0_0_16px_rgba(0,112,255,0.4)] cursor-pointer"
              >
                <span>Try This Workflow</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Stages */}
      <section id="stages" className="border-t border-sky-400/15 py-14 px-4 sm:px-6 lg:px-8 bg-[#060E1C]/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-6">Four Clear Operational Stages</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Green — Normal', icon: ShieldCheck, border: 'border-emerald-500/40', pill: 'text-emerald-300', text: 'Normal conditions with active background monitoring.' },
              { name: 'Yellow — Watch', icon: AlertTriangle, border: 'border-amber-500/40', pill: 'text-amber-300', text: 'Developing threat. Keep medicines and IDs ready.' },
              { name: 'Orange — Prepare', icon: AlertOctagon, border: 'border-orange-500/45', pill: 'text-orange-300', text: 'Elevated risk. Plan early movement for vulnerable members.' },
              { name: 'Red — Danger', icon: Siren, border: 'border-red-500/50', pill: 'text-red-300', text: 'Immediate danger. Evacuate to assigned shelter or raise SOS.' },
            ].map((st) => {
              const Icon = st.icon;
              return (
                <div key={st.name} className={`telemetry-card p-5 rounded-2xl border bg-[#0A1526]/80 ${st.border} shadow-glass-sm`}>
                  <div className={`font-bold text-sm flex items-center gap-2 ${st.pill}`}>
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{st.name}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed font-mono">{st.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark 4-Column Footer */}
      <footer className="bg-[#040914] text-slate-400 py-12 px-4 sm:px-6 lg:px-8 mt-auto border-t border-sky-400/15">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <BrandLogo size="sm" />
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              Household-centric flood and cyclone alerting, risk assessment, and evacuation guidance.
            </p>
          </div>
          <div>
            <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Residents</div>
            <ul className="space-y-2 text-xs text-slate-400 font-mono">
              <li><Link to="/register" className="hover:text-[#00E5D4]">Household Registration</Link></li>
              <li><Link to="/login" className="hover:text-[#00E5D4]">Resident Sign In</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Authorities</div>
            <ul className="space-y-2 text-xs text-slate-400 font-mono">
              <li><Link to="/login" className="hover:text-[#00E5D4]">Authority Console</Link></li>
              <li><Link to="/login" className="hover:text-[#00E5D4]">SOS Dispatch</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Prototype Notice</div>
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              Simulated scenarios and alerts are sample data and do not replace official government warnings.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
