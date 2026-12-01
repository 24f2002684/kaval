import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Info, Wind, CloudRain, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LoadingState } from '../../components/LoadingState';

interface DocumentedDisaster {
  year?: number;
  event: string;
  type: string;
  severity: string;
  date: string;
  regionScope: string;
  documentedNote: string;
  sourceRef: string;
}

interface HistoricalEvent {
  year: number;
  event: string;
  type: string;
  severity: string;
  peakRainfallMm: number;
  maxWindKmh: number;
  maxWindGustKmh?: number;
  peakDate?: string;
  localImpact: string;
  documentedDisaster?: DocumentedDisaster | null;
}

interface HistoricalMetadata {
  period: string;
  dataset: string;
  spatialResolution: string;
  nearestGridLocation: string;
  disasterReference: string;
  lastUpdated: string;
}

export const HistoricalDisasterPage: React.FC = () => {
  const { household } = useAuth();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [documentedDisasters, setDocumentedDisasters] = useState<DocumentedDisaster[]>([]);
  const [metadata, setMetadata] = useState<HistoricalMetadata | null>(null);
  const [note, setNote] = useState('');
  const [exposedYears, setExposedYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<'peakRainfallMm' | 'maxWindKmh' | 'maxWindGustKmh'>('peakRainfallMm');
  const [typeFilter, setTypeFilter] = useState<'all' | 'flood' | 'cyclone'>('all');

  useEffect(() => {
    if (!household) return;
    setLoading(true);
    api
      .get<{
        events: HistoricalEvent[];
        documentedDisasters?: DocumentedDisaster[];
        metadata?: HistoricalMetadata;
        note: string;
        householdExposedYears: number[];
      }>(`/households/${household._id}/historical-disasters`)
      .then((res) => {
        setEvents(res.events || []);
        setDocumentedDisasters(res.documentedDisasters || []);
        setMetadata(res.metadata || null);
        setNote(res.note);
        setExposedYears(res.householdExposedYears || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [household?._id, household?.coordinates?.lat, household?.coordinates?.lng]);

  if (!household || loading) {
    return (
      <LoadingState
        variant="chart"
        message="Analyzing 10-Year Historical Archive..."
        subtext="Querying Open-Meteo ERA5 reanalysis & IMD/NDMA regional disaster records"
      />
    );
  }

  const filteredEvents =
    typeFilter === 'all' ? events : events.filter((e) => e.type === typeFilter);

  const metricTitle =
    metric === 'peakRainfallMm'
      ? 'Model-Derived Daily Max Rainfall (mm)'
      : metric === 'maxWindKmh'
        ? 'Model-Derived Max Sustained Wind Speed (km/h)'
        : 'Model-Derived Max Wind Gusts (km/h)';

  return (
    <div className="space-y-6 animate-page-switch stagger-enter">
      {/* Information Banner with Dataset Provenance & Resolution Disclosure */}
      <div className="telemetry-card p-4 rounded-2xl border border-sky-400/25 bg-gradient-to-r from-sky-500/15 via-[#081527] to-[#081527] flex items-start gap-3.5 text-sm text-sky-200">
        <div className="p-2 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300 shrink-0 mt-0.5">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <div className="font-bold text-white flex flex-wrap items-center gap-2">
            <span>10-Year Historical Weather &amp; Disaster Assessment (2016–2025)</span>
            <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-sky-400/20 text-sky-300 font-semibold border border-sky-400/30">
              ERA5 (~25 km Grid) + IMD/NDMA Records
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {note ||
              'Historical weather analysis based on Open-Meteo ERA5 reanalysis data for the nearest model grid location. Documented regional disaster incidents are cross-referenced separately with official IMD, NDMA, and State Disaster Management records.'}
          </p>
          {metadata && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] font-mono text-slate-400">
              <span>Period: <strong className="text-slate-200">{metadata.period}</strong></span>
              <span>Model Grid: <strong className="text-slate-200">{metadata.nearestGridLocation}</strong> ({metadata.spatialResolution})</span>
              <span>Updated: <strong className="text-slate-200">{new Date(metadata.lastUpdated).toLocaleDateString()}</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Section 1: Documented Regional Disasters (Official Records) */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Documented Regional Disaster Incidents (IMD / NDMA / State Records)</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Officially recorded events intersecting your region
          </span>
        </div>

        {documentedDisasters.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#060E1C]/80 border border-sky-400/15 text-xs text-slate-300">
            No major regional cyclone or flood incident matched in the IMD/NDMA reference catalogue for your coordinates during 2016–2025. Check the model-derived weather observations below for localized heavy rain days.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {documentedDisasters.map((doc, idx) => (
              <div
                key={`${doc.year}-${idx}`}
                className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white px-2 py-0.5 rounded bg-[#0F223D] border border-rose-400/30">
                      {doc.year}
                    </span>
                    <span className="font-bold text-sm text-white">{doc.event}</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/30">
                    {doc.type} • {doc.severity}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-sky-300">
                  Date: {doc.date} • Scope: {doc.regionScope}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{doc.documentedNote}</p>
                <div className="text-[10px] font-mono text-slate-400">
                  Source: {doc.sourceRef}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Model-Derived Weather Chart */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-6">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse shadow-[0_0_8px_#00E5D4]" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                {metricTitle} (2016–2025)
              </h2>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Open-Meteo ERA5 ~25 km nearest grid cell values (not direct household gauge measurements).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Metric Selector Buttons */}
            <div className="flex rounded-xl bg-[#060E1C] p-1 border border-sky-400/20 shadow-inner">
              <button
                type="button"
                onClick={() => setMetric('peakRainfallMm')}
                className={`btn-telemetry flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  metric === 'peakRainfallMm'
                    ? 'bg-[#0070FF] text-white shadow-[0_0_16px_rgba(0,112,255,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CloudRain className="w-3.5 h-3.5" />
                <span>Daily Max Rain</span>
              </button>
              <button
                type="button"
                onClick={() => setMetric('maxWindKmh')}
                className={`btn-telemetry flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  metric === 'maxWindKmh'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                <span>Wind Speed</span>
              </button>
              <button
                type="button"
                onClick={() => setMetric('maxWindGustKmh')}
                className={`btn-telemetry flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  metric === 'maxWindGustKmh'
                    ? 'bg-orange-500 text-slate-950 font-bold shadow-[0_0_16px_rgba(249,115,22,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Wind Gusts</span>
              </button>
            </div>

            {/* Filter Buttons */}
            <div className="flex rounded-xl bg-[#060E1C] p-1 border border-sky-400/20 shadow-inner">
              {(['all', 'flood', 'cyclone'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`btn-telemetry px-3 py-1.5 rounded-lg text-xs font-mono font-semibold capitalize transition-all cursor-pointer ${
                    typeFilter === t
                      ? 'bg-[#00E5D4]/20 text-[#00E5D4] border border-[#00E5D4]/40 shadow-[0_0_12px_rgba(0,229,212,0.3)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              key={`chart-${metric}-${typeFilter}`}
              data={filteredEvents}
              margin={{ top: 15, right: 15, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="rainBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5D4" stopOpacity={1} />
                  <stop offset="60%" stopColor="#0EA5E9" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#0070FF" stopOpacity={0.65} />
                </linearGradient>
                <linearGradient id="exposedBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FB7185" stopOpacity={1} />
                  <stop offset="50%" stopColor="#F43F5E" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity={0.7} />
                </linearGradient>
                <linearGradient id="windBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity={1} />
                  <stop offset="60%" stopColor="#F59E0B" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#D97706" stopOpacity={0.65} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="rgba(56, 189, 248, 0.12)" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'monospace' }}
                axisLine={{ stroke: 'rgba(56, 189, 248, 0.2)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as HistoricalEvent;
                    const isExposed = exposedYears.includes(data.year);
                    return (
                      <div className="p-3.5 rounded-xl bg-[#060E1C]/95 backdrop-blur-xl border border-sky-400/40 text-white shadow-glass-md font-sans max-w-xs">
                        <div className="flex items-center justify-between gap-3 border-b border-sky-400/15 pb-1.5 mb-2">
                          <span className="font-mono text-xs text-sky-400 font-bold">{data.year}</span>
                          <span className="font-bold text-xs text-white truncate">{data.event}</span>
                        </div>
                        <div className="space-y-1 font-mono text-xs">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Model Daily Max Rain:</span>
                            <span className="text-[#00E5D4] font-bold">{data.peakRainfallMm} mm</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Max Wind Speed:</span>
                            <span className="text-amber-400 font-bold">{data.maxWindKmh} km/h</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Max Wind Gusts:</span>
                            <span className="text-orange-400 font-bold">{data.maxWindGustKmh ?? data.maxWindKmh} km/h</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Documented Disaster:</span>
                            <span className={isExposed ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                              {data.documentedDisaster ? data.documentedDisaster.type.toUpperCase() : 'None Matched'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey={metric}
                name={metricTitle}
                radius={[8, 8, 2, 2]}
                isAnimationActive={true}
                animationDuration={1100}
                animationEasing="ease-out"
              >
                {filteredEvents.map((entry) => {
                  const isExposed = exposedYears.includes(entry.year);
                  const fillUrl =
                    metric !== 'peakRainfallMm'
                      ? 'url(#windBarGrad)'
                      : isExposed
                        ? 'url(#exposedBarGrad)'
                        : 'url(#rainBarGrad)';
                  return <Cell key={entry.year} fill={fillUrl} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 border-t border-sky-400/15 text-xs font-mono text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-[#00E5D4] to-[#0070FF]" />
            <span>ERA5 Model Grid Observation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-[#FB7185] to-[#E11D48]" />
            <span>Year With Documented Regional Disaster</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-[#FDE047] to-[#D97706]" />
            <span>Wind Speed / Gust Telemetry</span>
          </div>
        </div>
      </div>

      {/* Section 3: Year-by-Year Weather & Incident Breakdown */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <span>10-Year Weather Observations &amp; Cross-Referenced Incidents (2016–2025)</span>
        </h3>
        <div className="space-y-3">
          {filteredEvents.map((ev) => {
            const exposed = exposedYears.includes(ev.year);
            return (
              <div
                key={ev.year}
                className={`p-4 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 ${
                  exposed
                    ? 'bg-red-500/10 border-red-500/35 shadow-[0_0_16px_rgba(239,68,68,0.12)]'
                    : 'bg-[#060E1C]/80 border-sky-400/15 hover:border-sky-400/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-white px-2.5 py-0.5 rounded-lg bg-[#0F223D] border border-sky-400/30">
                      {ev.year}
                    </span>
                    <span className="font-bold text-sm text-slate-100">{ev.event}</span>
                    <span
                      className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                        ev.documentedDisaster
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {ev.documentedDisaster ? `Documented ${ev.documentedDisaster.type}` : 'ERA5 Observation'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                    <span className="text-[#00E5D4]">{ev.peakRainfallMm} mm/day (model)</span>
                    <span className="text-amber-400">{ev.maxWindKmh} km/h wind</span>
                    <span className="text-orange-400">{ev.maxWindGustKmh ?? ev.maxWindKmh} km/h gusts</span>
                  </div>
                </div>
                <div className="text-xs text-slate-300 mt-2 leading-relaxed">{ev.localImpact}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
