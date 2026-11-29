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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/RiskBadge';
import { BrandLogo } from '../components/BrandLogo';

const HOUSEHOLD_NAV = [
  { label: 'Overview', path: '/household', icon: LayoutDashboard },
  { label: 'Household Profile', path: '/household/profile', icon: UserCheck },
  { label: 'Geographical Risk', path: '/household/geography', icon: MapPin },
  { label: 'Historical Disasters', path: '/household/history', icon: History },
  { label: 'Live Monitoring', path: '/household/monitoring', icon: Activity },
  { label: 'Alert Center', path: '/household/alerts', icon: Bell },
  { label: 'Alert History', path: '/household/alerts/history', icon: Clock },
  { label: 'SMS Assistant', path: '/household/sms', icon: MessageSquare },
  { label: 'Evacuation Center', path: '/household/evacuation', icon: Navigation },
  { label: 'Shelters & Suitability', path: '/household/shelters', icon: Building2 },
  { label: 'Evacuation Directions', path: '/household/directions', icon: Route },
  { label: 'Emergency SOS', path: '/household/sos', icon: Siren },
  { label: 'Safety Monitoring', path: '/household/safety', icon: ShieldCheck },
  { label: 'Settings', path: '/household/settings', icon: Settings },
];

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
    <div className="min-h-screen bg-slate-50 text-navy-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-white text-navy-900 px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200 shadow-sm">
        <Link to="/">
          <BrandLogo subtitle="Household" size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/household/sos"
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Siren className="w-4 h-4" />
            <span>SOS</span>
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Light SaaS Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-50 flex' : 'hidden'
        } lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <Link to="/">
              <BrandLogo subtitle="Resident Safety" />
            </Link>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          {household && (
            <div className="px-4 py-3 mx-3 mt-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500">Registered Household</div>
              <div className="text-sm font-bold text-navy-900 truncate">{household.headName}</div>
              <div className="text-xs font-mono text-slate-500 mt-0.5">{household.registrationId}</div>
              <div className="mt-2">
                <RiskBadge stage={household.currentRiskStage} compact />
              </div>
            </div>
          )}

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {HOUSEHOLD_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.path;
              const isSos = item.path === '/household/sos';
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-teal-50 text-teal-800 border border-teal-200 shadow-xs'
                      : isSos
                        ? 'text-red-700 hover:bg-red-50'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-200 space-y-2 bg-slate-50/70">
            <div className="text-xs text-slate-500 truncate">Signed in as {user?.name || 'Resident'}</div>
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

      {/* Main Content */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between bg-white/95 backdrop-blur border-b border-slate-200 px-8 py-4 sticky top-0 z-30">
          <div>
            <h1 className="text-base font-bold text-navy-900">
              {HOUSEHOLD_NAV.find((n) => n.path === pathname)?.label || 'Household Portal'}
            </h1>
            <p className="text-xs text-slate-500">
              {household
                ? `${household.address.locality}, ${household.address.city} — ${household.currentOccupantCount} occupants`
                : 'Household-level flood & cyclone intelligence'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {household && <RiskBadge stage={household.currentRiskStage} />}
            <Link
              to="/household/sos"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors"
            >
              <Siren className="w-4 h-4" />
              <span>Emergency SOS</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
