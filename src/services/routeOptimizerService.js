import { JABALPUR_DEPOT } from '../data/jabalpurData.js';

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function getStopPriorityScore(stop) {
  let score = 1;
  if (stop.type === 'overflowing') score += 3;
  else if (stop.type === 'reported') score += 2;
  else if (stop.type === 'market') score += 1.5;

  if (stop.severity === 'High') score += 2;
  else if (stop.severity === 'Medium') score += 1;

  if (stop.ward === 'Badanpur' || stop.ward === 'Shakti Nagar') {
    score += 0.5;
  }
  return score;
}

export function getPriorityBadge(stop) {
  const score = getStopPriorityScore(stop);
  if (score >= 5) return { label: 'Critical (P1)', level: 1, className: 'bg-red-100 text-red-800 border-red-200' };
  if (score >= 3) return { label: 'High (P2)', level: 2, className: 'bg-amber-100 text-amber-800 border-amber-200' };
  return { label: 'Routine (P3)', level: 3, className: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
}

function computePathDistanceKm(depot, stops, roundTrip = true) {
  if (!stops.length) return 0;
  let total = haversineDistanceKm(depot, stops[0]);
  for (let i = 0; i < stops.length - 1; i++) {
    total += haversineDistanceKm(stops[i], stops[i + 1]);
  }
  if (roundTrip) {
    total += haversineDistanceKm(stops[stops.length - 1], depot);
  }
  return Number(total.toFixed(2));
}

function twoOptOptimize(depot, orderedStops, roundTrip = true) {
  if (orderedStops.length < 4) return orderedStops;
  const route = [...orderedStops];
  let improved = true;
  let iterations = 0;

  while (improved && iterations < 50) {
    improved = false;
    iterations += 1;
    for (let i = 0; i < route.length - 2; i++) {
      for (let j = i + 2; j < route.length; j++) {
        const candidate = [
          ...route.slice(0, i + 1),
          ...route.slice(i + 1, j + 1).reverse(),
          ...route.slice(j + 1)
        ];
        if (computePathDistanceKm(depot, candidate, roundTrip) < computePathDistanceKm(depot, route, roundTrip)) {
          route.splice(0, route.length, ...candidate);
          improved = true;
        }
      }
    }
  }
  return route;
}

/**
 * Optimizes a collection route starting from Jabalpur Municipal Depot.
 * Supports two modes:
 * - 'priority-nearest': visits Critical/High priority tiers first using Nearest Neighbor + intra-tier 2-Opt
 * - 'shortest-distance': pure global Nearest Neighbor + 2-Opt TSP heuristic
 */
export function optimizeCollectionRoute(hotspots, { mode = 'priority-nearest', includeTypes = null, roundTrip = true } = {}) {
  const activeStops = hotspots.filter((spot) => {
    if (spot.status === 'Resolved') return false;
    if (Array.isArray(includeTypes) && includeTypes.length > 0) {
      return includeTypes.includes(spot.type);
    }
    return true;
  });

  if (activeStops.length === 0) {
    return {
      depot: JABALPUR_DEPOT,
      orderedStops: [],
      baselineDistanceKm: 0,
      optimizedDistanceKm: 0,
      distanceSavedKm: 0,
      savingsPercent: 0,
      totalEstimatedLoadKg: 0,
      estimatedDurationMin: 0,
      estimatedFuelLiters: 0,
      routeCoordinates: [[JABALPUR_DEPOT.lat, JABALPUR_DEPOT.lng]]
    };
  }

  // Baseline unoptimized order (chronological insertion / unrouted dispatch)
  const baselineDistanceKm = computePathDistanceKm(JABALPUR_DEPOT, activeStops, roundTrip);

  let orderedStops = [];
  if (mode === 'priority-nearest') {
    // Partition into Priority 1 (Critical), Priority 2 (High), Priority 3 (Routine)
    const p1 = activeStops.filter((s) => getPriorityBadge(s).level === 1);
    const p2 = activeStops.filter((s) => getPriorityBadge(s).level === 2);
    const p3 = activeStops.filter((s) => getPriorityBadge(s).level === 3);

    let currentAnchor = JABALPUR_DEPOT;
    for (const tier of [p1, p2, p3]) {
      const remaining = [...tier];
      const tierOrdered = [];
      while (remaining.length > 0) {
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < remaining.length; i++) {
          const d = haversineDistanceKm(currentAnchor, remaining[i]);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        const [picked] = remaining.splice(bestIdx, 1);
        tierOrdered.push(picked);
        currentAnchor = picked;
      }
      orderedStops.push(...tierOrdered);
    }
  } else {
    const remaining = [...activeStops];
    let currentAnchor = JABALPUR_DEPOT;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = haversineDistanceKm(currentAnchor, remaining[i]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const [picked] = remaining.splice(bestIdx, 1);
      orderedStops.push(picked);
      currentAnchor = picked;
    }
    orderedStops = twoOptOptimize(JABALPUR_DEPOT, orderedStops, roundTrip);
  }

  // Attach leg distances & priorities
  let prev = JABALPUR_DEPOT;
  const enrichedStops = orderedStops.map((stop, index) => {
    const legKm = Number(haversineDistanceKm(prev, stop).toFixed(2));
    prev = stop;
    return {
      ...stop,
      sequence: index + 1,
      legDistanceKm: legKm,
      priority: getPriorityBadge(stop)
    };
  });

  const optimizedDistanceKm = computePathDistanceKm(JABALPUR_DEPOT, enrichedStops, roundTrip);
  const distanceSavedKm = Number(Math.max(0, baselineDistanceKm - optimizedDistanceKm).toFixed(2));
  const savingsPercent =
    baselineDistanceKm > 0 ? Number(((distanceSavedKm / baselineDistanceKm) * 100).toFixed(1)) : 0;
  const totalEstimatedLoadKg = enrichedStops.reduce((sum, s) => sum + (s.estimatedLoadKg || 200), 0);
  // Assume 22 km/h urban collection average + 8 min per stop
  const estimatedDurationMin = Math.round((optimizedDistanceKm / 22) * 60 + enrichedStops.length * 8);
  const estimatedFuelLiters = Number((optimizedDistanceKm * 0.28).toFixed(2));

  const routeCoordinates = [
    [JABALPUR_DEPOT.lat, JABALPUR_DEPOT.lng],
    ...enrichedStops.map((s) => [s.lat, s.lng]),
    ...(roundTrip ? [[JABALPUR_DEPOT.lat, JABALPUR_DEPOT.lng]] : [])
  ];

  return {
    depot: JABALPUR_DEPOT,
    orderedStops: enrichedStops,
    baselineDistanceKm,
    optimizedDistanceKm,
    distanceSavedKm,
    savingsPercent,
    totalEstimatedLoadKg,
    estimatedDurationMin,
    estimatedFuelLiters,
    routeCoordinates
  };
}
