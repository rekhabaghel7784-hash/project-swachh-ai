import React, { useEffect, useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Lightbulb,
  Loader2,
  MapPin,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  AiSourceBadge,
  DemoBadge,
  SectionHeader,
  StatusBadge
} from '../components/common/Badges';
import { HOTSPOT_TYPES, WEEKLY_COLLECTION_SERIES } from '../data/jabalpurData';
import {
  fetchServerAiCapabilities,
  generateOptionalServerAiInsights,
  generateRuleBasedInsights
} from '../services/insightsService';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

export default function AdminDashboardSection({
  complaints,
  hotspots,
  classificationStats,
  recyclingLogs,
  onUpdateComplaintStatus,
  onResolveHotspot,
  onNotify
}) {
  const [complaintFilter, setComplaintFilter] = useState('All');
  const [serverAiStatus, setServerAiStatus] = useState({ checked: false, serverAiAvailable: false });
  const [serverAiInsights, setServerAiInsights] = useState([]);
  const [serverAiLoading, setServerAiLoading] = useState(false);
  const [serverAiError, setServerAiError] = useState('');

  useEffect(() => {
    let active = true;
    fetchServerAiCapabilities().then((info) => {
      if (active) {
        setServerAiStatus({ checked: true, ...info });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const totalComplaints = complaints.length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const pendingComplaints = complaints.filter((c) => c.status === 'Pending').length;
  const inProgressComplaints = complaints.filter((c) => c.status === 'In Progress').length;
  const activeHotspots = hotspots.filter((h) => h.status !== 'Resolved').length;
  const totalClassified = classificationStats.reduce((sum, s) => sum + s.count, 0);
  const totalRecycledKg = recyclingLogs.reduce((sum, r) => sum + Number(r.weightKg || 0), 0);

  const ruleInsights = useMemo(
    () =>
      generateRuleBasedInsights({
        complaints,
        hotspots,
        classificationStats,
        recyclingLogs
      }),
    [complaints, hotspots, classificationStats, recyclingLogs]
  );

  // Chart 1: Waste Classification Doughnut
  const wasteChartData = useMemo(
    () => ({
      labels: classificationStats.map((s) => s.category),
      datasets: [
        {
          data: classificationStats.map((s) => s.count),
          backgroundColor: ['#16a34a', '#d97706', '#0284c7', '#0d9488', '#7c3aed', '#dc2626'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }
      ]
    }),
    [classificationStats]
  );

  // Chart 2: Complaints by Ward
  const wardChartData = useMemo(() => {
    const counts = {};
    complaints.forEach((c) => {
      if (!counts[c.ward]) counts[c.ward] = { open: 0, resolved: 0 };
      if (c.status === 'Resolved') counts[c.ward].resolved += 1;
      else counts[c.ward].open += 1;
    });
    const labels = Object.keys(counts);
    return {
      labels,
      datasets: [
        {
          label: 'Open (Pending / In Progress)',
          data: labels.map((l) => counts[l].open),
          backgroundColor: '#f59e0b',
          borderRadius: 6
        },
        {
          label: 'Resolved',
          data: labels.map((l) => counts[l].resolved),
          backgroundColor: '#16a34a',
          borderRadius: 6
        }
      ]
    };
  }, [complaints]);

  // Chart 3: Weekly Collection vs Recycling (Demo Series)
  const collectionChartData = useMemo(
    () => ({
      labels: WEEKLY_COLLECTION_SERIES.map((d) => d.day),
      datasets: [
        {
          label: 'Waste Collected (Tons - Demo)',
          data: WEEKLY_COLLECTION_SERIES.map((d) => d.collectedTons),
          borderColor: '#052e16',
          backgroundColor: 'rgba(5, 46, 22, 0.08)',
          fill: true,
          tension: 0.35
        },
        {
          label: 'Recycled / Diverted (Tons - Demo)',
          data: WEEKLY_COLLECTION_SERIES.map((d) => d.recycledTons),
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22, 163, 74, 0.14)',
          fill: true,
          tension: 0.35
        }
      ]
    }),
    []
  );

  const filteredComplaints = useMemo(() => {
    if (complaintFilter === 'All') return complaints;
    return complaints.filter((c) => c.status === complaintFilter);
  }, [complaints, complaintFilter]);

  const handleRequestServerAi = async () => {
    setServerAiLoading(true);
    setServerAiError('');
    try {
      const response = await generateOptionalServerAiInsights({
        totalComplaints,
        pendingComplaints,
        inProgressComplaints,
        resolvedComplaints,
        activeHotspots,
        topWards: wardChartData.labels.slice(0, 5),
        wasteDistribution: classificationStats
      });
      setServerAiInsights(response.insights || []);
      onNotify('Generated AI insights via server-side LLM.');
    } catch (err) {
      setServerAiError(err.message);
    } finally {
      setServerAiLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <SectionHeader
        eyebrow="Sanitation Authority Command Center"
        title="Admin Dashboard & AI Insights"
        description="Monitor Jabalpur complaints, hotspot clearance, waste stream analytics, and actionable insights. Officials can update complaint statuses in real time."
        rightSlot={<DemoBadge label="Demo Telemetry + Live Edits" />}
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Total Complaints</div>
          <div className="text-2xl font-extrabold text-forest-950 mt-1 font-display">
            {totalComplaints}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <div className="text-[11px] font-bold text-emerald-700 uppercase">Resolved</div>
          <div className="text-2xl font-extrabold text-swachh-700 mt-1 font-display">
            {resolvedComplaints}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <div className="text-[11px] font-bold text-amber-700 uppercase">Pending</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 font-display">
            {pendingComplaints}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <div className="text-[11px] font-bold text-red-700 uppercase">Active Hotspots</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1 font-display">
            {activeHotspots}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase">AI Scans</div>
          <div className="text-2xl font-extrabold text-forest-950 mt-1 font-display">
            {totalClassified}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Recycled Logged</div>
          <div className="text-2xl font-extrabold text-swachh-700 mt-1 font-display">
            {totalRecycledKg.toFixed(1)} kg
          </div>
        </div>
      </div>

      {/* Interactive Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-forest-950 text-sm font-display">
              Waste Classification Breakdown
            </h3>
            <DemoBadge label="Demo + Live" />
          </div>
          <div className="h-60 flex items-center justify-center">
            <Doughnut
              data={wasteChartData}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-forest-950 text-sm font-display">
              Complaints by Jabalpur Ward
            </h3>
            <span className="text-[11px] font-medium text-slate-500">Live Store</span>
          </div>
          <div className="h-60">
            <Bar
              data={wardChartData}
              options={{
                maintainAspectRatio: false,
                scales: {
                  x: { stacked: true, ticks: { font: { size: 10 } } },
                  y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } }
                },
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-forest-950 text-sm font-display">
              Weekly Collection Activity
            </h3>
            <DemoBadge label="Sample Series" />
          </div>
          <div className="h-60">
            <Line
              data={collectionChartData}
              options={{
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true } },
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }
              }}
            />
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      <section className="bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Lightbulb className="w-5 h-5 text-swachh-600" />
              <h3 className="font-bold text-forest-950 font-display text-lg">
                Operational Insights & Collection Recommendations
              </h3>
              <AiSourceBadge type="rule" />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Rule-based insights below are computed deterministically from your live complaints,
              hotspots, and classification records — never disguised as LLM output.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {serverAiStatus.serverAiAvailable ? (
              <button
                type="button"
                onClick={handleRequestServerAi}
                disabled={serverAiLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold"
              >
                {serverAiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                )}
                Generate Server AI Summary
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                Server LLM key not set — showing Rule-Based Analytics
              </span>
            )}
          </div>
        </div>

        {serverAiError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {serverAiError}
          </div>
        )}

        {serverAiInsights.length > 0 && (
          <div className="space-y-2 pb-2">
            <AiSourceBadge type="server-ai" label="Actual Server-Side AI-Generated Insights" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {serverAiInsights.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-forest-900 text-white border border-emerald-700 text-xs sm:text-sm"
                >
                  <div className="font-bold text-emerald-300 mb-1">{item.title}</div>
                  <p className="text-emerald-100/90">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {ruleInsights.map((ins) => (
            <div
              key={ins.id}
              className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-forest-950">{ins.title}</span>
                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600 shrink-0">
                  {ins.source}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{ins.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Complaint Management Table */}
      <section className="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-swachh-700" />
            <h3 className="font-bold text-forest-950 font-display text-lg">
              Manage Citizen Complaints ({filteredComplaints.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setComplaintFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  complaintFilter === st
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200">
                <th className="py-2.5 pr-3 font-semibold">Tracking ID</th>
                <th className="py-2.5 pr-3 font-semibold">Ward & Location</th>
                <th className="py-2.5 pr-3 font-semibold">Category</th>
                <th className="py-2.5 pr-3 font-semibold">Status</th>
                <th className="py-2.5 font-semibold text-right">Official Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredComplaints.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-mono font-bold text-forest-900 whitespace-nowrap">
                    {c.id}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-slate-900">{c.ward}</div>
                    <div className="text-xs text-slate-500">{c.locationText}</div>
                  </td>
                  <td className="py-3 pr-3 text-slate-700">{c.category}</td>
                  <td className="py-3 pr-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3 text-right whitespace-nowrap space-x-1.5">
                    {c.status !== 'In Progress' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateComplaintStatus(c.id, 'In Progress');
                          onNotify(`${c.id} moved to In Progress.`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold"
                      >
                        Dispatch Team
                      </button>
                    )}
                    {c.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateComplaintStatus(c.id, 'Resolved');
                          onNotify(`${c.id} marked Resolved.`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold"
                      >
                        Mark Resolved
                      </button>
                    )}
                    {c.status === 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateComplaintStatus(c.id, 'Pending');
                          onNotify(`${c.id} reopened as Pending.`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        Reopen
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Active Hotspot Clearance Panel */}
      <section className="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-swachh-700" />
            <h3 className="font-bold text-forest-950 font-display text-base">
              Active Overflow & Reported Hotspots ({hotspots.filter((h) => h.status !== 'Resolved').length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">Resolving removes stop from active routes</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {hotspots
            .filter((h) => h.status !== 'Resolved' && (h.type === 'overflowing' || h.type === 'reported'))
            .map((spot) => {
              const meta = HOTSPOT_TYPES[spot.type] || HOTSPOT_TYPES.reported;
              return (
                <div
                  key={spot.id}
                  className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-forest-950">{spot.title}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {spot.ward} • {meta.label} • ~{spot.estimatedLoadKg} kg
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onResolveHotspot(spot.id);
                      onNotify(`Cleared hotspot ${spot.title}.`);
                    }}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-swachh-600 hover:bg-swachh-700 text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Clear Spot
                  </button>
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
}
