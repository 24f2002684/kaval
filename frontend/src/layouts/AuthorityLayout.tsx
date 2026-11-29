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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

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
    <div className="min-h-screen bg-slate-50 text-navy-900 flex flex-col lg:flex-row">
      <header className="lg:hidden bg-white text-navy-900 px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200 shadow-sm">
        <Link to="/">
          <BrandLogo subtitle="Authority" size="sm" />
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-50 flex' : 'hidden'
        } lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <Link to="/">
              <BrandLogo subtitle="Authority Command" />
            </Link>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {AUTHORITY_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.path ||
                (item.path === '/authority/sos' && pathname.startsWith('/authority/sos/'));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-teal-50 text-teal-800 border border-teal-200 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : ''}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-200 space-y-2 bg-slate-50/70">
            <div className="text-xs text-slate-500 truncate">Officer: {user?.name || 'Authority'}</div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-navy-900 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between bg-white/95 backdrop-blur border-b border-slate-200 px-8 py-4 sticky top-0 z-30">
          <div>
            <h1 className="text-base font-bold text-navy-900">
              {AUTHORITY_NAV.find((n) => n.path === pathname)?.label || 'Authority Emergency Operations'}
            </h1>
            <p className="text-xs text-slate-500">
              District Disaster Management Coordination &amp; SOS Dispatch
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
            Prototype Demo Environment
          </span>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
