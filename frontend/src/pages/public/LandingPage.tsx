import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ArrowRight,
  MapPin,
  FileText,
  Bell,
  Navigation,
  Siren,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-navy-900 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-navy-900 flex items-center justify-center">
              <Shield className="w-5 h-5 text-teal-bright" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-navy-900">KAVAL</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500">
                Household Disaster Intelligence
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#workflow" className="hover:text-navy-900">How It Works</a>
            <a href="#stages" className="hover:text-navy-900">Alert Stages</a>
            <Link to="/login" className="hover:text-navy-900">Authority Console</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <span>Register Household</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-navy-900 text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800 border border-navy-700 text-xs font-semibold text-teal-bright uppercase tracking-wider">
              Household-Centric Flood &amp; Cyclone Platform
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              We don&apos;t just alert people about disasters. We protect every doorstep.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              KAVAL understands your household&apos;s location, elevation, drainage proximity, and
              family mobility needs—delivering plain-language warnings, accessible shelter
              recommendations, natural-language evacuation directions, and instant SOS coordination.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-xl bg-teal-deep hover:bg-teal-bright hover:text-navy-900 text-white font-semibold text-sm flex items-center gap-2 transition-colors"
              >
                <span>Register Your Household</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-white font-semibold text-sm transition-colors"
              >
                Open Demo Dashboard
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-navy-800 border border-navy-700 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-navy-700 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Sample Household Assessment
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30 text-xs font-semibold">
                  Orange — Prepare
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="p-3 rounded-xl bg-navy-900/70 border border-navy-700">
                  <div className="text-xs text-slate-400">Why this household is alerted</div>
                  <div className="text-slate-100 mt-1">
                    Low-lying elevation (3.3m), 190m from storm drain, and 1 elderly resident (age 75) requiring ground-floor shelter access.
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-navy-900/70 border border-navy-700">
                  <div className="text-xs text-slate-400">Recommended Accessible Shelter</div>
                  <div className="text-white font-semibold mt-1">
                    Velachery Govt Higher Secondary School Relief Center
                  </div>
                  <div className="text-xs text-teal-bright mt-1">
                    Wheelchair ramp • Ground-floor rooms • Medical first-aid
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* End-to-End Workflow */}
      <section id="workflow" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900">
            Complete Disaster Resilience Workflow
          </h2>
          <p className="text-slate-600 mt-2">
            Every stage from household registration and document verification to evacuation and all-clear monitoring.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: FileText,
              title: '1. Registration & OCR Verification',
              desc: 'Upload your ration or family card for automated extraction, then verify and edit family details including elderly or mobility needs.',
            },
            {
              icon: MapPin,
              title: '2. Geographical & 10-Year Risk',
              desc: 'Analyzes house elevation, nearby rivers, canals, drainage networks, and 10-year historical flood exposure.',
            },
            {
              icon: Bell,
              title: '3. Explainable Personalized Alerts',
              desc: 'Clear Green, Yellow, Orange, and Red stages explaining what is happening, why your home is affected, and what to do.',
            },
            {
              icon: Navigation,
              title: '4. Family-Aware Evacuation & Shelters',
              desc: 'Matches your household with shelters that have wheelchair access, ground-floor rooms, and medical care—plus step-by-step directions.',
            },
            {
              icon: MessageSquare,
              title: '5. Independent SMS Assistant',
              desc: 'Ask questions about what to carry, current risk, or nearest shelter over basic SMS even when mobile data is unavailable.',
            },
            {
              icon: Siren,
              title: '6. Instant SOS & Authority Dispatch',
              desc: 'Raise an emergency SOS with occupant and disability details so disaster authorities can assign rescue teams in real time.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-navy-900" />
                </div>
                <h3 className="font-bold text-navy-900 text-base">{card.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Operational Stages */}
      <section id="stages" className="bg-slate-50 border-t border-slate-200 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl font-bold text-navy-900 mb-6">Four Clear Operational Risk Stages</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Green — Normal', color: 'border-emerald-300 bg-emerald-50 text-emerald-900', text: 'Normal conditions. Continuous background safety monitoring active.' },
              { name: 'Yellow — Watch', color: 'border-amber-300 bg-amber-50 text-amber-900', text: 'Potential threat developing. Keep essentials, medicines, and documents ready.' },
              { name: 'Orange — Prepare', color: 'border-orange-300 bg-orange-50 text-orange-900', text: 'Elevated risk. Prepare for possible evacuation and assist vulnerable members early.' },
              { name: 'Red — Immediate Danger', color: 'border-red-300 bg-red-50 text-red-900', text: 'Immediate danger or evacuation instruction. Move to your assigned shelter or trigger SOS.' },
            ].map((st) => (
              <div key={st.name} className={`p-5 rounded-xl border ${st.color}`}>
                <div className="font-bold text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{st.name}</span>
                </div>
                <p className="text-xs mt-2 leading-relaxed opacity-90">{st.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Column Footer */}
      <footer className="bg-navy-900 text-slate-300 py-12 px-4 sm:px-6 lg:px-8 mt-auto border-t border-navy-800">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="font-bold text-white text-base">KAVAL</div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Household-centric flood and cyclone alerting, geographical risk assessment, and emergency coordination platform.
            </p>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Residents</div>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/register" className="hover:text-white">Household Registration</Link></li>
              <li><Link to="/login" className="hover:text-white">Resident Sign In</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Authorities</div>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/login" className="hover:text-white">Authority Command Login</Link></li>
              <li><Link to="/login" className="hover:text-white">SOS Dispatch Console</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Prototype Notice</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              All disaster scenarios and alerts shown in this prototype are clearly labeled sample/demo data and do not replace official government warnings.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
