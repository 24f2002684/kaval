import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, MapPin, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { RiskBadge } from '../../components/RiskBadge';
import { Household } from '../../types';

export const RegistrationConfirmationPage: React.FC = () => {
  const navigate = useNavigate();
  const { household: ctxHousehold } = useAuth();
  const raw = sessionStorage.getItem('kaval_confirmed_household');
  const household: Household | null = ctxHousehold || (raw ? JSON.parse(raw) : null);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Registration Complete
            </span>
            <h1 className="text-2xl font-bold text-navy-900">Household Profile Activated</h1>
          </div>
        </div>

        {household && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Registration ID</div>
                <div className="font-mono font-bold text-navy-900 text-base">{household.registrationId}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Household Head</div>
                <div className="font-semibold text-navy-900">{household.headName}</div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-deep mt-0.5 shrink-0" />
                <div className="text-xs text-slate-700">
                  {household.address.houseNumber}, {household.address.street}, {household.address.locality}, {household.address.city}
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Users className="w-4 h-4 text-teal-deep shrink-0" />
                <span>
                  {household.registeredMemberCount} registered • {household.currentOccupantCount} current occupants
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Initial Geographical Risk Assessment
                </span>
                <RiskBadge stage={household.currentRiskStage} compact />
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {household.geographicalAssessment.riskSummary}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            onClick={() => navigate('/household/geography')}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-navy-900 text-sm font-semibold hover:bg-slate-50"
          >
            View Geographical Assessment
          </button>
          <button
            onClick={() => navigate('/household')}
            className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold flex items-center gap-2"
          >
            <span>Open Household Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
