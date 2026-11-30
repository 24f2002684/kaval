import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, CheckCircle2, ArrowRight, Info } from 'lucide-react';
import { api } from '../../services/api';
import { AlertItem } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

export const AlertCenterPage: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadAlerts = () => {
    return api
      .get<{ alerts: AlertItem[] }>('/alerts?activeOnly=true')
      .then((r) => setAlerts(r.alerts))
      .catch(() => {})
      .finally(() => setLoading(false));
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

  if (loading) {
    return (
      <LoadingState
        variant="alerts"
        message="Synchronizing Live Alert Feed..."
        subtext="Evaluating real-time Open-Meteo rainfall, GloFAS river discharge & structural risk"
      />
    );
  }

  return (
    <div className="space-y-6 animate-page-switch stagger-enter">
      {/* Header Controller Bar */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex flex-wrap items-center justify-between gap-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Personalized &amp; Explainable Alert Center</h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Every alert delivers deterministic rationale: what, where, why your home is affected, and exact next steps.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/household/alerts/history"
            className="btn-telemetry px-4 py-2 rounded-xl border border-sky-400/20 text-xs font-mono font-semibold text-white hover:bg-[#060E1C] hover:border-sky-400/40 cursor-pointer"
          >
            Full Alert Log
          </Link>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="btn-telemetry px-4 py-2 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-2 shadow-[0_0_18px_rgba(0,112,255,0.4)] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>{generating ? 'Evaluating Mesh...' : 'Run Household Risk Check'}</span>
          </button>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-400/20 flex items-center gap-2.5 text-xs font-mono text-sky-200">
        <Info className="w-4 h-4 text-[#00E5D4] shrink-0" />
        <span>
          Green, Yellow, Orange, and Red denote OCTUS operational telemetry stages and complement official IMD / NDMA state warnings.
        </span>
      </div>

      {/* Alert Cards with Specular Rims */}
      <div className="space-y-4">
        {alerts.map((alert) => (
          <div key={alert._id} className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sky-400/15 pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RiskBadge stage={alert.stage} />
                  {alert.isSimulatedDemo && (
                    <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 font-semibold">
                      Telemetry Stream
                    </span>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white pt-1">{alert.title}</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Issued: {new Date(alert.issuedAt).toLocaleString()}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 rounded-xl bg-[#060E1C]/90 border border-sky-400/15">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">What is happening</div>
                <p className="text-slate-100 font-sans text-sm mt-1">{alert.whatIsHappening}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#060E1C]/90 border border-sky-400/15">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Where is the hazard</div>
                <p className="text-slate-100 font-sans text-sm mt-1">{alert.hazardLocation}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#060E1C]/90 border border-sky-400/15">
                <div className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Why your household received this</div>
                <p className="text-slate-100 font-sans text-sm mt-1">{alert.whyReceiving}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#060E1C]/90 border border-sky-400/15">
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Potential impact on your home</div>
                <p className="text-slate-100 font-sans text-sm mt-1">{alert.potentialImpact}</p>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-r from-sky-500/15 via-[#0070FF]/10 to-[#0070FF]/5 border border-sky-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                  Recommended Resident Action {alert.evacuationRecommended ? '• Evacuation Advised' : ''}
                </div>
                <p className="text-sm text-white font-medium mt-1">{alert.recommendedAction}</p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {alert.status === 'active' ? (
                  <button
                    onClick={() => handleAck(alert._id)}
                    className="btn-telemetry px-4 py-2 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_14px_rgba(0,112,255,0.4)] cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Acknowledge</span>
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-[#060E1C] border border-sky-400/20 text-xs font-mono text-emerald-400 capitalize">
                    {alert.status}
                  </span>
                )}
                {alert.evacuationRecommended && (
                  <Link
                    to="/household/evacuation"
                    className="btn-telemetry px-4 py-2 rounded-xl bg-[#060E1C] border border-sky-400/30 hover:border-sky-400/60 text-white text-xs font-mono font-bold flex items-center gap-1.5"
                  >
                    <span>Evac Directions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
