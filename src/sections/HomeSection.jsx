import React from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  MapPin,
  Route,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { DemoBadge } from '../components/common/Badges';

export default function HomeSection({
  hotspots,
  complaints,
  recyclingLogs,
  classificationStats,
  onNavigate
}) {
  const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const overflowingHotspots = hotspots.filter(
    (h) => h.type === 'overflowing' && h.status !== 'Resolved'
  ).length;
  const totalRecycledKg = recyclingLogs.reduce((sum, l) => sum + Number(l.weightKg || 0), 0);
  const totalClassified = classificationStats.reduce((sum, c) => sum + c.count, 0);

  const featureCards = [
    {
      id: 'classify',
      title: 'AI Waste Classification',
      desc: 'Upload waste photos for real client-side TensorFlow.js MobileNet v2 classification into 6 municipal streams with disposal steps.',
      icon: Camera,
      badge: 'Real Neural Network'
    },
    {
      id: 'hotspots',
      title: 'Jabalpur Hotspot Map',
      desc: 'Explore OpenStreetMap markers across Badanpur, Shakti Nagar, Sadar Bazaar, and colonies — and report new dumping spots.',
      icon: MapPin,
      badge: `${hotspots.length} Mapped Points`
    },
    {
      id: 'routes',
      title: 'Smart Route Optimizer',
      desc: 'Priority-aware Nearest-Neighbor & 2-Opt route solver minimizing collection truck distance from Ranital Yard.',
      icon: Route,
      badge: 'TSP Solver'
    },
    {
      id: 'complaints',
      title: 'Citizen Complaint System',
      desc: 'Submit validated waste complaints with compressed photos and track live Pending, In Progress, and Resolved status.',
      icon: ClipboardCheck,
      badge: `${openComplaints} Active`
    },
    {
      id: 'rewards',
      title: 'Recycling Rewards',
      desc: 'Log recycling drops, earn Swachh Points, track CO2 diverted, and compare ward participation on the leaderboard.',
      icon: Award,
      badge: `${totalRecycledKg.toFixed(1)} kg Logged`
    },
    {
      id: 'admin',
      title: 'Admin Command Center',
      desc: 'Interactive Chart.js analytics, complaint workflow management, and rule-based + optional LLM operational insights.',
      icon: BarChart3,
      badge: 'Municipal Ops'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 text-white p-6 sm:p-10 shadow-xl">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-swachh-500/15 blur-2xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-20 w-72 h-72 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-5">
          <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Jabalpur Smart Sanitation Initiative • Badanpur & Shakti Nagar Focus</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display leading-[1.12]">
            PROJECT SWACHH AI
            <span className="block text-emerald-300 text-xl sm:text-3xl font-bold mt-2">
              Cleaner Streets, Smarter Cities.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
            Connecting citizens and Jabalpur sanitation teams through real in-browser AI waste
            sorting, live OpenStreetMap hotspot reporting, distance-optimized collection routes,
            and transparent complaint resolution.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('classify')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-swachh-500 hover:bg-swachh-600 text-forest-950 font-bold text-sm shadow-lg transition-all"
            >
              <Camera className="w-4 h-4" />
              Classify Waste with AI
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hotspots')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-all"
            >
              <MapPin className="w-4 h-4 text-emerald-300" />
              Open Jabalpur Hotspot Map
            </button>
            <button
              type="button"
              onClick={() => onNavigate('citizen')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest-950/60 hover:bg-forest-950 text-emerald-200 border border-emerald-700/60 font-semibold text-sm transition-all"
            >
              Citizen Portal
            </button>
          </div>
        </div>
      </section>

      {/* Live KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Overflow Alerts</span>
            <DemoBadge label="Live + Demo" />
          </div>
          <div className="text-3xl font-extrabold text-red-600 mt-2 font-display">
            {overflowingHotspots}
          </div>
          <p className="text-xs text-slate-500 mt-1">Priority hotspots needing immediate pickup</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Complaints Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-swachh-600" />
          </div>
          <div className="text-3xl font-extrabold text-forest-950 mt-2 font-display">
            {resolvedComplaints}{' '}
            <span className="text-sm font-semibold text-slate-400">/ {complaints.length}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{openComplaints} currently Pending or In Progress</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">AI Waste Scans</span>
            <Cpu className="w-4 h-4 text-swachh-600" />
          </div>
          <div className="text-3xl font-extrabold text-forest-950 mt-2 font-display">
            {totalClassified}
          </div>
          <p className="text-xs text-slate-500 mt-1">Across 6 Jabalpur municipal waste streams</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Recycled Weight</span>
            <Award className="w-4 h-4 text-swachh-600" />
          </div>
          <div className="text-3xl font-extrabold text-swachh-700 mt-2 font-display">
            {totalRecycledKg.toFixed(1)} kg
          </div>
          <p className="text-xs text-slate-500 mt-1">Diverted from Kathonda landfill</p>
        </div>
      </section>

      {/* Core Platform Modules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-forest-950 font-display">
            Platform Modules
          </h2>
          <span className="text-xs font-medium text-slate-500">Click any module to launch</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="group text-left bg-white hover:bg-emerald-50/40 rounded-2xl p-5 border border-emerald-100 hover:border-swachh-500/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-swachh-700 flex items-center justify-center group-hover:bg-swachh-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-forest-800 border border-emerald-200">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-forest-950 font-display">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-swachh-700 group-hover:translate-x-1 transition-transform">
                  Open {card.title}
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Transparency & Privacy Charter */}
      <section className="rounded-2xl bg-white border border-emerald-200 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-forest-900 text-emerald-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-forest-950 text-base font-display">
              Transparent AI & Citizen Privacy Charter
            </h3>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl">
              Image classification runs a genuine <strong>TensorFlow.js MobileNet v2</strong>{' '}
              convolutional neural network in your browser without exposing API keys. Seeded
              Jabalpur ward records and leaderboard entries are explicitly labelled{' '}
              <strong>Demo Data</strong>, and citizen forms never request phone numbers, Aadhaar,
              or unnecessary personal information.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="shrink-0 px-4 py-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold transition-colors"
        >
          Inspect Live Analytics
        </button>
      </section>
    </div>
  );
}
