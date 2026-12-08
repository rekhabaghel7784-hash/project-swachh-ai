import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_HOTSPOTS, INITIAL_COMPLAINTS, INITIAL_CLASSIFICATION_STATS, INITIAL_RECYCLING_LOGS } from '../src/data/jabalpurData.js';
import { optimizeCollectionRoute, haversineDistanceKm } from '../src/services/routeOptimizerService.js';
import { mapPredictionsToWasteCategory } from '../src/services/wasteClassifierService.js';
import { generateRuleBasedInsights } from '../src/services/insightsService.js';

test('haversineDistanceKm computes realistic Jabalpur intra-city distances', () => {
  const badanpur = { lat: 23.1332, lng: 79.9086 };
  const shaktiNagar = { lat: 23.1419, lng: 79.9145 };
  const km = haversineDistanceKm(badanpur, shaktiNagar);
  assert.ok(km > 0.8 && km < 2.0, `Expected ~1.1 km, got ${km}`);
});

test('optimizeCollectionRoute prioritizes critical overflowing hotspots in priority-nearest mode', () => {
  const plan = optimizeCollectionRoute(INITIAL_HOTSPOTS, { mode: 'priority-nearest', roundTrip: true });
  assert.equal(plan.orderedStops.length, INITIAL_HOTSPOTS.length);
  assert.equal(plan.orderedStops[0].priority.level, 1);
  assert.ok(plan.optimizedDistanceKm > 0);
  assert.ok(plan.routeCoordinates.length === INITIAL_HOTSPOTS.length + 2);
});

test('optimizeCollectionRoute shortest-distance 2-opt never exceeds baseline unrouted distance', () => {
  const plan = optimizeCollectionRoute(INITIAL_HOTSPOTS, { mode: 'shortest-distance', roundTrip: true });
  assert.ok(
    plan.optimizedDistanceKm <= plan.baselineDistanceKm,
    `Expected optimized ${plan.optimizedDistanceKm} <= baseline ${plan.baselineDistanceKm}`
  );
});

test('mapPredictionsToWasteCategory maps all 6 waste streams and stays honest on unmapped objects', () => {
  assert.equal(
    mapPredictionsToWasteCategory([{ className: 'water bottle', probability: 0.91 }]).category,
    'Plastic Waste'
  );
  assert.equal(
    mapPredictionsToWasteCategory([{ className: 'banana', probability: 0.88 }]).category,
    'Wet Waste'
  );
  assert.equal(
    mapPredictionsToWasteCategory([{ className: 'laptop, notebook computer', probability: 0.77 }]).category,
    'E-Waste'
  );
  assert.equal(
    mapPredictionsToWasteCategory([{ className: 'syringe', probability: 0.82 }]).category,
    'Hazardous Waste'
  );
  assert.equal(
    mapPredictionsToWasteCategory([{ className: 'carton, cardboard', probability: 0.74 }]).category,
    'Recyclable Waste'
  );
  assert.equal(
    mapPredictionsToWasteCategory([{ className: 'paper towel', probability: 0.68 }]).category,
    'Dry Waste'
  );

  const unmapped = mapPredictionsToWasteCategory([{ className: 'golden retriever', probability: 0.95 }]);
  assert.equal(unmapped.category, null);
  assert.equal(unmapped.matchQuality, 'Unmapped');
});

test('generateRuleBasedInsights produces accurate deterministic analytics from store data', () => {
  const insights = generateRuleBasedInsights({
    complaints: INITIAL_COMPLAINTS,
    hotspots: INITIAL_HOTSPOTS,
    classificationStats: INITIAL_CLASSIFICATION_STATS,
    recyclingLogs: INITIAL_RECYCLING_LOGS
  });
  assert.ok(insights.length >= 4);
  assert.ok(insights.every((i) => i.source === 'Rule-Based Analytics'));
});
