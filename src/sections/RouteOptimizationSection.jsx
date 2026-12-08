import React, { useMemo, useState } from 'react';
import { Clock, Fuel, Navigation, Route as RouteIcon, ShieldAlert, Truck } from 'lucide-react';
import { DemoBadge, SectionHeader } from '../components/common/Badges';
import JabalpurMap from '../components/maps/JabalpurMap';
import { HOTSPOT_TYPES } from '../data/jabalpurData';
import { optimizeCollectionRoute } from '../services/routeOptimizerService';

export default function RouteOptimizationSection({ hotspots }) {
  const [mode, setMode] = useState('priority-nearest');
  const [roundTrip, setRoundTrip] = useState(true);
  const [selectedTypes, setSelectedTypes] = useState([
    'overflowing',
    'reported',
    'market',
    'collection_point',
    'residential'
  ]);

  const toggleType = (typeKey) => {
    setSelectedTypes((prev) =>
      prev.includes(typeKey) ? prev.filter((k) => k !== typeKey) : [...prev, typeKey]
    );
  };

  const routePlan = useMemo(() => {
    return optimizeCollectionRoute(hotspots, {
      mode,
      includeTypes: selectedTypes,
      roundTrip
    });
  }, [hotspots, mode, selectedTypes, roundTrip]);

  const sequenceById = useMemo(() => {
    const map = {};
    routePlan.orderedStops.forEach((stop) => {
      map[stop.id] = stop.sequence;
    });
    return map;
  }, [routePlan]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Nearest-Neighbor + 2-Opt TSP Solver"
        title="Smart Collection Route Optimization"
        description="Compute priority-aware garbage collection sequences across Jabalpur wards to clear overflowing hotspots first while reducing unnecessary vehicle travel distance."
        rightSlot={<DemoBadge label="Sample Locations & Fleet Telemetry" />}
      />

      {/* Optimization Controls */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
              Dispatch Strategy:
            </span>
            <button
              type="button"
              onClick={() => setMode('priority-nearest')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                mode === 'priority-nearest'
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              Priority-First (Overflowing First)
            </button>
            <button
              type="button"
              onClick={() => setMode('shortest-distance')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                mode === 'shortest-distance'
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              Shortest Distance (2-Opt TSP)
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={roundTrip}
              onChange={(e) => setRoundTrip(e.target.checked)}
              className="rounded border-emerald-300 text-swachh-600 focus:ring-swachh-500"
            />
            Return to Ranital Municipal Depot
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 mr-1">Include Stop Types:</span>
          {Object.entries(HOTSPOT_TYPES).map(([key, meta]) => {
            const active = selectedTypes.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleType(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-emerald-50 text-forest-950 border-emerald-300'
                    : 'bg-white text-slate-400 border-slate-200'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: active ? meta.color : '#cbd5e1' }}
                />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Optimized Distance</span>
            <Navigation className="w-4 h-4 text-swachh-600" />
          </div>
          <div className="text-2xl font-extrabold text-forest-950 mt-1.5 font-display">
            {routePlan.optimizedDistanceKm} km
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Unrouted baseline: {routePlan.baselineDistanceKm} km
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Distance Saved</span>
            <RouteIcon className="w-4 h-4 text-swachh-600" />
          </div>
          <div className="text-2xl font-extrabold text-swachh-700 mt-1.5 font-display">
            {routePlan.distanceSavedKm} km ({routePlan.savingsPercent}%)
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Haversine straight-line estimate</p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Estimated Load</span>
            <Truck className="w-4 h-4 text-swachh-600" />
          </div>
          <div className="text-2xl font-extrabold text-forest-950 mt-1.5 font-display">
            {(routePlan.totalEstimatedLoadKg / 1000).toFixed(2)} tons
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Across {routePlan.orderedStops.length} active stops
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Est. Time & Fuel</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-swachh-600" />
              <Fuel className="w-3.5 h-3.5 text-amber-600" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-forest-950 mt-1.5 font-display">
            {routePlan.estimatedDurationMin} min
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            ~{routePlan.estimatedFuelLiters} L diesel est.
          </p>
        </div>
      </div>

      {/* Map + Sequence List */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <JabalpurMap
            hotspots={routePlan.orderedStops}
            depot={routePlan.depot}
            routeCoordinates={routePlan.routeCoordinates}
            sequenceById={sequenceById}
            heightClass="h-[480px]"
          />
        </div>

        <div className="xl:col-span-5 bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm flex flex-col max-h-[480px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-forest-950 font-display text-base">
              Suggested Collection Sequence
            </h3>
            <span className="text-xs font-semibold text-swachh-700">
              Start: {routePlan.depot.ward} Yard
            </span>
          </div>

          {routePlan.orderedStops.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Select at least one stop type above to generate a collection route.
            </div>
          ) : (
            <ol className="mt-3 space-y-2.5 overflow-y-auto pr-1">
              {routePlan.orderedStops.map((stop) => (
                <li
                  key={stop.id}
                  className="p-3 rounded-xl border border-slate-100 hover:border-emerald-200 bg-slate-50/70 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-forest-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {stop.sequence}
                    </span>
                    <div>
                      <div className="font-semibold text-sm text-forest-950">{stop.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {stop.ward} • Leg: {stop.legDistanceKm} km • ~{stop.estimatedLoadKg} kg
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${stop.priority.className}`}
                  >
                    {stop.priority.label}
                  </span>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Distances use straight-line Haversine calculation on clearly labelled Jabalpur sample
              coordinates for route sequencing demonstration.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
