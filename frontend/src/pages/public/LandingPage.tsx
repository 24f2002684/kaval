import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  CloudRain,
  Compass,
  FileText,
  MapPin,
  Menu,
  MessageSquare,
  Navigation,
  PhoneCall,
  Radio,
  ShieldCheck,
  Siren,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { RiskStage } from '../../types';

type SectionId = 'overview' | 'capabilities' | 'stages' | 'authority';

const CURRENT_YEAR = new Date().getFullYear();

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'capabilities', label: 'Workflow' },
  { id: 'stages', label: 'Risk Stages' },
  { id: 'authority', label: 'Authority' },
];

const STAGE_ORDER: RiskStage[] = ['green', 'yellow', 'orange', 'red'];

const STAGE_DATA: Record<
  RiskStage,
  {
    code: string;
    label: string;
    short: string;
    rainfallDefault: number;
    dotColor: string;
    pillClass: string;
    rimGradient: string;
    elevationStatus: string;
    drainDistance: string;
    waterMargin: string;
    meterWidth: string;
    meterColor: string;
    reason: string;
    shelter: string;
    shelterMeta: string;
    action: string;
  }
> = {
  green: {
    code: 'STAGE 01',
    label: 'Green — Normal',
    short: 'Green',
    rainfallDefault: 12,
    dotColor: 'bg-emerald-400',
    pillClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    rimGradient: 'via-emerald-400/80',
    elevationStatus: 'Safe Clearance',
    drainDistance: '190m to storm drain',
    waterMargin: '+1.8m above flood line',
    meterWidth: '22%',
    meterColor: 'bg-emerald-400',
    reason: 'Local stormwater drains and river gauges are operating within normal seasonal capacity.',
    shelter: 'Velachery Govt Higher Secondary School',
    shelterMeta: '3.2 km • Wheelchair ramp • Standby status',
    action: 'No action required. Continuous doorstep monitoring remains active.',
  },
  yellow: {
    code: 'STAGE 02',
    label: 'Yellow — Watch',
    short: 'Yellow',
    rainfallDefault: 44,
    dotColor: 'bg-amber-400',
    pillClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    rimGradient: 'via-amber-400/80',
    elevationStatus: 'Approaching Rainband',
    drainDistance: '190m to storm drain',
    waterMargin: '+1.1m above flood line',
    meterWidth: '48%',
    meterColor: 'bg-amber-400',
    reason: 'Heavy rainband expected within 6 hours; nearby storm drain is 190m from your doorstep.',
    shelter: 'Velachery Govt Higher Secondary School',
    shelterMeta: '3.2 km • Wheelchair ramp • Drinking water ready',
    action: 'Charge phones and pack essential medicines and IDs in a waterproof pouch.',
  },
  orange: {
    code: 'STAGE 03',
    label: 'Orange — Prepare',
    short: 'Orange',
    rainfallDefault: 78,
    dotColor: 'bg-orange-400',
    pillClass: 'bg-orange-500/15 text-orange-300 border-orange-500/50',
    rimGradient: 'via-orange-400/85',
    elevationStatus: 'Early Movement Window',
    drainDistance: '190m to storm drain',
    waterMargin: '+0.4m above flood line',
    meterWidth: '76%',
    meterColor: 'bg-orange-400',
    reason: 'Low-lying elevation (3.3m) combined with an elderly occupant (age 75) requiring assisted mobility.',
    shelter: 'Velachery Govt HSS Relief Center',
    shelterMeta: '3.2 km • Ground-floor beds • Medical first-aid',
    action: 'Begin early assisted movement before approach roads become impassable.',
  },
  red: {
    code: 'STAGE 04',
    label: 'Red — Danger',
    short: 'Red',
    rainfallDefault: 124,
    dotColor: 'bg-red-400',
    pillClass: 'bg-red-500/15 text-red-300 border-red-500/50',
    rimGradient: 'via-red-500/90',
    elevationStatus: 'Inundation Imminent',
    drainDistance: '190m drain overflow',
    waterMargin: '-0.3m below flood line',
    meterWidth: '96%',
    meterColor: 'bg-red-500',
    reason: 'River and drain levels have crossed the danger mark; ground-floor inundation is likely.',
    shelter: 'Velachery Govt HSS Relief Center',
    shelterMeta: 'Confirmed open • 175 seats available • Medical team on-site',
    action: 'Evacuate immediately via landmark route or trigger Emergency SOS dispatch.',
  },
};

