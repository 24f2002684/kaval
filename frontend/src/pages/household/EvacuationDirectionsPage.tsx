import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Route, MapPin, Navigation, Info } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap } from '../../components/LeafletMap';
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
  const [showMap, setShowMap] = useState(false);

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
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">Loading evacuation directions...</div>;
  }

  const { shelter, directions } = data;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
              <Route className="w-5 h-5 text-teal-deep" />
              <span>Natural-Language Evacuation Directions</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Clear, landmark-based walking &amp; transit instructions designed for rapid reading.
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-navy-900">{directions.distanceKm} km</div>
            <div className="text-xs text-slate-500">Est. {directions.estimatedWalkMinutes} min</div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 uppercase font-semibold">Starting Location</span>
            <div className="text-navy-900 font-semibold mt-1">{directions.startingLocation}</div>
          </div>
          <div>
            <span className="text-slate-500 uppercase font-semibold">Destination Shelter</span>
            <div className="text-navy-900 font-semibold mt-1">{directions.destination}</div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2 text-xs text-blue-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
          <span>{directions.note}</span>
        </div>
      </div>

      {/* Primary Natural Language Steps */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-navy-900">Step-by-Step Instructions</h3>
        <ol className="space-y-4">
          {directions.steps.map((step) => (
            <li key={step.stepNumber} className="flex gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="w-8 h-8 rounded-full bg-navy-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                {step.stepNumber}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-navy-900 leading-relaxed">{step.instruction}</p>
                <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-deep" />
                    Landmark: <strong className="text-slate-700">{step.landmark}</strong>
                  </span>
                  <span>Approx. {step.distanceMeters} m</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Optional Map Supplement */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-navy-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-teal-deep" />
            <span>Optional Route Map Supplement</span>
          </span>
          <button
            onClick={() => setShowMap(!showMap)}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            {showMap ? 'Hide Map' : 'Show Route on Map'}
          </button>
        </div>

        {showMap && household && (
          <LeafletMap
            center={[household.coordinates.lat, household.coordinates.lng]}
            zoom={14}
            heightClass="h-72"
            markers={[
              { id: 'start', lat: household.coordinates.lat, lng: household.coordinates.lng, title: 'Start: Your House', color: 'navy' },
              { id: 'end', lat: shelter.coordinates.lat, lng: shelter.coordinates.lng, title: shelter.name, color: 'green' },
            ]}
            polylines={[
              {
                id: 'evac-route',
                coords: [
                  [household.coordinates.lat, household.coordinates.lng],
                  [
                    (household.coordinates.lat + shelter.coordinates.lat) / 2 + 0.001,
                    (household.coordinates.lng + shelter.coordinates.lng) / 2,
                  ],
                  [shelter.coordinates.lat, shelter.coordinates.lng],
                ],
                color: '#0D9488',
                label: 'Recommended Evacuation Route',
              },
            ]}
          />
        )}
      </div>
    </div>
  );
};
