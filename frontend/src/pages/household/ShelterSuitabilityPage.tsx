import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, MapPin, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap } from '../../components/LeafletMap';
import { Shelter } from '../../types';

export const ShelterSuitabilityPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [selecting, setSelecting] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ shelters: Shelter[] }>('/shelters/suitable').then((r) => setShelters(r.shelters)).catch(() => {});
  }, [household?._id]);

  const assignShelter = async (shelterId: string) => {
    if (!household) return;
    setSelecting(shelterId);
    try {
      await api.patch(`/households/${household._id}/evacuation-status`, { assignedShelterId: shelterId });
      await refreshProfile();
    } finally {
      setSelecting(null);
    }
  };

  const assignedId =
    typeof household?.assignedShelterId === 'string'
      ? household.assignedShelterId
      : household?.assignedShelterId?._id;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-navy-900">Household-Specific Shelter Suitability</h2>
        <p className="text-xs text-slate-600 mt-1">
          Shelters are ranked by accessibility, ground-floor availability, medical aid, and capacity for your family—not just raw distance.
        </p>

        {household && (
          <div className="mt-4">
            <LeafletMap
              center={[household.coordinates.lat, household.coordinates.lng]}
              zoom={13}
              heightClass="h-72"
              markers={[
                { id: 'home', lat: household.coordinates.lat, lng: household.coordinates.lng, title: 'Your Household', color: 'navy' },
                ...shelters.map((s) => ({
                  id: s._id,
                  lat: s.coordinates.lat,
                  lng: s.coordinates.lng,
                  title: s.name,
                  subtitle: `Suitability: ${s.suitabilityScore}/100 • ${s.remainingSeats} seats open`,
                  color: s.isRecommended ? ('green' as const) : ('teal' as const),
                })),
              ]}
            />
          </div>
        )}
      </div>

      <div className="space-y-4">
        {shelters.map((s) => {
          const isAssigned = assignedId === s._id;
          return (
            <div
              key={s._id}
              className={`bg-white rounded-2xl border p-6 shadow-sm space-y-4 ${
                s.isRecommended ? 'border-teal-deep ring-1 ring-teal-deep/20' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-navy-900">{s.name}</h3>
                    {s.isRecommended && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                        Best Match for Household
                      </span>
                    )}
                    {isAssigned && (
                      <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-white text-xs font-semibold">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{s.address} ({s.distanceKm} km away)</span>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-navy-900">{s.suitabilityScore}/100</div>
                  <div className="text-xs text-slate-500">{s.remainingSeats} of {s.capacity} seats open</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {s.facilities.map((f) => (
                  <span key={f} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                    {f}
                  </span>
                ))}
              </div>

              {(s.suitabilityReasons?.length || s.suitabilityWarnings?.length) ? (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  {s.suitabilityReasons && s.suitabilityReasons.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                      {s.suitabilityReasons.map((r, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-emerald-900">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{r}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {s.suitabilityWarnings && s.suitabilityWarnings.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                      {s.suitabilityWarnings.map((w, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-amber-900">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="text-xs text-slate-500">
                  Sanitation: <strong className="text-slate-700">{s.sanitationQuality}</strong> • Contact: {s.contactNumber}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => assignShelter(s._id)}
                    disabled={selecting === s._id || isAssigned}
                    className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {isAssigned ? 'Assigned Shelter' : 'Select This Shelter'}
                  </button>
                  <Link
                    to={`/household/directions?shelterId=${s._id}`}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-navy-900 text-xs font-semibold flex items-center gap-1 hover:bg-slate-50"
                  >
                    <span>Directions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
