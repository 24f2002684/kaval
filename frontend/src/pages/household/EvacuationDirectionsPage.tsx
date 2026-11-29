import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Route, MapPin, Navigation, Info, Compass, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap } from '../../components/LeafletMap';
import { LoadingState } from '../../components/LoadingState';
import { Shelter } from '../../types';

interface DirectionsResponse {
  shelter: Shelter;
  directions: {
    startingLocation: string;
    destination: string;
    distanceKm: number;
    estimatedWalkMinutes: number;
    note: string;
    steps: Array<{
      stepNumber: number;
      instruction: string;
      landmark: string;
      distanceMeters: number;
    }>;
  };
}

export const EvacuationDirectionsPage: React.FC = () => {
  const { household } = useAuth();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<DirectionsResponse | null>(null);
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    const queryId = searchParams.get('shelterId');
    const assignedId =
      typeof household?.assignedShelterId === 'string'
        ? household.assignedShelterId
        : household?.assignedShelterId?._id;

    const load = async () => {
      let targetId = queryId || assignedId;
      if (!targetId) {
        const suitable = await api.get<{ shelters: Shelter[] }>('/shelters/suitable');
        targetId = suitable.shelters[0]?._id;
      }
      if (targetId) {
        const res = await api.get<DirectionsResponse>(`/shelters/${targetId}/directions`);
        setData(res);
      }
    };
    load().catch(() => {});
  }, [household?._id, searchParams]);

  if (!data) {
    return <LoadingState message="Calculating Safe Evacuation Route..." subtext="Evaluating dry path corridors & accessible shelters" />;
  }

  const { shelter, directions } = data;

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Route Header Card */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Route className="w-5 h-5 text-[#00E5D4]" />
                <span>Natural-Language Evacuation Directions</span>
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Clear, landmark-based walking &amp; transit instructions designed for high-stress offline navigation.
            </p>
          </div>
          <div className="text-right font-mono">
            <div className="text-2xl font-black text-white">{directions.distanceKm} km</div>
            <div className="text-xs text-[#00E5D4] font-semibold">Est. {directions.estimatedWalkMinutes} mins</div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#060E1C]/90 border border-sky-400/15 text-xs font-mono">
          <div>
            <span className="text-slate-400 uppercase tracking-wider font-semibold">Starting Point</span>
            <div className="text-white font-bold mt-1 text-sm">{directions.startingLocation}</div>
          </div>
          <div>
            <span className="text-[#38BDF8] uppercase tracking-wider font-semibold">Designated Relief Shelter</span>
            <div className="text-white font-bold mt-1 text-sm">{directions.destination}</div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-400/25 flex items-start gap-2.5 text-xs font-mono text-sky-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#00E5D4]" />
          <span>{directions.note}</span>
        </div>
      </div>

      {/* Step-by-Step Instructions */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Compass className="w-4 h-4 text-sky-400" />
          <span>Step-by-Step Walking Navigation</span>
        </h3>
        <ol className="space-y-3.5">
          {directions.steps.map((step) => (
            <li
              key={step.stepNumber}
              className="flex gap-4 p-4 rounded-xl border border-sky-400/15 bg-[#060E1C]/80 transition-all duration-200 hover:border-sky-400/35 hover:bg-[#09172c]"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0070FF] to-[#0EA5E9] text-white font-bold text-sm font-mono flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,112,255,0.4)]">
                {step.stepNumber}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-white leading-relaxed">{step.instruction}</p>
                <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1.5 text-sky-300">
                    <MapPin className="w-3.5 h-3.5 text-[#00E5D4]" />
                    Landmark: <strong className="text-white">{step.landmark}</strong>
                  </span>
                  <span>Approx. {step.distanceMeters} meters</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Route Map Supplement */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[#00E5D4]" />
            <span>Telemetry Route Map Visualization</span>
          </span>
          <button
            onClick={() => setShowMap(!showMap)}
            className="btn-telemetry px-3.5 py-1.5 rounded-xl border border-sky-400/20 text-xs font-mono font-semibold text-white hover:bg-[#060E1C] cursor-pointer"
          >
            {showMap ? 'Hide Map' : 'Show Route on Map'}
          </button>
        </div>

        {showMap && household && (
          <LeafletMap
            center={[household.coordinates.lat, household.coordinates.lng]}
            zoom={14}
            heightClass="h-80"
            markers={[
              {
                id: 'home',
                lat: household.coordinates.lat,
                lng: household.coordinates.lng,
                title: 'Starting Point (Home)',
                color: 'teal',
              },
              {
                id: shelter._id,
                lat: shelter.coordinates.lat,
                lng: shelter.coordinates.lng,
                title: shelter.name,
                subtitle: `${shelter.capacity - shelter.currentOccupancy} seats open`,
                color: 'green',
              },
            ]}
          />
        )}
      </div>
    </div>
  );
};
