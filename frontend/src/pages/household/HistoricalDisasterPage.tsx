import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface HistoricalEvent {
  year: number;
  event: string;
  type: string;
  severity: string;
  peakRainfallMm: number;
  maxWindKmh: number;
  localImpact: string;
}

export const HistoricalDisasterPage: React.FC = () => {
  const { household } = useAuth();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [note, setNote] = useState('');
  const [exposedYears, setExposedYears] = useState<number[]>([]);

  useEffect(() => {
    if (!household) return;
    api
      .get<{ events: HistoricalEvent[]; note: string; householdExposedYears: number[] }>(
        `/households/${household._id}/historical-disasters`
      )
      .then((res) => {
        setEvents(res.events);
        setNote(res.note);
        setExposedYears(res.householdExposedYears || []);
      })
      .catch(() => {});
  }, [household?._id]);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-sm text-blue-900">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
        <div>
          <div className="font-semibold">10-Year Historical Disaster Analysis (2016–2025)</div>
          <p className="text-xs mt-0.5">{note || 'Absence of recorded past flooding at a specific house does not guarantee future safety during extreme weather.'}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-base font-bold text-navy-900 mb-4">Peak Event Rainfall (mm) Across Last 10 Years</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={events}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="peakRainfallMm" name="Peak Rainfall (mm)" fill="#0B1D2B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-base font-bold text-navy-900 mb-4">Regional &amp; Household Historical Incident Timeline</h3>
        <div className="space-y-4">
          {events.map((ev) => {
            const exposed = exposedYears.includes(ev.year);
            return (
              <div key={ev.year} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-navy-900 text-sm">{ev.year}</span>
                    <span className="font-bold text-sm text-navy-900">{ev.event}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 capitalize">{ev.type}</span>
                    {exposed && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-semibold">
                        Locality Exposed
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{ev.localImpact}</p>
                </div>
                <div className="text-xs text-slate-500 shrink-0 text-right">
                  <div>Severity: <strong className="text-navy-900">{ev.severity}</strong></div>
                  <div>{ev.peakRainfallMm} mm • {ev.maxWindKmh} km/h</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
