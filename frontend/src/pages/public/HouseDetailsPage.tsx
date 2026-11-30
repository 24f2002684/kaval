import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Home,
  Layers,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { AuthLoadingOverlay } from '../../components/AuthLoadingOverlay';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Household, User } from '../../types';

export const HouseDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  // Structural & Occupancy Questionnaire
  const [buildingAge, setBuildingAge] = useState('5-15 years');
  const [totalFloors, setTotalFloors] = useState(2);
  const [floorLevel, setFloorLevel] = useState('Ground Floor');
  const [structureType, setStructureType] = useState('Reinforced Concrete (RCC)');
  const [roofType, setRoofType] = useState('Concrete Slab');
  const [plinthLevel, setPlinthLevel] = useState('Level with street');
  const [otherFamiliesLiving, setOtherFamiliesLiving] = useState(false);
  const [otherFamiliesCount, setOtherFamiliesCount] = useState(1);
  const [totalBuildingOccupants, setTotalBuildingOccupants] = useState(6);
  const [hasBasement, setHasBasement] = useState(false);
  const [hasBackupPowerAndWater, setHasBackupPowerAndWater] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loadingActive, setLoadingActive] = useState(false);

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const rawDraft =
        sessionStorage.getItem('octus_onboarding_draft') ||
        sessionStorage.getItem('kaval_onboarding_draft');
      const rawSignup = sessionStorage.getItem('octus_signup_user');
      const draft = rawDraft ? JSON.parse(rawDraft) : {};
      const signup = rawSignup ? JSON.parse(rawSignup) : {};

      const payload = {
        ...draft,
        headName: draft.headName || signup.name,
        email: draft.email || signup.email,
        houseDetails: {
          buildingAge,
          totalFloors,
          floorLevel,
          structureType,
          roofType,
          otherFamiliesLiving,
          otherFamiliesCount: otherFamiliesLiving ? otherFamiliesCount : 0,
          totalBuildingOccupants: otherFamiliesLiving
            ? totalBuildingOccupants
            : draft.currentOccupantCount ?? (draft.members?.length || 1),
          plinthLevel,
          hasBasement,
          hasBackupPowerAndWater,
        },
        buildingType: structureType,
        floorLevel,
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
      setError(err instanceof Error ? err.message : 'Failed to save house details.');
    } finally {
      setSubmitting(false);
    }
  };

  const onLoadingComplete = () => {
    setLoadingActive(false);
    navigate('/register/confirm');
  };

  return (
    <div className="min-h-screen bg-[#040914] bg-telemetry-grid bg-radial-telemetry py-8 px-4 sm:px-6 lg:px-8 text-slate-100 selection:bg-[#0070FF] selection:text-white">
      <AuthLoadingOverlay
        isVisible={loadingActive}
        mode="signup"
        customTitle="Running Structural & Flood Risk Prediction"
        onFinished={onLoadingComplete}
      />

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header & Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/register/onboarding" className="transition-transform hover:scale-105 duration-200">
            <BrandLogo subtitle="House Assessment" size="sm" />
          </Link>
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#0070FF]/15 text-[#38BDF8] border border-sky-400/30">
            Step 3 of 4: Building &amp; Structural Resilience
          </span>
        </div>

        <form onSubmit={handleCompleteRegistration} className="telemetry-card rounded-2xl p-6 sm:p-8 shadow-glass-md space-y-6 animate-page-switch">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />

          <div className="space-y-1.5 border-b border-sky-400/15 pb-4">
            <div className="flex items-center gap-2 text-[#00E5D4] text-xs font-mono font-bold uppercase tracking-wider">
              <Home className="w-4 h-4" />
              <span>Tell Us About Your House</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Structural &amp; Occupancy Profile
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              We use your building&apos;s age, floor count, construction material, and shared occupancy to accurately predict flood and cyclone impact.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/35 text-xs font-mono text-red-300 animate-shake">
              {error}
            </div>
          )}

          {/* Section 1: Age, Floors & Floor Level */}
          <div className="grid sm:grid-cols-3 gap-4 font-mono text-xs">
            <div>
              <label className="block text-slate-300 mb-1.5">How old is your house?</label>
              <select
                value={buildingAge}
                onChange={(e) => setBuildingAge(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value="< 5 years">Less than 5 years</option>
                <option value="5-15 years">5 – 15 years</option>
                <option value="15-30 years">15 – 30 years</option>
                <option value="30+ years">30+ years</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5">Total floors in building</label>
              <select
                value={totalFloors}
                onChange={(e) => setTotalFloors(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value={1}>1 Floor (Single Storey)</option>
                <option value={2}>2 Floors (G + 1)</option>
                <option value={3}>3 Floors (G + 2)</option>
                <option value={4}>4+ Floors (Multi-Storey)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5">Floor your family lives on</label>
              <select
                value={floorLevel}
                onChange={(e) => setFloorLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value="Basement / Semi-Basement">Basement / Semi-Basement</option>
                <option value="Ground Floor">Ground Floor</option>
                <option value="1st Floor">1st Floor</option>
                <option value="2nd Floor">2nd Floor</option>
                <option value="3rd Floor+">3rd Floor or Higher</option>
              </select>
            </div>
          </div>

          {/* Section 2: Construction Material, Roof & Plinth */}
          <div className="grid sm:grid-cols-3 gap-4 font-mono text-xs">
            <div>
              <label className="block text-slate-300 mb-1.5">Building Structure</label>
              <select
                value={structureType}
                onChange={(e) => setStructureType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value="Reinforced Concrete (RCC)">Reinforced Concrete (RCC)</option>
                <option value="Brick & Mortar">Brick &amp; Mortar</option>
                <option value="Load-Bearing Masonry">Load-Bearing Masonry</option>
                <option value="Timber / Metal Sheet / Semi-Permanent">Timber / Metal Sheet / Semi-Permanent</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5">Roof Type</label>
              <select
                value={roofType}
                onChange={(e) => setRoofType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value="Concrete Slab">Concrete Slab</option>
                <option value="Tiled / Sloped Roof">Tiled / Sloped Roof</option>
                <option value="Metal / Asbestos Sheet">Metal / Asbestos Sheet</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5">Plinth vs. Street Level</label>
              <select
                value={plinthLevel}
                onChange={(e) => setPlinthLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sky-400/20 text-sm font-sans"
              >
                <option value="Below street level">Below street level</option>
                <option value="Level with street">Level with street</option>
                <option value="Raised plinth (0.5m+)">Raised plinth (0.5m+)</option>
              </select>
            </div>
          </div>

          {/* Section 3: Shared Building / Other Families */}
          <div className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#00E5D4]" />
                <div>
                  <div className="text-sm font-bold text-white">
                    Does any other family live in this house or building?
                  </div>
                  <div className="text-xs text-slate-400">
                    Helps authorities estimate total stairwell &amp; rescue load during evacuation.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setOtherFamiliesLiving(false)}
                  className={`px-3.5 py-1.5 rounded-xl border cursor-pointer transition-colors ${
                    !otherFamiliesLiving
                      ? 'bg-[#0070FF] border-sky-400 text-white font-bold'
                      : 'bg-[#091526] border-sky-400/20 text-slate-300'
                  }`}
                >
                  No (Single Family)
                </button>
                <button
                  type="button"
                  onClick={() => setOtherFamiliesLiving(true)}
                  className={`px-3.5 py-1.5 rounded-xl border cursor-pointer transition-colors ${
                    otherFamiliesLiving
                      ? 'bg-[#0070FF] border-sky-400 text-white font-bold'
                      : 'bg-[#091526] border-sky-400/20 text-slate-300'
                  }`}
                >
                  Yes (Shared Building)
                </button>
              </div>
            </div>

            {otherFamiliesLiving && (
              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-sky-400/15 font-mono text-xs animate-fade-slide">
                <div>
                  <label className="block text-slate-300 mb-1.5">How many other families live here?</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={otherFamiliesCount}
                    onChange={(e) => setOtherFamiliesCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1.5">Approx. total residents in building</label>
                  <input
                    type="number"
                    min={2}
                    max={250}
                    value={totalBuildingOccupants}
                    onChange={(e) => setTotalBuildingOccupants(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/20 text-sm font-sans"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Resilience Flags */}
          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <label className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between gap-3 cursor-pointer hover:border-sky-400/35">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">Basement / Underground Parking</div>
                  <div className="text-slate-400">Prone to rapid flash-flood accumulation</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={hasBasement}
                onChange={(e) => setHasBasement(e.target.checked)}
                className="w-4 h-4 accent-[#0070FF]"
              />
            </label>

            <label className="p-4 rounded-xl bg-[#060E1C] border border-sky-400/15 flex items-center justify-between gap-3 cursor-pointer hover:border-sky-400/35">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#00E5D4] shrink-0" />
                <div>
                  <div className="font-bold text-white">Backup Power &amp; Water Storage</div>
                  <div className="text-slate-400">Inverter, solar, or overhead water tank</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={hasBackupPowerAndWater}
                onChange={(e) => setHasBackupPowerAndWater(e.target.checked)}
                className="w-4 h-4 accent-[#0070FF]"
              />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-sky-400/15">
            <button
              type="button"
              onClick={() => navigate('/register/onboarding')}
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
              <Layers className="w-4 h-4" />
              <span>{submitting ? 'Predicting Risk & Saving...' : 'Complete Registration & Predict Risk'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
