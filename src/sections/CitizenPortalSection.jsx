import React from 'react';
import {
  AlertCircle,
  Award,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Leaf,
  MapPin,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { JABALPUR_WARDS } from '../data/jabalpurData';
import { DemoBadge, SectionHeader } from '../components/common/Badges';

const SEGREGATION_CARDS = [
  {
    title: 'Green Bin — Wet Waste',
    color: 'border-emerald-300 bg-emerald-50/70',
    dot: 'bg-emerald-600',
    items: 'Vegetable peels, leftover food, tea leaves, garden trimmings, floral offerings (Narmada ghats).'
  },
  {
    title: 'Blue Bin — Dry & Recyclable',
    color: 'border-sky-300 bg-sky-50/70',
    dot: 'bg-sky-600',
    items: 'Clean PET bottles, milk pouches (rinsed), cardboard cartons, newspapers, metal cans, glass jars.'
  },
  {
    title: 'Red Slot — Domestic Hazardous',
    color: 'border-red-300 bg-red-50/70',
    dot: 'bg-red-600',
    items: 'Expired medicines, syringes, sanitary pads (wrapped), paint/aerosol tins, broken CFL tubes.'
  },
  {
    title: 'E-Waste Collection Center',
    color: 'border-purple-300 bg-purple-50/70',
    dot: 'bg-purple-600',
    items: 'Old phones, chargers, batteries, keyboards, damaged LED bulbs, small electronics.'
  }
];

export default function CitizenPortalSection({ hotspots, complaints, userPoints, onNavigate }) {
  const focusWards = JABALPUR_WARDS.slice(0, 6);

  return (
    <div className="space-y-7">
      <SectionHeader
        eyebrow="Citizen Engagement Hub"
        title="Jabalpur Citizen Portal"
        description="Everything residents of Badanpur, Shakti Nagar, colonies, and local markets need for responsible waste disposal, reporting, and rewards."
        rightSlot={
          <div className="flex items-center gap-2">
            <DemoBadge label="Demo Ward Status" />
            <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-forest-900 text-xs font-bold">
              Your Balance: {userPoints} pts
            </span>
          </div>
        }
      />

      {/* Quick Action Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('classify')}
          className="p-4 rounded-2xl bg-forest-900 text-white hover:bg-forest-800 text-left transition-all shadow-sm"
        >
          <Camera className="w-5 h-5 text-emerald-300 mb-2" />
          <div className="font-bold text-sm">Check Which Bin?</div>
          <p className="text-xs text-emerald-100/80 mt-1">Scan a waste photo using AI</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('complaints')}
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-swachh-500 text-left transition-all shadow-sm"
        >
          <ClipboardCheck className="w-5 h-5 text-swachh-600 mb-2" />
          <div className="font-bold text-sm text-forest-950">File or Track Complaint</div>
          <p className="text-xs text-slate-600 mt-1">Report uncollected waste anonymously</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('hotspots')}
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-swachh-500 text-left transition-all shadow-sm"
        >
          <MapPin className="w-5 h-5 text-swachh-600 mb-2" />
          <div className="font-bold text-sm text-forest-950">Find Nearest Bin / Spot</div>
          <p className="text-xs text-slate-600 mt-1">View Jabalpur OpenStreetMap markers</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-swachh-500 text-left transition-all shadow-sm"
        >
          <Award className="w-5 h-5 text-swachh-600 mb-2" />
          <div className="font-bold text-sm text-forest-950">Claim Recycling Points</div>
          <p className="text-xs text-slate-600 mt-1">Log plastic, paper, or e-waste drops</p>
        </button>
      </div>

      {/* Source Segregation Guide */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-swachh-700" />
          <h3 className="text-lg font-bold text-forest-950 font-display">
            4-Stream Source Segregation Guide (Jabalpur Municipal Standard)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEGREGATION_CARDS.map((card) => (
            <div key={card.title} className={`rounded-2xl border p-5 ${card.color}`}>
              <div className="flex items-center gap-2.5 mb-2">
                <span className={`w-3 h-3 rounded-full ${card.dot}`} />
                <h4 className="font-bold text-forest-950 text-sm sm:text-base">{card.title}</h4>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{card.items}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ward-Level Snapshot */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-swachh-700" />
            <h3 className="text-lg font-bold text-forest-950 font-display">
              Live Ward & Market Cleanliness Snapshot
            </h3>
          </div>
          <DemoBadge label="Sample Ward Telemetry + Live Reports" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {focusWards.map((ward) => {
            const wardComplaints = complaints.filter(
              (c) => c.ward === ward.name && c.status !== 'Resolved'
            ).length;
            const wardOverflow = hotspots.filter(
              (h) => h.ward === ward.name && h.type === 'overflowing' && h.status !== 'Resolved'
            ).length;
            const needsAttention = wardComplaints > 0 || wardOverflow > 0;

            return (
              <div
                key={ward.id}
                className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-forest-950 text-base">{ward.name}</span>
                    {ward.priorityFocus && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-swachh-800">
                        Priority Zone
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ward.zone} • ~{ward.households.toLocaleString()} households
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600">
                    Open Complaints: <strong className="text-slate-900">{wardComplaints}</strong>
                  </span>
                  {needsAttention ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Active Pickup Needed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Normal Service
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Citizen Privacy Note */}
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-forest-900">
        <ShieldCheck className="w-5 h-5 text-swachh-700 shrink-0 mt-0.5" />
        <div>
          <strong>Data Minimization Guarantee:</strong> Citizens can submit waste reports and track
          resolutions using generated Tracking IDs without creating accounts or sharing phone
          numbers, emails, or government IDs.
        </div>
      </div>
    </div>
  );
}
