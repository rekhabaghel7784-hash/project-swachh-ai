import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Leaf, Recycle, Trophy } from 'lucide-react';
import { DemoBadge, SectionHeader } from '../components/common/Badges';
import { DEMO_LEADERBOARD, JABALPUR_WARDS, REWARD_RATES } from '../data/jabalpurData';

const DROP_POINTS = [
  'Badanpur Collection Center',
  'Shakti Nagar Swachh Kiosk',
  'Madan Mahal MRF Booth',
  'Sadar Bazaar Drop Point',
  'Vijay Nagar E-Waste Hub'
];

function getEcoTier(points) {
  if (points >= 500) return { name: 'Swachh Champion', next: null, color: 'text-emerald-300' };
  if (points >= 250) return { name: 'Green Guardian', next: 500 - points, color: 'text-emerald-200' };
  return { name: 'Eco Starter', next: 250 - points, color: 'text-emerald-100' };
}

export default function RecyclingRewardsSection({
  recyclingLogs,
  userPoints,
  onAddRecyclingLog,
  onNotify
}) {
  const [form, setForm] = useState({
    ward: 'Shakti Nagar',
    wasteType: 'Plastic Waste',
    weightKg: '2.5',
    dropPoint: DROP_POINTS[1]
  });
  const [error, setError] = useState('');

  const totalKg = useMemo(
    () => recyclingLogs.reduce((sum, item) => sum + Number(item.weightKg || 0), 0),
    [recyclingLogs]
  );

  const co2SavedKg = useMemo(() => {
    return recyclingLogs.reduce((sum, item) => {
      const rate = REWARD_RATES[item.wasteType]?.co2SavedPerKg || 1;
      return sum + Number(item.weightKg || 0) * rate;
    }, 0);
  }, [recyclingLogs]);

  const ecoTier = getEcoTier(userPoints);

  const combinedLeaderboard = useMemo(() => {
    const entries = [
      ...DEMO_LEADERBOARD.map((d) => ({ ...d, isUser: false, isDemo: true })),
      {
        rank: 0,
        alias: 'You (Active Session)',
        ward: form.ward,
        points: userPoints,
        kgRecycled: Number(totalKg.toFixed(1)),
        isUser: true,
        isDemo: false
      }
    ].sort((a, b) => b.points - a.points);

    return entries.map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [userPoints, totalKg, form.ward]);

  const previewRate = REWARD_RATES[form.wasteType]?.pointsPerKg || 15;
  const previewWeight = Number(form.weightKg);
  const previewPoints =
    Number.isFinite(previewWeight) && previewWeight > 0
      ? Math.round(previewWeight * previewRate)
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const weight = Number(form.weightKg);
    if (!Number.isFinite(weight) || weight < 0.1 || weight > 250) {
      setError('Enter a valid recycling weight between 0.1 kg and 250 kg.');
      return;
    }
    setError('');
    const earned = Math.round(weight * previewRate);
    onAddRecyclingLog({
      ward: form.ward,
      wasteType: form.wasteType,
      weightKg: Number(weight.toFixed(2)),
      points: earned,
      dropPoint: form.dropPoint
    });
    onNotify(`Logged ${weight} kg of ${form.wasteType} — earned +${earned} Demo Reward Points!`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Circular Economy Incentives"
        title="Recycling Rewards & Community Leaderboard"
        description="Log clean recyclable drop-offs to earn Swachh Points, track diverted CO2, and boost your ward on the Jabalpur recycling leaderboard."
        rightSlot={<DemoBadge label="Demo Reward Transactions" />}
      />

      {/* Points Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-forest-950 to-forest-800 text-white p-6 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Your Total Points
            </span>
            <Award className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="text-4xl font-extrabold mt-2 font-display">{userPoints} pts</div>
          <div className={`text-xs font-semibold mt-2 ${ecoTier.color}`}>
            Tier: {ecoTier.name}
            {ecoTier.next !== null && ` • ${ecoTier.next} pts to next tier`}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Total Recycled</span>
            <Recycle className="w-5 h-5 text-swachh-600" />
          </div>
          <div className="text-3xl font-extrabold text-forest-950 mt-2 font-display">
            {totalKg.toFixed(1)} kg
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Across {recyclingLogs.length} logged drop-off activities
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Est. CO2 Prevented</span>
            <Leaf className="w-5 h-5 text-swachh-600" />
          </div>
          <div className="text-3xl font-extrabold text-swachh-700 mt-2 font-display">
            {co2SavedKg.toFixed(1)} kg
          </div>
          <p className="text-xs text-slate-500 mt-2">Estimated demo sustainability impact</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Submit Recycling Activity */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-forest-950 font-display text-lg">
              Submit Recycling Activity
            </h3>
            <DemoBadge label="Demo Points" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Waste Material Type *
            </label>
            <select
              value={form.wasteType}
              onChange={(e) => setForm({ ...form, wasteType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {Object.entries(REWARD_RATES).map(([type, rate]) => (
                <option key={type} value={type}>
                  {type} ({rate.pointsPerKg} pts/kg)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="250"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ward</label>
              <select
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {JABALPUR_WARDS.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jabalpur Drop-Off Kiosk
            </label>
            <select
              value={form.dropPoint}
              onChange={(e) => setForm({ ...form, dropPoint: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {DROP_POINTS.map((dp) => (
                <option key={dp} value={dp}>
                  {dp}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs font-semibold text-forest-950">
            <span>Calculated Reward Credit:</span>
            <span className="text-base font-extrabold text-swachh-700">+{previewPoints} pts</span>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-swachh-600 hover:bg-swachh-700 text-white font-bold text-sm shadow-sm transition-colors"
          >
            Claim Demo Recycling Points
          </button>
        </form>

        {/* Right: History + Leaderboard */}
        <div className="xl:col-span-7 space-y-6">
          {/* Leaderboard */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-forest-950 font-display text-base">
                  Jabalpur Sustainability Leaderboard
                </h3>
              </div>
              <DemoBadge label="Demo Leaderboard" />
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-100">
                    <th className="py-2 pr-3 font-semibold">Rank</th>
                    <th className="py-2 pr-3 font-semibold">Citizen / Club</th>
                    <th className="py-2 pr-3 font-semibold">Ward</th>
                    <th className="py-2 pr-3 font-semibold text-right">Recycled</th>
                    <th className="py-2 font-semibold text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {combinedLeaderboard.map((row) => (
                    <tr
                      key={`${row.alias}-${row.rank}`}
                      className={row.isUser ? 'bg-emerald-50/80 font-semibold' : ''}
                    >
                      <td className="py-2.5 pr-3 font-bold text-forest-900">#{row.rank}</td>
                      <td className="py-2.5 pr-3 text-slate-900">{row.alias}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{row.ward}</td>
                      <td className="py-2.5 pr-3 text-right text-slate-700">{row.kgRecycled} kg</td>
                      <td className="py-2.5 text-right font-bold text-swachh-700">
                        {row.points} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Personal Recycling History */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-forest-950 font-display text-base">
                Your Recycling Activity History ({recyclingLogs.length})
              </h3>
              <DemoBadge label="Demo + Local Ledger" />
            </div>

            <div className="mt-3 divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {recyclingLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-swachh-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-forest-950">
                        {log.wasteType} — {log.weightKg} kg
                      </div>
                      <div className="text-xs text-slate-500">
                        {log.dropPoint} ({log.ward})
                        {log.isDemo ? ' • Demo Transaction' : ''}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-swachh-700 font-bold text-xs border border-emerald-200">
                    +{log.points} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