interface CapabilityItem {
  id: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  subtitle: string;
  heading: string;
  description: string;
  accentBox: string;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'ocr',
    icon: FileText,
    title: 'Ration Card OCR & Profile',
    subtitle: 'Auto-extract or enter DOB & mobility',
    heading: 'Instant Family Card Extraction',
    description: 'Scan a ration card or enter details manually to tag ages and mobility needs.',
    accentBox: 'bg-sky-500/15 border-sky-400/30 text-sky-400',
  },
  {
    id: 'house',
    icon: ShieldCheck,
    title: 'House Structural Scoring',
    subtitle: 'Building age, floors, plinth & shared homes',
    heading: 'Predict Impact by Building Structure',
    description: 'Factors building age, floor level, roof, plinth height, and shared families.',
    accentBox: 'bg-teal-500/15 border-[#00E5D4]/30 text-[#00E5D4]',
  },
  {
    id: 'terrain',
    icon: MapPin,
    title: 'Doorstep Terrain & History',
    subtitle: 'Live elevation, drains & 10-year ERA5',
    heading: 'Micro-Level Elevation & Flood History',
    description: 'Maps exact GPS elevation, storm drains, and 10 years of local weather archives.',
    accentBox: 'bg-sky-500/15 border-sky-400/30 text-sky-400',
  },
  {
    id: 'radar',
    icon: Radio,
    title: 'Live Weather & River Radar',
    subtitle: 'Open-Meteo & GloFAS river gauges',
    heading: 'Real-Time Rainfall & Discharge Feed',
    description: 'Streams live rain, wind gusts, and river discharge directly for your coordinates.',
    accentBox: 'bg-teal-500/15 border-[#00E5D4]/30 text-[#00E5D4]',
  },
  {
    id: 'alerts',
    icon: Bell,
    title: 'Explainable 4-Stage Alerts',
    subtitle: 'Clear rationale from Green to Red',
    heading: 'Warnings Without Guesswork',
    description: 'Explains what is happening, why your home is affected, and exact next steps.',
    accentBox: 'bg-amber-500/15 border-amber-400/30 text-amber-400',
  },
  {
    id: 'shelters',
    icon: Navigation,
    title: 'Accessible Shelters & Routes',
    subtitle: 'Ramps, medical aid & OSRM walking paths',
    heading: 'Matched to Mobility & Proximity',
    description: 'Matches nearby ground-floor medical shelters with live street-level directions.',
    accentBox: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400',
  },
  {
    id: 'sms',
    icon: MessageSquare,
    title: 'Offline SMS Assistant',
    subtitle: '2G text guidance without mobile data',
    heading: 'Answers Over Standard SMS',
    description: 'Check risk status, packing lists, or shelter routes even when data drops.',
    accentBox: 'bg-sky-500/15 border-sky-400/30 text-sky-400',
  },
  {
    id: 'sos',
    icon: Siren,
    title: 'Emergency SOS & Contacts',
    subtitle: 'Rescue dispatch + relative alerts',
    heading: 'One-Tap SOS With Contact Alerts',
    description: 'Dispatches GPS and mobility flags to rescue teams and notifies your contacts.',
    accentBox: 'bg-red-500/15 border-red-400/30 text-red-400',
  },
  {
    id: 'command',
    icon: Users,
    title: 'Authority Command Console',
    subtitle: 'Regional map, SOS queue & shelter beds',
    heading: 'Live District Disaster Coordination',
    description: 'Gives authorities ward-level heatmaps, priority SOS queues, and shelter counts.',
    accentBox: 'bg-amber-500/15 border-amber-400/30 text-amber-400',
  },
];

