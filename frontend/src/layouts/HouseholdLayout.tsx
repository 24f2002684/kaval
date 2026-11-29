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
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/RiskBadge';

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
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-navy-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b border-navy-700">
        <div className="flex items-center gap-2.5">
          <Shield className="w-6 h-6 text-teal-bright" />
          <div>
            <span className="font-bold tracking-wide text-sm">KAVAL</span>
            <span className="block text-[10px] text-slate-300 uppercase tracking-wider">Household Portal</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/household/sos"
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
          >
            <Siren className="w-4 h-4" />
            SOS
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-navy-800 text-slate-200"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-50 flex' : 'hidden'
        } lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-navy-900 text-slate-100 border-r border-navy-800`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-5 py-5 border-b border-navy-800 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-deep/20 border border-teal-bright/40 flex items-center justify-center">
                <Shield className="w-5 h-5 text-teal-bright" />
              </div>
              <div>
                <div className="font-bold text-white tracking-wide text-base">KAVAL</div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider">Resident Safety</div>
              </div>
            </Link>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          {household && (
            <div className="px-4 py-3 mx-3 mt-3 rounded-xl bg-navy-800/80 border border-navy-700">
              <div className="text-xs text-slate-400">Registered Household</div>
              <div className="text-sm font-semibold text-white truncate">{household.headName}</div>
              <div className="text-xs text-slate-300 mt-0.5">{household.registrationId}</div>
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
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-teal-deep text-white'
                      : isSos
                        ? 'text-red-300 hover:bg-red-950/60 hover:text-red-200'
                        : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-navy-800 space-y-2">
            <div className="text-xs text-slate-400 truncate">Signed in as {user?.name || 'Resident'}</div>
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

      {/* Main Content */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-30">
          <div>
            <h1 className="text-base font-semibold text-navy-900">
              {HOUSEHOLD_NAV.find((n) => n.path === pathname)?.label || 'Household Portal'}
            </h1>
            <p className="text-xs text-slate-500">
              {household
                ? `${household.address.locality}, ${household.address.city} — ${household.currentOccupantCount} current occupants`
                : 'Household-level flood & cyclone intelligence'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {household && <RiskBadge stage={household.currentRiskStage} />}
            <Link
              to="/household/sos"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors"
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
