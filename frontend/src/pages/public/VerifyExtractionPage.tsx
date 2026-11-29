import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ArrowLeft, Plus, Trash2, Cpu, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { AuthLoadingOverlay } from '../../components/AuthLoadingOverlay';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FamilyMember, Household, User } from '../../types';

export const VerifyExtractionPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [cardNumber, setCardNumber] = useState('TN-CHN-0428-9914');
  const [headName, setHeadName] = useState('');
  const [addressText, setAddressText] = useState('');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [provider, setProvider] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loadingActive, setLoadingActive] = useState(false);

  useEffect(() => {
    const rawOcr = sessionStorage.getItem('octus_ocr_result') || sessionStorage.getItem('kaval_ocr_result');
    const rawDraft = sessionStorage.getItem('octus_onboarding_draft') || sessionStorage.getItem('kaval_onboarding_draft');
    const ocr = rawOcr ? JSON.parse(rawOcr) : null;
    const draft = rawDraft ? JSON.parse(rawDraft) : null;

    if (ocr?.extracted) {
      setCardNumber(ocr.extracted.cardNumber || 'TN-CHN-0428-9914');
      setHeadName(ocr.extracted.headName || draft?.headName || 'Meenakshi Sundaram');
      setAddressText(ocr.extracted.addressText || '');
      setProvider(ocr.extracted.provider || 'local-ocr');
      setNote(ocr.extracted.note || '');
      setMembers(
        (ocr.extracted.members || []).map((m: Partial<FamilyMember>) => ({
          name: m.name || '',
          age: m.age || 30,
          gender: m.gender || 'Other',
          relationship: m.relationship || 'Member',
          mobilityStatus: (m.age || 0) >= 65 ? 'slow_mobility' : 'independent',
          requiresAssistance: (m.age || 0) >= 65,
        }))
      );
    } else if (draft) {
      setHeadName(draft.headName);
      setMembers(draft.members || []);
    }
  }, []);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const rawDraft = sessionStorage.getItem('octus_onboarding_draft') || sessionStorage.getItem('kaval_onboarding_draft');
      const rawOcr = sessionStorage.getItem('octus_ocr_result') || sessionStorage.getItem('kaval_ocr_result');
      const draft = rawDraft ? JSON.parse(rawDraft) : {};
      const ocr = rawOcr ? JSON.parse(rawOcr) : {};

      const payload = {
        ...draft,
        headName,
        members,
        registeredMemberCount: members.length,
        currentOccupantCount: draft.currentOccupantCount ?? members.length,
        documentInfo: {
          documentType: 'Ration Card',
          cardNumber,
          fileName: ocr.fileName || 'ration_card.jpg',
          fileType: ocr.fileType || 'image/jpeg',
        },
      };

      setLoadingActive(true);
      const res = await api.post<{ token: string; user: User; household: Household }>(
        '/households/register-profile',
        payload
      );

      setSession(res.token, res.user, res.household);
      sessionStorage.setItem('octus_confirmed_household', JSON.stringify(res.household));
      sessionStorage.setItem('kaval_confirmed_household', JSON.stringify(res.household));
    } catch (err: unknown) {
      setLoadingActive(false);
      setError(err instanceof Error ? err.message : 'Failed to complete registration');
    } finally {
      setSubmitting(false);
    }
  };

  const onLoadingComplete = () => {
    setLoadingActive(false);
    navigate('/register/confirm');
  };

  return (
    <div className="min-h-screen bg-[#040914] bg-telemetry-grid bg-radial-telemetry py-10 px-4 sm:px-6 lg:px-8 selection:bg-[#0070FF] selection:text-white">
      <AuthLoadingOverlay
        isVisible={loadingActive}
        mode="signup"
        customTitle="Activating OCTUS Doorstep Node"
        onFinished={onLoadingComplete}
      />
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/register/document" className="transition-transform hover:scale-105 duration-200">
            <BrandLogo subtitle="Verify Extraction" size="sm" />
          </Link>
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#0070FF]/15 text-[#38BDF8] border border-sky-400/30">
            Step 3 of 4: Human-in-the-Loop Review
          </span>
        </div>

        <div className="telemetry-card p-4 rounded-xl border border-amber-400/30 bg-amber-500/10 flex items-start gap-3.5 text-xs font-mono text-amber-200 shadow-glass-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <div className="font-bold text-sm text-white">Please verify all extracted fields before committing</div>
            <p className="mt-1 leading-relaxed">
              Automated neural OCR ({provider || 'ocr engine'}) extracts initial entries. Correct any spelling, age, or relationship below. {note}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/35 text-xs font-mono text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleConfirm} className="telemetry-card rounded-2xl p-6 sm:p-8 shadow-glass-md space-y-6 animate-page-switch">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
          <div className="grid sm:grid-cols-2 gap-4 font-mono text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Ration / Family Smart Card Number</label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Family Head Name *</label>
              <input
                required
                value={headName}
                onChange={(e) => setHeadName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              />
            </div>
          </div>

          {addressText && (
            <div className="font-mono text-xs">
              <label className="block font-semibold text-slate-300 mb-1.5">Raw Extracted Address String</label>
              <input
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3 border-b border-sky-400/15 pb-2.5">
              <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Extracted Family Members ({members.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setMembers([
                    ...members,
                    { name: '', age: 25, gender: 'Female', relationship: 'Member', mobilityStatus: 'independent', requiresAssistance: false },
                  ])
                }
                className="btn-telemetry px-3 py-1.5 rounded-xl bg-[#091526] border border-sky-400/25 hover:border-sky-400/50 text-xs font-mono font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#00E5D4]" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="space-y-3">
              {members.map((m, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-sky-400/15 bg-[#060E1C] grid sm:grid-cols-12 gap-3 items-end font-mono text-xs">
                  <div className="sm:col-span-4">
                    <label className="block text-slate-300 mb-1">Name</label>
                    <input
                      required
                      value={m.name}
                      onChange={(e) =>
                        setMembers(members.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 mb-1">Age</label>
                    <input
                      type="number"
                      required
                      value={m.age}
                      onChange={(e) =>
                        setMembers(members.map((item, i) => (i === idx ? { ...item, age: Number(e.target.value) } : item)))
                      }
                      className="w-full px-2 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 mb-1">Relationship</label>
                    <input
                      required
                      value={m.relationship}
                      onChange={(e) =>
                        setMembers(members.map((item, i) => (i === idx ? { ...item, relationship: e.target.value } : item)))
                      }
                      className="w-full px-2 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-slate-300 mb-1">Mobility</label>
                    <select
                      value={m.mobilityStatus}
                      onChange={(e) => {
                        const status = e.target.value as FamilyMember['mobilityStatus'];
                        setMembers(
                          members.map((item, i) =>
                            i === idx ? { ...item, mobilityStatus: status, requiresAssistance: status !== 'independent' } : item
                          )
                        );
                      }}
                      className="w-full px-2 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                    >
                      <option value="independent">Independent</option>
                      <option value="slow_mobility">Slow Mobility</option>
                      <option value="wheelchair">Wheelchair</option>
                      <option value="bedridden">Bedridden</option>
                      <option value="infant_care">Infant Care</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1 flex justify-end pb-1.5">
                    <button
                      type="button"
                      onClick={() => members.length > 1 && setMembers(members.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-sky-400/15">
            <button
              type="button"
              onClick={() => navigate('/register/document')}
              className="btn-telemetry px-4 py-2.5 rounded-xl border border-sky-400/20 text-slate-300 text-xs font-mono font-semibold flex items-center gap-1.5 hover:bg-[#060E1C] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-telemetry px-7 py-3 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(0,112,255,0.45)] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Registering...' : 'Confirm & Complete Registration'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