const STAGE_CARDS = [
  {
    stage: 'green' as RiskStage,
    number: '01',
    name: 'Green — Normal',
    icon: ShieldCheck,
    threshold: 'Normal Drain Capacity',
    rim: 'via-emerald-400/80',
    iconBox: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400',
    pill: 'text-emerald-300',
    border: 'border-emerald-500/30',
    description: 'Baseline conditions with continuous weather, river, and storm-drain monitoring.',
    checklist: ['Automated gauge telemetry active', 'Assigned shelter on standby'],
  },
  {
    stage: 'yellow' as RiskStage,
    number: '02',
    name: 'Yellow — Watch',
    icon: AlertTriangle,
    threshold: 'Rainband < 6 Hours',
    rim: 'via-amber-400/80',
    iconBox: 'bg-amber-500/15 border-amber-400/30 text-amber-400',
    pill: 'text-amber-300',
    border: 'border-amber-500/35',
    description: 'Developing weather threat. Keep medicines, IDs, and power banks ready.',
    checklist: ['Charge phones & power banks', 'Seal documents in waterproof pouch'],
  },
  {
    stage: 'orange' as RiskStage,
    number: '03',
    name: 'Orange — Prepare',
    icon: AlertOctagon,
    threshold: 'Low Elev. + Vulnerability',
    rim: 'via-orange-400/85',
    iconBox: 'bg-orange-500/15 border-orange-400/30 text-orange-400',
    pill: 'text-orange-300',
    border: 'border-orange-500/40',
    description: 'Elevated doorstep risk. Plan early assisted movement for vulnerable members.',
    checklist: ['Prioritize elderly & wheelchair exit', 'Verify ground-floor shelter route'],
  },
  {
    stage: 'red' as RiskStage,
    number: '04',
    name: 'Red — Danger',
    icon: Siren,
    threshold: 'Inundation Imminent',
    rim: 'via-red-500/90',
    iconBox: 'bg-red-500/15 border-red-500/35 text-red-400',
    pill: 'text-red-300',
    border: 'border-red-500/45',
    description: 'Immediate danger. Evacuate to assigned shelter or raise Emergency SOS.',
    checklist: ['Follow landmark walking route', 'Raise SOS if trapped or immobile'],
  },
];

const SMS_RESPONSES: Record<'RISK' | 'SHELTER' | 'SOS', { prompt: string; reply: string }> = {
  RISK: {
    prompt: 'RISK STATUS',
    reply: 'OCTUS: Zone 4B is at STAGE ORANGE. Drain at 190m rising; 3.3m ground floor at risk by 16:30.',
  },
  SHELTER: {
    prompt: 'SHELTER VELACHERY',
    reply: 'OCTUS: Velachery Govt HSS (3.2 km via Vijayanagar Terminus). Wheelchair ramp & 175 beds open.',
  },
  SOS: {
    prompt: 'SOS IMMOBILE 4',
    reply: 'OCTUS: SOS #4092 logged for 4 occupants (1 elderly). Rescue unit NDRF-07 notified. Stay on upper floor.',
  },
};

