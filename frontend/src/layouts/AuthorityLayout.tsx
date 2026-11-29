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

const AUTHORITY_NAV = [
  { label: 'Command Overview', path: '/authority', icon: LayoutDashboard },
  { label: 'Regional Monitoring', path: '/authority/monitoring', icon: Radio },
  { label: 'Registered Households', path: '/authority/households', icon: Users },
  { label: 'Affected Households', path: '/authority/affected', icon: AlertTriangle },
  { label: 'SOS Management', path: '/authority/sos', icon: Siren },
  { label: 'Shelter Monitoring', path: '/authority/shelters', icon: Building2 },
  { label: 'Evacuation Status', path: '/authority/evacuations', icon: Navigation },
];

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
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      <header className="lg:hidden bg-navy-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-amber-warning" />
          <span className="font-bold text-sm tracking-wide">KAVAL AUTHORITY</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg bg-navy-800 text-slate-200"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-50 flex' : 'hidden'
        } lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-navy-900 text-slate-100 border-r border-navy-800`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-5 py-5 border-b border-navy-800 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-amber-warning" />
              </div>
              <div>
                <div className="font-bold text-white tracking-wide text-base">KAVAL</div>
                <div className="text-[11px] text-amber-300 uppercase tracking-wider">Authority Command</div>
              </div>
            </Link>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {AUTHORITY_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.path || (item.path === '/authority/sos' && pathname.startsWith('/authority/sos/'));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-navy-700 text-white border-l-4 border-teal-bright'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-navy-800 space-y-2">
            <div className="text-xs text-slate-400 truncate">Officer: {user?.name || 'Authority'}</div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 text-sm font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-30">
          <div>
            <h1 className="text-base font-semibold text-navy-900">
              {AUTHORITY_NAV.find((n) => n.path === pathname)?.label || 'Authority Emergency Operations'}
            </h1>
            <p className="text-xs text-slate-500">
              District Disaster Management Coordination &amp; SOS Dispatch Console
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
              Prototype Demo Environment
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
