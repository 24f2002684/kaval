import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle2, AlertTriangle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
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

  useEffect(() => {
    const rawOcr = sessionStorage.getItem('kaval_ocr_result');
    const rawDraft = sessionStorage.getItem('kaval_onboarding_draft');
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
      const rawDraft = sessionStorage.getItem('kaval_onboarding_draft');
      const rawOcr = sessionStorage.getItem('kaval_ocr_result');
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

      const res = await api.post<{ token: string; user: User; household: Household }>(
        '/households/register-profile',
        payload
      );

      setSession(res.token, res.user, res.household);
      sessionStorage.setItem('kaval_confirmed_household', JSON.stringify(res.household));
      navigate('/register/confirm');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to complete registration');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-lg">
            <Shield className="w-6 h-6 text-teal-deep" />
            <span>Verify Extracted Information</span>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-navy-900 text-white">
            Step 3 of 4: Human Verification
          </span>
        </div>

        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <div className="font-semibold">Please verify and correct all extracted fields</div>
            <p className="text-xs mt-0.5">
              Automated OCR ({provider || 'ocr'}) can misread faded text. Edit any name, age, or relationship below before finalizing. {note}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleConfirm} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ration / Family Card Number</label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Extracted Family Head Name *</label>
              <input
                required
                value={headName}
                onChange={(e) => setHeadName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          {addressText && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Extracted Address Text</label>
              <input
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-navy-900">Verified Family Members ({members.length})</h2>
              <button
                type="button"
                onClick={() =>
                  setMembers([
                    ...members,
                    { name: '', age: 25, gender: 'Female', relationship: 'Member', mobilityStatus: 'independent', requiresAssistance: false },
                  ])
                }
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-navy-900 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="space-y-3">
              {members.map((m, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 grid sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] text-slate-600 mb-1">Name</label>
                    <input
                      required
                      value={m.name}
                      onChange={(e) =>
                        setMembers(members.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-600 mb-1">Age</label>
                    <input
                      type="number"
                      required
                      value={m.age}
                      onChange={(e) =>
                        setMembers(members.map((item, i) => (i === idx ? { ...item, age: Number(e.target.value) } : item)))
                      }
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-600 mb-1">Relationship</label>
                    <input
                      required
                      value={m.relationship}
                      onChange={(e) =>
                        setMembers(members.map((item, i) => (i === idx ? { ...item, relationship: e.target.value } : item)))
                      }
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] text-slate-600 mb-1">Mobility</label>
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
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="independent">Independent</option>
                      <option value="slow_mobility">Slow Mobility</option>
                      <option value="wheelchair">Wheelchair</option>
                      <option value="bedridden">Bedridden</option>
                      <option value="infant_care">Infant Care</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => members.length > 1 && setMembers(members.filter((_, i) => i !== idx))}
                      className="p-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/register/document')}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-teal-deep hover:bg-navy-900 text-white text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Completing Registration...' : 'Confirm & Complete Registration'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