const CapabilityPreview: React.FC<{ activeId: string }> = ({ activeId }) => {
  const [ocrVerified, setOcrVerified] = useState(true);
  const [smsCommand, setSmsCommand] = useState<'RISK' | 'SHELTER' | 'SOS'>('SHELTER');

  switch (activeId) {
    case 'ocr':
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
              Ration Card Extraction • TN-CHN-0428
            </span>
            <div className="flex items-center gap-1 bg-[#040914] p-1 rounded-lg border border-sky-400/15">
              <button
                type="button"
                onClick={() => setOcrVerified(false)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                  !ocrVerified ? 'bg-[#0070FF] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Raw Scan
              </button>
              <button
                type="button"
                onClick={() => setOcrVerified(true)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                  ocrVerified ? 'bg-[#0070FF] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Verified Profile
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { name: 'Meenakshi R.', age: '75 yrs', tag: ocrVerified ? 'Assisted Mobility' : 'OCR: Age 75', highlight: true },
              { name: 'Karthik R.', age: '42 yrs', tag: ocrVerified ? 'Primary Contact' : 'OCR: Head', highlight: false },
              { name: 'Ananya K.', age: '11 yrs', tag: ocrVerified ? 'Dependent' : 'OCR: Minor', highlight: false },
              { name: 'Suresh K.', age: '39 yrs', tag: ocrVerified ? 'Independent' : 'OCR: Adult', highlight: false },
            ].map((member) => (
              <div
                key={member.name}
                className={`p-3.5 rounded-xl border transition-colors ${
                  member.highlight
                    ? 'bg-[#0070FF]/15 border-sky-400/35'
                    : 'bg-[#060E1C] border-sky-400/15'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{member.name}</span>
                  <span className="text-xs font-mono text-slate-400">{member.age}</span>
                </div>
                <div className={`text-[11px] font-mono mt-1.5 ${member.highlight ? 'text-[#00E5D4]' : 'text-slate-400'}`}>
                  {member.tag}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300">
              {ocrVerified ? 'Priority assisted-evacuation flag active' : 'Confidence: 98.4% • Ready for confirmation'}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#00E5D4] shrink-0" strokeWidth={1.75} />
          </div>
        </div>
      );

    case 'house':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00E5D4]">
              Structural Resilience Profile
            </span>
            <span className="text-[11px] font-mono text-emerald-300">RCC • 2 Floors</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Building Age</div>
              <div className="text-white font-bold mt-1">5–15 Years</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Living Floor</div>
              <div className="text-white font-bold mt-1">Ground Floor</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Plinth Level</div>
              <div className="text-amber-300 font-bold mt-1">Level with street</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Shared Building</div>
              <div className="text-[#38BDF8] font-bold mt-1">1 Other Family</div>
            </div>
          </div>
        </div>
      );

    case 'radar':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
              Live Weather &amp; GloFAS Feed
            </span>
            <span className="text-[11px] font-mono text-[#00E5D4]">Synced Live</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Rainfall</div>
              <div className="text-white font-bold text-sm mt-1">18.4 mm/hr</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Wind</div>
              <div className="text-amber-300 font-bold text-sm mt-1">34 km/h</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">River Gauge</div>
              <div className="text-[#00E5D4] font-bold text-sm mt-1">3.6 m</div>
            </div>
          </div>
        </div>
      );

    case 'command':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
              District Command Overview
            </span>
            <span className="text-[11px] font-mono text-emerald-300">EOC Online</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Households</div>
              <div className="text-white font-bold text-sm mt-1">1,240</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Active SOS</div>
              <div className="text-red-300 font-bold text-sm mt-1">3 Pending</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400">Shelter Beds</div>
              <div className="text-[#00E5D4] font-bold text-sm mt-1">840 Open</div>
            </div>
          </div>
        </div>
      );

    case 'terrain':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
              Doorstep Geospatial Profile
            </span>
            <span className="text-[11px] font-mono text-slate-400">Zone 4B • Velachery</span>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Ground Elevation', value: '3.3m ASL', pct: '34%', bar: 'bg-orange-400' },
              { label: 'Storm Drain Proximity', value: '190m East', pct: '78%', bar: 'bg-[#38BDF8]' },
              { label: '10-Year Flood Exposure', value: '3 Events Recorded', pct: '68%', bar: 'bg-[#0070FF]' },
            ].map((row) => (
              <div key={row.label} className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">{row.label}</span>
                  <span className="font-mono text-white font-bold">{row.value}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${row.bar}`} style={{ width: row.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'alerts':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-orange-300">
              Orange Alert • Personalized
            </span>
            <span className="text-[11px] font-mono text-slate-400">Issued 14:20 IST</span>
          </div>
          <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/35 space-y-1.5">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-orange-300">
              Why Your Home Is Affected
            </div>
            <p className="text-sm text-slate-100 leading-relaxed">
              Water levels in the 190m storm drain are rising alongside heavy rainfall. Your 3.3m ground floor and elderly occupant require early movement.
            </p>
          </div>
          <div className="space-y-2">
            {[
              'Pack prescription medicines & waterproof ID folder',
              'Assist Meenakshi (75) before 16:30 road closure',
              'Proceed to Velachery Govt HSS (Ground-Floor Wing)',
            ].map((step) => (
              <div
                key={step}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-[#060E1C] border border-sky-400/15 text-xs text-slate-200 font-mono"
              >
                <CheckCircle2 className="w-4 h-4 text-[#00E5D4] shrink-0" strokeWidth={1.75} />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'shelters':
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00E5D4]">
              Accessible Shelter Match
            </span>
            <span className="text-[11px] font-mono text-emerald-300">175 / 220 Beds Open</span>
          </div>
          <div className="p-4 rounded-xl bg-[#0070FF]/15 border border-sky-400/30 space-y-1.5">
            <div className="text-base font-bold text-white">Velachery Govt Higher Secondary School</div>
            <div className="flex flex-wrap gap-3 text-xs font-mono text-[#7DD3FC]">
              <span>3.2 km Walk</span>
              <span>•</span>
              <span>Wheelchair Ramp</span>
              <span>•</span>
              <span>Medical Aid</span>
            </div>
          </div>
          <div className="space-y-2 text-xs font-mono">
            {[
              { step: '01', text: 'Head north 240m past the Velachery Tank Bund.' },
              { step: '02', text: 'Turn right at Vijayanagar Bus Terminus (elevated).' },
              { step: '03', text: 'Enter East Gate ramp directly to Ground-Floor Ward B.' },
            ].map((dir) => (
              <div
                key={dir.step}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#060E1C] border border-sky-400/15 text-slate-200"
              >
                <span className="text-[#38BDF8] font-bold">{dir.step}</span>
                <span>{dir.text}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'sms': {
      const currentSms = SMS_RESPONSES[smsCommand];
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
              Zero-Data SMS Gateway
            </span>
            <div className="flex items-center gap-1 bg-[#040914] p-1 rounded-lg border border-sky-400/15">
              {(['RISK', 'SHELTER', 'SOS'] as const).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => setSmsCommand(cmd)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                    smsCommand === cmd ? 'bg-[#0070FF] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
          <div key={smsCommand} className="space-y-3 text-xs animate-fade-slide">
            <div className="flex justify-end">
              <div className="max-w-[82%] px-4 py-2.5 rounded-xl rounded-br-sm bg-[#0070FF] text-white font-mono font-semibold">
                {currentSms.prompt}
              </div>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[90%] p-3.5 rounded-xl rounded-bl-sm bg-[#060E1C] border border-sky-400/20 text-slate-200 leading-relaxed space-y-1.5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00E5D4]">
                  SMS Reply • 2G / GSM Ready
                </div>
                <p>{currentSms.reply}</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    default:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-red-300">
              SOS Dispatch Packet #4092
            </span>
            <span className="text-[11px] font-mono font-bold text-red-300">Priority: Critical</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400 font-mono">Occupants</div>
              <div className="text-white font-bold text-sm mt-1">4 Members (1 Elderly)</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div className="text-slate-400 font-mono">Mobility Flag</div>
              <div className="text-[#00E5D4] font-bold text-sm mt-1">Wheelchair Required</div>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/35 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-100 font-semibold">Response Unit NDRF-07 assigned • ETA 11 mins</span>
            <Radio className="w-4 h-4 text-red-300 shrink-0 animate-pulse" strokeWidth={1.75} />
          </div>
        </div>
      );
  }
};

export const LandingPage: React.FC = () => {
  const [previewStage, setPreviewStage] = useState<RiskStage>('orange');
  const [rainfallInput, setRainfallInput] = useState<number>(78);
  const [activeCapability, setActiveCapability] = useState<number>(0);
  const [selectedStageCard, setSelectedStageCard] = useState<RiskStage>('orange');
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAutoScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  // Zero-dependency scroll-reveal observer for .reveal-fade-up and .reveal-scale
  useEffect(() => {
    const targets = document.querySelectorAll('.reveal-fade-up, .reveal-scale');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Scroll-spy & scroll-progress tracker with programmatic auto-scroll suppression
  useEffect(() => {
    const unlockAutoScroll = () => {
      if (isAutoScrollingRef.current) {
        isAutoScrollingRef.current = false;
        if (scrollTimeoutRef.current) {
          window.clearTimeout(scrollTimeoutRef.current);
          scrollTimeoutRef.current = null;
        }
      }
    };

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }

      if (isAutoScrollingRef.current) return;
      const offset = 150;
      let current: SectionId = 'overview';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', unlockAutoScroll, { passive: true });
    window.addEventListener('touchmove', unlockAutoScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', unlockAutoScroll);
      window.removeEventListener('touchmove', unlockAutoScroll);
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const scrollToSection = (id: SectionId) => {
    setMobileMenuOpen(false);
    setActiveSection(id);
    isAutoScrollingRef.current = true;
    if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = window.setTimeout(() => {
      isAutoScrollingRef.current = false;
    }, 850);

    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 88;
      const targetPosition = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
  };

  const handleStageSelect = (stage: RiskStage) => {
    setPreviewStage(stage);
    setRainfallInput(STAGE_DATA[stage].rainfallDefault);
  };

  const handleRainfallSlide = (value: number) => {
    setRainfallInput(value);
    if (value < 30) setPreviewStage('green');
    else if (value < 60) setPreviewStage('yellow');
    else if (value < 100) setPreviewStage('orange');
    else setPreviewStage('red');
  };

  const currentStage = STAGE_DATA[previewStage];
  const currentCapability = CAPABILITIES[activeCapability];

  return (
    <div className="min-h-screen bg-[#040914] text-slate-100 bg-telemetry-grid bg-radial-telemetry flex flex-col overflow-x-clip selection:bg-[#0070FF] selection:text-white">
      {/* Fixed CarbonIQ Glass Navbar (always pinned on scroll) */}
      <header className="glass-nav fixed top-0 inset-x-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="transition-transform hover:scale-[1.02] duration-200 shrink-0">
            <BrandLogo subtitle="Disaster Intelligence" size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-mono font-semibold uppercase tracking-wider">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={isActive}
                  onClick={() => scrollToSection(item.id)}
                  className={`nav-link-item transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="nav-tab-text">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="btn-telemetry hidden sm:inline-flex px-4 py-2 text-xs font-mono font-semibold text-slate-200 hover:text-white bg-[#091526] hover:bg-[#0d1f38] border border-sky-400/20 rounded-xl transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="btn-telemetry hidden sm:inline-flex px-5 py-2 text-xs font-mono font-bold bg-[#0070FF] hover:bg-[#0EA5E9] text-white rounded-xl items-center gap-1.5 shadow-[0_0_20px_rgba(0,112,255,0.4)] group"
            >
              <span>Register</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2.5 rounded-xl bg-[#091526] border border-sky-400/20 text-slate-200 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Scroll Progress Line */}
        <div className="h-[2px] w-full bg-sky-400/10">
          <div
            className="h-full bg-gradient-to-r from-[#0070FF] via-[#00E5D4] to-[#38BDF8] transition-all duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-sky-400/15 bg-[#060E1C]/95 backdrop-blur-xl px-4 py-4 space-y-2 max-h-[calc(100dvh-82px)] overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0070FF]/20 border border-sky-400/40 text-white'
                      : 'text-slate-300 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="w-4 h-[3px] rounded-full bg-[#00E5D4]" />}
                </button>
              );
            })}
            <div className="pt-2 border-t border-sky-400/15 grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                className="py-2.5 rounded-xl text-center text-xs font-mono font-semibold bg-[#091526] border border-sky-400/20 text-slate-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="py-2.5 rounded-xl text-center text-xs font-mono font-bold bg-[#0070FF] text-white"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 pt-20">
        {/* Section 1: Atmospheric Telemetry Hero + Interactive Rainfall & Risk Simulator */}
        <section
          id="overview"
          className="relative overflow-hidden border-b border-sky-400/15 py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8"
        >
          {/* Dynamic Ambient Gradient Mesh (Cobalt + Cyan, Zero Violet) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute -top-32 -right-20 w-[560px] h-[560px] rounded-full blur-[130px] animate-dynamic-mesh"
              style={{
                background: 'radial-gradient(circle, rgba(0, 112, 255, 0.25) 0%, rgba(14, 165, 233, 0.12) 55%, transparent 75%)',
              }}
            />
            <div
              className="absolute -bottom-32 -left-20 w-[500px] h-[500px] rounded-full blur-[120px] animate-dynamic-mesh-counter"
              style={{
                background: 'radial-gradient(circle, rgba(0, 229, 212, 0.18) 0%, rgba(0, 112, 255, 0.1) 55%, transparent 75%)',
              }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6 animate-auth-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0070FF]/15 border border-sky-400/30 text-[11px] font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
                <span>Household-Centric Flood &amp; Cyclone Platform</span>
              </div>

              <h1
                className="font-black tracking-tight leading-[1.08] text-white"
                style={{ fontSize: 'clamp(2.25rem, 4.6vw, 3.75rem)' }}
              >
                Warn every doorstep,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-[#00E5D4] to-cyan-200">
                  not just the city.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                Doorstep flood alerts, house risk scoring, accessible shelters, and offline SMS—tailored to your exact home.
              </p>

              <div className="flex flex-wrap gap-3.5 pt-1">
                <Link
                  to="/register"
                  className="btn-telemetry px-6 py-3.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_25px_rgba(0,112,255,0.45)] group"
                >
                  <span>Register Household</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/login"
                  className="btn-telemetry px-6 py-3.5 rounded-xl bg-[#091526] hover:bg-[#0e223d] border border-sky-400/25 text-slate-100 font-mono font-semibold text-xs uppercase tracking-wider flex items-center gap-2"
                >
                  <span>Open Demo Dashboard</span>
                  <ArrowUpRight className="w-4 h-4 text-[#38BDF8]" />
                </Link>
              </div>

              {/* 3 Uniform Telemetry Mini-Metrics */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { label: 'Alert Stages', value: '4 Stages' },
                  { label: 'Elevation Precision', value: 'Doorstep' },
                  { label: 'Offline Fallback', value: 'SMS + Web' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="telemetry-card rounded-xl p-3.5 shadow-glass-sm"
                  >
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
                    <div className="text-sm sm:text-base font-black font-mono text-white">{stat.value}</div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Doorstep Telemetry Simulator */}
            <div className="lg:col-span-6 animate-auth-card">
              <div className="telemetry-card rounded-2xl p-6 sm:p-7 space-y-4 shadow-glass-md">
                <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent ${currentStage.rimGradient} to-transparent transition-all duration-500`} />

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 pb-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                        Live Doorstep Simulator
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-1">
                      Velachery Zone 4B • Elev. 3.3m • 4 Occupants (1 Elderly)
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full border text-xs font-mono font-bold ${currentStage.pillClass}`}>
                    {currentStage.label}
                  </span>
                </div>

                {/* Stage Selector Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {STAGE_ORDER.map((stage) => {
                    const active = previewStage === stage;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => handleStageSelect(stage)}
                        className={`btn-telemetry py-2 px-2 rounded-xl text-xs font-mono font-bold capitalize border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_14px_rgba(0,112,255,0.4)]'
                            : 'bg-[#060E1C] text-slate-400 border-sky-400/15 hover:text-white hover:border-sky-400/35'
                        }`}
                      >
                        {STAGE_DATA[stage].short}
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Rainfall Intensity Slider */}
                <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <CloudRain className="w-3.5 h-3.5 text-[#00E5D4]" />
                      <span>Simulate Rainfall Intensity</span>
                    </span>
                    <span className="text-white font-bold">{rainfallInput} mm/hr</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={140}
                    value={rainfallInput}
                    aria-label="Simulate rainfall intensity in millimeters per hour"
                    onChange={(e) => handleRainfallSlide(Number(e.target.value))}
                    className="w-full accent-[#0070FF] cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>{currentStage.elevationStatus}</span>
                    <span className="text-slate-200">{currentStage.waterMargin}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${currentStage.meterColor}`}
                      style={{ width: currentStage.meterWidth }}
                    />
                  </div>
                </div>

                {/* Explainable Reasoning & Shelter Match */}
                <div key={previewStage} className="space-y-3 text-sm animate-fade-slide">
                  <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      Why This Household Is Alerted
                    </div>
                    <div className="text-slate-100 font-medium mt-1">{currentStage.reason}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0070FF]/15 border border-sky-400/30">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                      Accessible Shelter Match
                    </div>
                    <div className="text-white font-bold mt-1">{currentStage.shelter}</div>
                    <div className="text-xs text-[#7DD3FC] font-mono mt-0.5">{currentStage.shelterMeta}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-start gap-2.5">
                    <Compass className="w-4 h-4 text-[#00E5D4] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                        Recommended Action
                      </div>
                      <div className="text-white font-semibold mt-0.5">{currentStage.action}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive 6-Stage Resilience Workflow Explorer */}
        <section id="capabilities" className="scroll-mt-24 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="reveal-fade-up flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#00E5D4]">
                End-to-End Architecture
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
                From Doorstep Data to Coordinated Rescue
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 font-mono">
              Select any stage below to inspect live workflows.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left Staggered Step List */}
            <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {CAPABILITIES.map((step, idx) => {
                const Icon = step.icon;
                const active = activeCapability === idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveCapability(idx)}
                    style={{ transitionDelay: `${idx * 65}ms` }}
                    className={`reveal-fade-up btn-telemetry p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-sky-500/20 to-sky-600/10 border-sky-400/50 text-white shadow-[0_0_24px_rgba(0,112,255,0.2)] scale-[1.01]'
                        : 'bg-[#091526]/80 border-sky-400/15 text-slate-400 hover:border-sky-400/35 hover:text-slate-200'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        active ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_14px_rgba(0,112,255,0.5)]' : step.accentBox
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                        Step 0{idx + 1}
                      </div>
                      <div className="text-sm font-bold text-white truncate">{step.title}</div>
                      <div className="text-xs text-slate-400 truncate mt-0.5">{step.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Telemetry Preview Card */}
            <div className="lg:col-span-7 reveal-scale telemetry-card rounded-2xl p-6 sm:p-8 space-y-5 shadow-glass-md">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
              <div key={currentCapability.id} className="space-y-5 animate-fade-slide">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0070FF]/15 border border-sky-400/30 text-xs font-mono font-bold text-[#00E5D4]">
                    Feature 0{activeCapability + 1} of 0{CAPABILITIES.length}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {currentCapability.heading}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{currentCapability.description}</p>
                </div>

                <div className="rounded-xl bg-[#040914]/70 border border-sky-400/15 p-4 sm:p-5">
                  <CapabilityPreview activeId={currentCapability.id} />
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <Link
                    to="/register"
                    className="btn-telemetry inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold shadow-[0_0_16px_rgba(0,112,255,0.4)] group"
                  >
                    <span>Try This Workflow</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                    Interactive preview
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Staggered Scroll-Reveal Operational Stages */}
        <section
          id="stages"
          className="scroll-mt-24 border-t border-sky-400/15 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#060E1C]/60 backdrop-blur-md"
        >
          <div className="max-w-7xl mx-auto">
            <div className="reveal-fade-up flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#00E5D4]">
                  Operational Protocol
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
                  Four Clear Operational Stages
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 font-mono">
                Click any stage card to inspect its readiness checklist.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {STAGE_CARDS.map((card, idx) => {
                const Icon = card.icon;
                const isSelected = selectedStageCard === card.stage;
                return (
                  <button
                    key={card.number}
                    type="button"
                    onClick={() => {
                      setSelectedStageCard(card.stage);
                      handleStageSelect(card.stage);
                    }}
                    style={{ transitionDelay: `${idx * 85}ms` }}
                    className={`reveal-fade-up telemetry-card text-left p-5 rounded-2xl border shadow-glass-sm flex flex-col justify-between cursor-pointer ${
                      isSelected ? `${card.border} ring-1 ring-sky-400/30` : 'border-sky-400/15'
                    }`}
                  >
                    <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent ${card.rim} to-transparent`} />
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${card.iconBox}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-500">{card.number}</span>
                      </div>
                      <div className={`font-bold text-sm ${card.pill}`}>{card.name}</div>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">{card.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-sky-400/10 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        Trigger: <span className="text-slate-200">{card.threshold}</span>
                      </div>
                      {isSelected && (
                        <div className="pt-1.5 space-y-1 animate-fade-slide">
                          {card.checklist.map((item) => (
                            <div key={item} className="flex items-center gap-1.5 text-[11px] font-mono text-[#00E5D4]">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: Dual-Role Telemetry Panels */}
        <section id="authority" className="scroll-mt-24 border-t border-sky-400/15 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-6">
            <div className="reveal-fade-up telemetry-card rounded-2xl p-6 sm:p-8 shadow-glass-md flex flex-col justify-between space-y-6">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">For Households</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Register your family profile once to receive doorstep-specific warnings, accessible shelter matches, and offline SMS guidance.
                </p>
                <div className="space-y-2 pt-1">
                  {[
                    'Ration card OCR & mobility tagging',
                    'Step-by-step landmark walking routes',
                    'One-tap Emergency SOS with occupant count',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2.5 text-xs font-mono text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-[#00E5D4] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Link
                  to="/register"
                  className="btn-telemetry inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold shadow-[0_0_16px_rgba(0,112,255,0.4)] group"
                >
                  <span>Register Your Home</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            <div
              style={{ transitionDelay: '100ms' }}
              className="reveal-fade-up telemetry-card rounded-2xl p-6 sm:p-8 shadow-glass-md flex flex-col justify-between space-y-6"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">For Disaster Authorities</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Monitor regional inundation risk, prioritize elderly or wheelchair-dependent households, and dispatch rescue units cleanly.
                </p>
                <div className="space-y-2 pt-1">
                  {[
                    'Live ward-level risk & evacuation telemetry',
                    'Real-time shelter capacity & medical readiness',
                    'Prioritized SOS queue with disability flags',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2.5 text-xs font-mono text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Link
                  to="/login"
                  className="btn-telemetry inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#091526] hover:bg-[#0e223d] border border-sky-400/25 text-white text-xs font-mono font-bold group"
                >
                  <span>Open Authority Console</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#38BDF8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Uniform Dark 4-Column Telemetry Footer */}
      <footer className="bg-[#040914] text-slate-400 py-12 px-4 sm:px-6 lg:px-8 mt-auto border-t border-sky-400/15">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
            <div className="space-y-3">
              <BrandLogo size="sm" />
              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                Household-centric flood and cyclone alerting, risk assessment, and accessible evacuation guidance.
              </p>
            </div>
            <div>
              <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Residents</div>
              <ul className="space-y-2 text-xs text-slate-400 font-mono">
                <li>
                  <Link to="/register" className="hover:text-[#00E5D4] transition-colors">
                    Household Registration
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#00E5D4] transition-colors">
                    Resident Sign In
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Authorities</div>
              <ul className="space-y-2 text-xs text-slate-400 font-mono">
                <li>
                  <Link to="/login" className="hover:text-[#00E5D4] transition-colors">
                    Authority Console
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#00E5D4] transition-colors">
                    SOS Dispatch
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">Operations</div>
              <ul className="space-y-2 text-xs text-slate-400 font-mono">
                <li className="flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>Offline SMS Gateway Ready</span>
                </li>
                <li className="text-[11px] text-slate-500 pt-1">
                  Simulated scenarios are sample data and do not replace official government warnings.
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-sky-400/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-slate-500">
            <div>&copy; {CURRENT_YEAR} OCTUS Disaster Intelligence.</div>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => scrollToSection('overview')} className="hover:text-[#00E5D4] cursor-pointer">
                Top
              </button>
              <Link to="/login" className="hover:text-[#00E5D4]">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
