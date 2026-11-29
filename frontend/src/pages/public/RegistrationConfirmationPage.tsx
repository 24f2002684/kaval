import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, MapPin, Users, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { RiskBadge } from '../../components/RiskBadge';
import { Household } from '../../types';

export const RegistrationConfirmationPage: React.FC = () => {
  const navigate = useNavigate();
  const { household: ctxHousehold } = useAuth();
  const raw = sessionStorage.getItem('octus_confirmed_household') || sessionStorage.getItem('kaval_confirmed_household');
  const household: Household | null = ctxHousehold || (raw ? JSON.parse(raw) : null);

  return (
    <div className="min-h-screen bg-[#040914] bg-telemetry-grid bg-radial-telemetry py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center selection:bg-[#0070FF] selection:text-white">
      <div className="max-w-2xl w-full telemetry-card rounded-2xl p-8 sm:p-9 shadow-glass-lg space-y-6 animate-page-switch">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex items-center gap-3.5 border-b border-sky-400/15 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
              Registration Complete &bull; Node Activated
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight">Household Profile Online</h1>
          </div>
        </div>

        {household && (
          <div className="space-y-4 font-mono text-xs">
            <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#060E1C] border border-sky-400/15">
              <div>
                <div className="text-slate-400">Registration ID</div>
                <div className="font-bold text-[#00E5D4] text-base mt-0.5">{household.registrationId}</div>
              </div>
              <div>
                <div className="text-slate-400">Household Head</div>
                <div className="font-sans font-bold text-white text-base mt-0.5">{household.headName}</div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                <div className="text-slate-200">
                  {household.address.houseNumber}, {household.address.street}, {household.address.locality}, {household.address.city}
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Users className="w-4 h-4 text-sky-400 shrink-0" />
                <span>
                  {household.registeredMemberCount} registered &bull; {household.currentOccupantCount} occupants
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-sky-400/15 bg-[#060E1C]/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  Initial Geographical Risk Classification
                </span>
                <RiskBadge stage={household.currentRiskStage} compact />
              </div>
              <p className="text-sm font-sans text-slate-200 leading-relaxed">
                {household.geographicalAssessment.riskSummary}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            onClick={() => navigate('/household/geography')}
            className="btn-telemetry px-4 py-2.5 rounded-xl border border-sky-400/20 text-white text-xs font-mono font-bold hover:bg-[#060E1C] cursor-pointer"
          >
            Geographical Assessment
          </button>
          <button
            onClick={() => navigate('/household')}
            className="btn-telemetry px-6 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(0,112,255,0.45)] cursor-pointer"
          >
            <span>Open Resident Portal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
