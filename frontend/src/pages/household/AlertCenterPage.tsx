import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, RefreshCw, CheckCircle2, ArrowRight, Info } from 'lucide-react';
import { api } from '../../services/api';
import { AlertItem } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';

export const AlertCenterPage: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [generating, setGenerating] = useState(false);

  const loadAlerts = () => {
    api.get<{ alerts: AlertItem[] }>('/alerts').then((r) => setAlerts(r.alerts)).catch(() => {});
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await api.post('/alerts/generate');
      loadAlerts();
    } finally {
      setGenerating(false);
    }
  };

  const handleAck = async (id: string) => {
    await api.patch(`/alerts/${id}/acknowledge`);
    loadAlerts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Personalized &amp; Explainable Alert Center</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Every alert explains what is happening, why your household received it, and what action to take.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/household/alerts/history"
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            View Full History
          </Link>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>{generating ? 'Evaluating...' : 'Run Live Household Check'}</span>
          </button>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-2 text-xs text-slate-700">
        <Info className="w-4 h-4 text-navy-900 shrink-0" />
        <span>
          Green, Yellow, Orange, and Red are KAVAL operational stages (sample/demo alerts) and supplement—not replace—official government advisories.
        </span>
      </div>

      <div className="space-y-4">
        {alerts.map((alert) => (
          <div key={alert._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge stage={alert.stage} />
                  {alert.isSimulatedDemo && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                      Demo Simulation
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-navy-900 pt-1">{alert.title}</h3>
              </div>
              <span className="text-xs text-slate-500">
                Updated: {new Date(alert.issuedAt).toLocaleString()}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">What is happening</div>
                <p className="text-slate-800 mt-1">{alert.whatIsHappening}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">Where is the hazard</div>
                <p className="text-slate-800 mt-1">{alert.hazardLocation}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">Why your household received this</div>
                <p className="text-slate-800 mt-1">{alert.whyReceiving}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">Potential impact on your home</div>
                <p className="text-slate-800 mt-1">{alert.potentialImpact}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  What You Should Do {alert.evacuationRecommended ? '• Evacuation Recommended' : ''}
                </div>
                <p className="text-sm text-navy-900 mt-1">{alert.recommendedAction}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {alert.status === 'active' ? (
                  <button
                    onClick={() => handleAck(alert._id)}
                    className="px-4 py-2 rounded-lg bg-teal-deep hover:bg-navy-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Acknowledge</span>
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 font-medium capitalize">
                    {alert.status}
                  </span>
                )}
                {alert.evacuationRecommended && (
                  <Link
                    to="/household/evacuation"
                    className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-navy-900 text-xs font-bold flex items-center gap-1"
                  >
                    <span>Evacuation Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
            <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            No alerts found. Click &ldquo;Run Live Household Check&rdquo; above to evaluate current conditions.
          </div>
        )}
      </div>
    </div>
  );
};
