import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  MapPin,
  CloudRain,
  Wind,
  Bell,
  Navigation,
  Siren,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { AlertItem, SimulationState } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const HouseholdOverviewPage: React.FC = () => {
  const { household } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [weather, setWeather] = useState<{ temperatureC: number; windSpeedKmh: number; precipitationMm: number } | null>(null);
  const [sim, setSim] = useState<SimulationState | null>(null);

  useEffect(() => {
    api.get<{ alerts: AlertItem[] }>('/alerts').then((r) => setAlerts(r.alerts)).catch(() => {});
    if (household) {
      api
        .get<{ weather: { temperatureC: number; windSpeedKmh: number; precipitationMm: number }; simulation: SimulationState }>(
          `/monitoring/live?lat=${household.coordinates.lat}&lng=${household.coordinates.lng}`
        )
        .then((r) => {
          setWeather(r.weather);
          setSim(r.simulation);
        })
        .catch(() => {});
    }
  }, [household?._id]);

  if (!household) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-slate-600">Loading household profile...</p>
      </div>
    );
  }

  const latestAlert = alerts[0];

  return (
    <div className="space-y-6">
      {/* Top Status Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-navy-900">{household.headName}&apos;s Household</h2>
            <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">
              {household.registrationId}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-deep shrink-0" />
            <span>
              {household.address.houseNumber}, {household.address.street}, {household.address.locality}, {household.address.city} - {household.address.pinCode}
            </span>
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
          <RiskBadge stage={household.currentRiskStage} />
          <span className="text-xs text-slate-500">
            Evacuation status: <strong className="text-navy-900 capitalize">{household.evacuationStatus.replace('_', ' ')}</strong>
          </span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Family &amp; Occupants</span>
            <Users className="w-4 h-4 text-teal-deep" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">
            {household.currentOccupantCount} <span className="text-sm font-normal text-slate-500">/ {household.registeredMemberCount} reg.</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {household.members.filter((m) => m.requiresAssistance).length} member(s) need assistance
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Rainfall Rate (Demo)</span>
            <CloudRain className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">
            {sim?.rainfallMmHr ?? weather?.precipitationMm ?? 0} <span className="text-sm font-normal text-slate-500">mm/hr</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Accumulated: {sim?.accumulatedRainfallMm ?? 0} mm
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Wind Speed (Demo)</span>
            <Wind className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">
            {sim?.windSpeedKmh ?? weather?.windSpeedKmh ?? 0} <span className="text-sm font-normal text-slate-500">km/h</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Live temp: {weather?.temperatureC ?? 28}°C
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Household Risk Score</span>
            <ShieldCheck className="w-4 h-4 text-navy-900" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">
            {household.riskScore} <span className="text-sm font-normal text-slate-500">/ 100</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Elevation: {household.geographicalAssessment.elevationMeters}m
          </div>
        </div>
      </div>

      {/* Active Alert & Geographical Summary */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-orange-600" />
                <span>Latest Personalized Alert</span>
              </h3>
              {latestAlert && <RiskBadge stage={latestAlert.stage} compact />}
            </div>
            {latestAlert ? (
              <div className="mt-3 space-y-2">
                <div className="font-semibold text-sm text-navy-900">{latestAlert.title}</div>
                <p className="text-sm text-slate-600 leading-relaxed">{latestAlert.whyReceiving}</p>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong>Recommended Action:</strong> {latestAlert.recommendedAction}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 mt-3">No active alerts at this moment.</p>
            )}
          </div>
          <Link
            to="/household/alerts"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-deep hover:underline"
          >
            <span>Open Personalized Alert Center</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-navy-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-deep" />
              <span>Geographical Risk Summary</span>
            </h3>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              {household.geographicalAssessment.riskSummary}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Nearest Drain</span>
                <strong className="text-navy-900">{household.geographicalAssessment.drainageDistanceMeters}m away</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Low-Lying Zone</span>
                <strong className="text-navy-900">{household.geographicalAssessment.isLowLying ? 'Yes' : 'No'}</strong>
              </div>
            </div>
          </div>
          <Link
            to="/household/geography"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-deep hover:underline"
          >
            <span>Explore Geographical Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          to="/household/evacuation"
          className="p-5 rounded-2xl bg-navy-900 text-white hover:bg-navy-800 transition-colors flex items-center justify-between"
        >
          <div>
            <div className="font-bold text-sm">Evacuation &amp; Shelters</div>
            <div className="text-xs text-slate-300 mt-1">Accessible shelter &amp; directions</div>
          </div>
          <Navigation className="w-5 h-5 text-teal-bright shrink-0" />
        </Link>
        <Link
          to="/household/sms"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-teal-deep transition-colors flex items-center justify-between"
        >
          <div>
            <div className="font-bold text-sm text-navy-900">SMS Assistant</div>
            <div className="text-xs text-slate-500 mt-1">Basic text Q&amp;A simulation</div>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-deep shrink-0" />
        </Link>
        <Link
          to="/household/sos"
          className="p-5 rounded-2xl bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center justify-between"
        >
          <div>
            <div className="font-bold text-sm">Raise Emergency SOS</div>
            <div className="text-xs text-red-100 mt-1">Request immediate rescue aid</div>
          </div>
          <Siren className="w-5 h-5 shrink-0" />
        </Link>
      </div>
    </div>
  );
};
