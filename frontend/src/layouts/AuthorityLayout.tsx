import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Radio,
  Users,
  AlertTriangle,
  Siren,
  Building2,
  Navigation,
  LogOut,
  Menu,
  X,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

const AUTHORITY_GROUPS = [
  {
    title: 'Command & Telemetry',
    dotClass: 'bg-sky-400',
    titleClass: 'text-sky-400',
    activeClass: 'bg-gradient-to-r from-sky-500/20 to-sky-600/10 text-white border-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.22)] scale-[1.02]',
    iconActiveClass: 'text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]',
    items: [
      { label: 'Command Overview', path: '/authority', icon: LayoutDashboard },
      { label: 'Regional Monitoring', path: '/authority/monitoring', icon: Radio },
    ],
  },
  {
    title: 'Households',
    dotClass: 'bg-amber-400',
    titleClass: 'text-amber-400',
    activeClass: 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-white border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.22)] scale-[1.02]',
    iconActiveClass: 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]',
    items: [
      { label: 'Registered Households', path: '/authority/households', icon: Users },
      { label: 'Affected Households', path: '/authority/affected', icon: AlertTriangle },
    ],
  },
  {
    title: 'Response & Shelters',
    dotClass: 'bg-emerald-400',
    titleClass: 'text-emerald-400',
    activeClass: 'bg-gradient-to-r from-emerald-500/20 to-emerald-600/10 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.22)] scale-[1.02]',
    iconActiveClass: 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]',
    items: [
      { label: 'SOS Management', path: '/authority/sos', icon: Siren },
      { label: 'Shelter Monitoring', path: '/authority/shelters', icon: Building2 },
      { label: 'Evacuation Status', path: '/authority/evacuations', icon: Navigation },
    ],
  },
];

const ALL_ITEMS = AUTHORITY_GROUPS.flatMap((g) => g.items);

export const AuthorityLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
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
          <BrandLogo subtitle="Authority Command" size="sm" />
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl bg-[#0b172a] border border-sky-400/20 text-slate-200"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* CarbonIQ Glassmorphic Authority Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-50 flex' : 'hidden'
        } lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 glass-sidebar z-40`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-6 py-5 border-b border-sky-400/15 flex items-center justify-between bg-gradient-to-b from-[#0a172c]/50 to-transparent">
            <Link to="/" className="transition-transform hover:scale-105 duration-200">
              <BrandLogo subtitle="Command Console" size="sidebar" />
            </Link>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Operational Status Pill */}
          <div className="mx-4 mt-4 px-4 py-3 rounded-2xl bg-[#091526]/85 border border-sky-400/20 shadow-glass-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF] to-transparent" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-pulse" />
                <span>Station</span>
              </span>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                ONLINE
              </span>
            </div>
            <div className="text-sm font-bold text-white truncate mt-1">Disaster Management Room</div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">District EOC Node #04</div>
          </div>

          <nav className="flex-1 px-3.5 py-4 space-y-4 overflow-y-auto">
            {AUTHORITY_GROUPS.map((group) => (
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
                    const active =
                      pathname === item.path ||
                      (item.path === '/authority/sos' && pathname.startsWith('/authority/sos/'));
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold border transition-all duration-200 ${
                          active
                            ? group.activeClass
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

          <div className="p-4 border-t border-sky-400/15 space-y-2.5 bg-[#040914]/80 backdrop-blur-md">
            <div className="text-xs text-slate-400 font-mono truncate">
              Officer: <strong className="text-slate-200 font-sans">{user?.name || 'Authority'}</strong>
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
              <span>{ALL_ITEMS.find((n) => n.path === pathname)?.label || 'Authority Emergency Operations'}</span>
              <span className="font-mono text-[10px] text-sky-400 font-semibold px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-400/30">
                DISTRICT NODE
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              District Disaster Management Coordination &amp; SOS Dispatch
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#081527] border border-sky-400/25 text-xs font-mono text-slate-300 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <span className="text-[10px] text-slate-400">Grid:</span>
              <span className="text-emerald-400 font-semibold text-[11px]">Online</span>
            </div>
          </div>
        </header>

        <main key={pathname} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-page-switch stagger-enter">
          {children}
        </main>
      </div>
    </div>
  );
};
