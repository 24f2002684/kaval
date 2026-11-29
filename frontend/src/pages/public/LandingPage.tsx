import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  FileText,
  Bell,
  Navigation,
  Siren,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { RiskStage } from '../../types';

const STAGE_PREVIEWS: Record<
  RiskStage,
  {
    label: string;
    badge: string;
    cardBorder: string;
    reason: string;
    shelter: string;
    shelterNote: string;
    action: string;
  }
> = {
  green: {
    label: 'Green — Normal',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    cardBorder: 'border-emerald-200',
    reason: 'Weather and local stormwater drains are within normal capacity.',
    shelter: 'Velachery Govt Higher Secondary School (Standby)',
    shelterNote: '3.2 km • Wheelchair ramp • Ground-floor rooms',
    action: 'No action needed. Safety monitoring remains active.',
  },
  yellow: {
    label: 'Yellow — Watch',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    cardBorder: 'border-amber-200',
    reason: 'Heavy rainband approaching; nearby storm drain is 190m from your home.',
    shelter: 'Velachery Govt Higher Secondary School (Standby)',
    shelterNote: 'Wheelchair ramp • Medical desk • Clean drinking water',
    action: 'Charge phones and pack medicines & ID cards in a waterproof bag.',
  },
  orange: {
    label: 'Orange — Prepare',
    badge: 'bg-orange-50 text-orange-800 border-orange-300',
    cardBorder: 'border-orange-300',
    reason: 'Low-lying elevation (3.3m) + elderly occupant (age 75) with slow mobility.',
    shelter: 'Velachery Govt Higher Secondary School Relief Center',
    shelterNote: 'Wheelchair ramp • Ground-floor rooms • Medical first-aid',
    action: 'Prepare for early assisted movement before approach roads flood.',
  },
  red: {
    label: 'Red — Danger',
    badge: 'bg-red-50 text-red-800 border-red-300',
    cardBorder: 'border-red-300',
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
    heading: 'Ration Card Upload & Human Verification',
    summary: 'Upload your family card for instant extraction, then edit and verify member ages and mobility needs.',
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
  const [activeStep, setActiveStep] = useState(0);

  const current = STAGE_PREVIEWS[previewStage];
  const activeWorkflow = WORKFLOW_STEPS[activeStep];

  return (
    <div className="min-h-screen bg-white text-navy-900 flex flex-col">
      {/* Light Navbar */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandLogo subtitle="Disaster Intelligence" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#workflow" className="hover:text-navy-900 transition-colors">Workflow</a>
            <a href="#stages" className="hover:text-navy-900 transition-colors">Risk Stages</a>
            <Link to="/login" className="hover:text-navy-900 transition-colors">Authority Console</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold bg-teal-deep hover:bg-navy-900 text-white rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <span>Register</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Light Hero with Subtle Ambient Mesh & Interactive Stage Simulator */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-teal-bright/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-xs font-bold text-teal-800 uppercase tracking-wider">
              Household-Centric Flood &amp; Cyclone Platform
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-navy-900">
              Protect every doorstep, not just the city.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              KAVAL assesses your home&apos;s elevation, nearby drains, and family mobility needs—delivering clear warnings, accessible shelters, and step-by-step evacuation guidance.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-xl bg-teal-deep hover:bg-navy-900 text-white font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm"
              >
                <span>Register Your Household</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-navy-900 font-semibold text-sm transition-colors"
              >
                Open Demo Dashboard
              </Link>
            </div>
          </div>

          {/* Interactive Live Preview Card */}
          <div className="lg:col-span-6">
            <div className={`bg-white rounded-2xl border-2 ${current.cardBorder} shadow-lg p-6 space-y-4 transition-colors`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Interactive Household Preview
                </span>
                <span className={`px-2.5 py-1 rounded-full border text-xs font-bold ${current.badge}`}>
                  {current.label}
                </span>
              </div>

              {/* Interactive Stage Selector */}
              <div className="grid grid-cols-4 gap-2">
                {(['green', 'yellow', 'orange', 'red'] as RiskStage[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPreviewStage(st)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold capitalize border transition-all ${
                      previewStage === st
                        ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Why This Household Is Alerted
                  </div>
                  <div className="text-navy-900 font-medium mt-1">{current.reason}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                    Accessible Shelter Match
                  </div>
                  <div className="text-navy-900 font-bold mt-1">{current.shelter}</div>
                  <div className="text-xs text-teal-800 mt-0.5">{current.shelterNote}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Recommended Action
                  </div>
                  <div className="text-navy-900 font-semibold mt-1">{current.action}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 6-Stage Workflow Explorer */}
      <section id="workflow" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900">End-to-End Resilience Workflow</h2>
          <p className="text-sm text-slate-600 mt-1">Select any stage below to inspect how KAVAL protects residents.</p>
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
                  onClick={() => setActiveStep(idx)}
                  className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                    active
                      ? 'bg-teal-50 border-teal-300 text-navy-900 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-teal-deep text-white' : 'bg-slate-100 text-navy-900'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Step {idx + 1}</div>
                    <div className="text-sm font-bold text-navy-900">{step.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-teal-700">
              Stage {activeStep + 1} of 6
            </div>
            <h3 className="text-2xl font-bold text-navy-900">{activeWorkflow.heading}</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{activeWorkflow.summary}</p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-teal-deep text-white text-xs font-bold transition-colors"
              >
                <span>Try This Workflow</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Stages */}
      <section id="stages" className="bg-slate-50 border-t border-slate-200 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl font-bold text-navy-900 mb-6">Four Clear Operational Stages</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Green — Normal', icon: ShieldCheck, color: 'border-emerald-200 bg-white text-emerald-900', pill: 'text-emerald-700', text: 'Normal conditions with active background monitoring.' },
              { name: 'Yellow — Watch', icon: AlertTriangle, color: 'border-amber-200 bg-white text-amber-900', pill: 'text-amber-700', text: 'Developing threat. Keep medicines and IDs ready.' },
              { name: 'Orange — Prepare', icon: AlertOctagon, color: 'border-orange-300 bg-white text-orange-900', pill: 'text-orange-700', text: 'Elevated risk. Plan early movement for vulnerable members.' },
              { name: 'Red — Danger', icon: Siren, color: 'border-red-300 bg-white text-red-900', pill: 'text-red-700', text: 'Immediate danger. Evacuate to assigned shelter or raise SOS.' },
            ].map((st) => {
              const Icon = st.icon;
              return (
                <div key={st.name} className={`p-5 rounded-2xl border shadow-xs ${st.color}`}>
                  <div className={`font-bold text-sm flex items-center gap-2 ${st.pill}`}>
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{st.name}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{st.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Light 4-Column Footer */}
      <footer className="bg-white text-slate-600 py-12 px-4 sm:px-6 lg:px-8 mt-auto border-t border-slate-200">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <BrandLogo size="sm" />
            <p className="text-xs text-slate-500 leading-relaxed">
              Household-centric flood and cyclone alerting, risk assessment, and evacuation guidance.
            </p>
          </div>
          <div>
            <div className="font-bold text-navy-900 mb-3 text-xs uppercase tracking-wider">Residents</div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link to="/register" className="hover:text-teal-deep">Household Registration</Link></li>
              <li><Link to="/login" className="hover:text-teal-deep">Resident Sign In</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold text-navy-900 mb-3 text-xs uppercase tracking-wider">Authorities</div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link to="/login" className="hover:text-teal-deep">Authority Console</Link></li>
              <li><Link to="/login" className="hover:text-teal-deep">SOS Dispatch</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold text-navy-900 mb-3 text-xs uppercase tracking-wider">Prototype Notice</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Simulated scenarios and alerts are sample data and do not replace official government warnings.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
