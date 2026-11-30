import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  MapPin,
  History,
  Activity,
  Bell,
  Clock,
  MessageSquare,
  Navigation,
  Building2,
  Route,
  Siren,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Radio,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/RiskBadge';
import { BrandLogo } from '../components/BrandLogo';

const HOUSEHOLD_GROUPS = [
  {
    title: 'Overview & Profile',
    dotClass: 'bg-sky-400',
    titleClass: 'text-sky-400',
    activeClass: 'bg-gradient-to-r from-sky-500/20 to-sky-600/10 text-white border-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.22)] scale-[1.02]',
    iconActiveClass: 'text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]',
    items: [
      { label: 'Overview', path: '/household', icon: LayoutDashboard },
      { label: 'Household Profile', path: '/household/profile', icon: UserCheck },
      { label: 'Geographical Risk', path: '/household/geography', icon: MapPin },
      { label: 'Historical Disasters', path: '/household/history', icon: History },
    ],
  },
  {
    title: 'Monitoring & Alerts',
    dotClass: 'bg-amber-400',
    titleClass: 'text-amber-400',
    activeClass: 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-white border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.22)] scale-[1.02]',
    iconActiveClass: 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]',
    items: [
      { label: 'Live Monitoring', path: '/household/monitoring', icon: Activity },
      { label: 'Alert Center', path: '/household/alerts', icon: Bell },
      { label: 'Alert History', path: '/household/alerts/history', icon: Clock },
      { label: 'SMS Assistant', path: '/household/sms', icon: MessageSquare },
    ],
  },
  {
    title: 'Evacuation & Aid',
    dotClass: 'bg-emerald-400',
    titleClass: 'text-emerald-400',
    activeClass: 'bg-gradient-to-r from-emerald-500/20 to-emerald-600/10 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.22)] scale-[1.02]',
    iconActiveClass: 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]',
    items: [
      { label: 'Evacuation Center', path: '/household/evacuation', icon: Navigation },
      { label: 'Shelters & Suitability', path: '/household/shelters', icon: Building2 },
      { label: 'Evacuation Directions', path: '/household/directions', icon: Route },
      { label: 'Emergency SOS', path: '/household/sos', icon: Siren },
      { label: 'Safety Monitoring', path: '/household/safety', icon: ShieldCheck },
    ],
  },
  {
    title: 'Preferences',
    dotClass: 'bg-violet-400',
    titleClass: 'text-violet-400',
    activeClass: 'bg-gradient-to-r from-violet-500/20 to-violet-600/10 text-white border-violet-400/50 shadow-[0_0_20px_rgba(167,139,250,0.22)] scale-[1.02]',
    iconActiveClass: 'text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.6)]',
    items: [{ label: 'Settings', path: '/household/settings', icon: Settings }],
  },
];

const ALL_ITEMS = HOUSEHOLD_GROUPS.flatMap((g) => g.items);

export const HouseholdLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, household, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#040914] bg-telemetry-grid bg-radial-telemetry text-slate-100 flex flex-col lg:flex-row relative selection:bg-[#0070FF] selection:text-white">
      {/* Mobile Header */}
      <header className="lg:hidden glass-nav px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link to="/">
          <BrandLogo subtitle="Household Safety" size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/household/sos"
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-[0_0_14px_rgba(220,38,38,0.4)]"
          >
            <Siren className="w-4 h-4 animate-pulse" />
            <span>SOS</span>
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl bg-[#0b172a] border border-sky-400/20 text-slate-200"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* CarbonIQ Glassmorphic Grouped Dark Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-50 flex' : 'hidden'
        } lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 glass-sidebar z-40 transition-all`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          {/* Logo Header with Increased Size and Specular Depth */}
          <div className="px-6 py-5 border-b border-sky-400/15 flex items-center justify-between bg-gradient-to-b from-[#0a172c]/50 to-transparent">
            <Link to="/" className="transition-transform hover:scale-105 duration-200">
              <BrandLogo subtitle="Household Radar" size="sidebar" />
            </Link>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Household Specular Profile Widget */}
          {household && (
            <div className="px-4 py-3 mx-4 mt-4 rounded-2xl bg-[#091526]/85 border border-sky-400/20 shadow-glass-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/60 to-transparent" />
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span>Household</span>
                </span>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0070FF]/20 text-[#38BDF8] border border-sky-400/30">
                  {household.registrationId}
                </span>
              </div>
              <div className="text-sm font-bold text-white truncate mt-1">{household.headName}</div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <RiskBadge stage={household.currentRiskStage} compact />
                <span className="text-[11px] font-mono text-slate-400 capitalize">
                  {household.evacuationStatus.replace('_', ' ')}
                </span>
              </div>
            </div>
          )}

          {/* Navigation Items with Color-Group Highlighting */}
          <nav className="flex-1 px-3.5 py-4 space-y-4 overflow-y-auto">
            {HOUSEHOLD_GROUPS.map((group) => (
              <div key={group.title}>
                <div className="px-3 mb-1.5 flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${group.dotClass} shadow-[0_0_8px_currentColor]`} />
                  <span className={`text-[10px] font-bold uppercase tracking-[0.16em] ${group.titleClass}`}>
                    {group.title}
                  </span>
                </div>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.path;
                    const isSos = item.path === '/household/sos';
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold border transition-all duration-200 ${
                          active
                            ? group.activeClass
                            : isSos
                              ? 'border-transparent text-red-400 hover:bg-red-950/40 hover:border-red-500/30'
                              : 'border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 hover:border-white/[0.08] hover:translate-x-0.5'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                            active ? group.iconActiveClass : ''
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* User Signout Footer */}
          <div className="p-4 border-t border-sky-400/15 space-y-2.5 bg-[#040914]/80 backdrop-blur-md">
            <div className="text-xs text-slate-400 font-mono flex items-center justify-between">
              <span className="truncate">Resident: <strong className="text-slate-200 font-sans">{user?.name || 'Resident'}</strong></span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#091526] border border-sky-400/20 hover:border-sky-400/40 hover:bg-[#0d1f38] text-white text-xs font-semibold transition-all duration-200 shadow-sm cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-400" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 lg:pl-80 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between glass-nav px-8 py-4 sticky top-0 z-30">
          <div>
            <h1 className="text-base font-bold text-white flex items-center gap-2.5">
              <span>{ALL_ITEMS.find((n) => n.path === pathname)?.label || 'Household Portal'}</span>
              <span className="font-mono text-[10px] text-sky-400 font-semibold px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-400/30">
                ACTIVE RADAR
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              {household
                ? `${household.address.locality}, ${household.address.city} • ${household.currentOccupantCount} occupants`
                : 'Household-level flood & cyclone intelligence'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#081527] border border-sky-400/25 text-xs font-mono text-slate-300 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E5D4] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E5D4]"></span>
              </span>
              <span className="text-[10px] text-slate-400">Doppler:</span>
              <span className="text-[#00E5D4] font-semibold text-[11px]">Synced Live</span>
            </div>
            {household && <RiskBadge stage={household.currentRiskStage} />}
            <Link
              to="/household/sos"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:scale-105 active:scale-95 transition-all"
            >
              <Siren className="w-4 h-4 animate-pulse" />
              <span>Emergency SOS</span>
            </Link>
          </div>
        </header>

        <main key={pathname} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-page-switch stagger-enter">
          {children}
        </main>
      </div>
    </div>
  );
};
