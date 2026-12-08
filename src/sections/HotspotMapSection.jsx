import React, { useMemo, useState } from 'react';
import { Filter, MapPin, PlusCircle } from 'lucide-react';
import { DemoBadge, SectionHeader } from '../components/common/Badges';
import JabalpurMap from '../components/maps/JabalpurMap';
import { HOTSPOT_TYPES, JABALPUR_WARDS } from '../data/jabalpurData';

export default function HotspotMapSection({ hotspots, onAddHotspot, onNotify }) {
  const [selectedType, setSelectedType] = useState('all');
  const [selectedWard, setSelectedWard] = useState('all');
  const [pickMode, setPickMode] = useState(false);

  const [form, setForm] = useState({
    title: '',
    ward: 'Badanpur',
    type: 'reported',
    severity: 'High',
    estimatedLoadKg: '250',
    lat: 23.1332,
    lng: 79.9086,
    notes: ''
  });
  const [errors, setErrors] = useState({});

  const filteredHotspots = useMemo(() => {
    return hotspots.filter((spot) => {
      if (spot.status === 'Resolved') return false;
      if (selectedType !== 'all' && spot.type !== selectedType) return false;
      if (selectedWard !== 'all' && spot.ward !== selectedWard) return false;
      return true;
    });
  }, [hotspots, selectedType, selectedWard]);

  const handleWardSelect = (wardName) => {
    const wardObj = JABALPUR_WARDS.find((w) => w.name === wardName);
    setForm((prev) => ({
      ...prev,
      ward: wardName,
      lat: wardObj ? wardObj.lat : prev.lat,
      lng: wardObj ? wardObj.lng : prev.lng
    }));
  };

  const handleMapPick = ({ lat, lng }) => {
    setForm((prev) => ({ ...prev, lat, lng }));
    setPickMode(false);
    onNotify(`Map coordinates captured: ${lat}, ${lng}`);
  };

  const validateAndSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 5) {
      nextErrors.title = 'Enter a descriptive hotspot title (at least 5 characters).';
    }
    const loadNum = Number(form.estimatedLoadKg);
    if (!Number.isFinite(loadNum) || loadNum < 10 || loadNum > 5000) {
      nextErrors.estimatedLoadKg = 'Estimated load must be between 10 and 5000 kg.';
    }
    if (!form.notes.trim() || form.notes.trim().length < 8) {
      nextErrors.notes = 'Add short condition notes (at least 8 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onAddHotspot({
      title: form.title.trim(),
      ward: form.ward,
      type: form.type,
      severity: form.severity,
      estimatedLoadKg: Math.round(loadNum),
      lat: Number(form.lat),
      lng: Number(form.lng),
      notes: form.notes.trim()
    });

    setForm((prev) => ({
      ...prev,
      title: '',
      notes: ''
    }));
    onNotify(`New garbage hotspot mapped in ${form.ward}!`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="OpenStreetMap + Leaflet Geolocation"
        title="Jabalpur Garbage Hotspot Mapping"
        description="Inspect collection points, overflowing bins, residential colonies, markets, and citizen-reported dumping zones across Jabalpur."
        rightSlot={<DemoBadge label="Sample Locations + User Reports" />}
      />

      {/* Legend & Filters */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Filter className="w-4 h-4 text-swachh-700" />
            Filter Markers ({filteredHotspots.length} visible)
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="ward-filter" className="text-xs font-semibold text-slate-600">
              Ward:
            </label>
            <select
              id="ward-filter"
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-emerald-200 text-xs font-medium bg-emerald-50/40"
            >
              <option value="all">All Jabalpur Wards</option>
              {JABALPUR_WARDS.map((w) => (
                <option key={w.id} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              selectedType === 'all'
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Conditions
          </button>
          {Object.entries(HOTSPOT_TYPES).map(([key, meta]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedType(key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                selectedType === key
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: meta.color }}
              />
              {meta.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Report Form */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-3">
          {pickMode && (
            <div className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-semibold flex items-center justify-between">
              <span>Click anywhere on the Jabalpur map to drop a pin for your new hotspot report.</span>
              <button
                type="button"
                onClick={() => setPickMode(false)}
                className="underline font-bold"
              >
                Cancel Pin Mode
              </button>
            </div>
          )}

          <JabalpurMap
            hotspots={filteredHotspots}
            heightClass="h-[480px]"
            pickMode={pickMode}
            pickedCoords={{ lat: form.lat, lng: form.lng }}
            onPickCoords={handleMapPick}
          />
        </div>

        {/* Report New Hotspot Form */}
        <form
          onSubmit={validateAndSubmit}
          className="xl:col-span-4 bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-swachh-600" />
              <h3 className="font-bold text-forest-950 font-display text-base">
                Report New Hotspot
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setPickMode((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                pickMode
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-emerald-50 text-swachh-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              {pickMode ? 'Picking on Map...' : 'Pick on Map'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Location / Landmark Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Shakti Nagar Lane 5 Corner Bin"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-swachh-500"
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ward *</label>
              <select
                value={form.ward}
                onChange={(e) => handleWardSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {JABALPUR_WARDS.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Condition *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {Object.entries(HOTSPOT_TYPES).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Est. Load (kg)
              </label>
              <input
                type="number"
                min="10"
                max="5000"
                value={form.estimatedLoadKg}
                onChange={(e) => setForm({ ...form, estimatedLoadKg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              {errors.estimatedLoadKg && (
                <p className="text-xs text-red-600 mt-1">{errors.estimatedLoadKg}</p>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-xl flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-swachh-700 shrink-0" />
            <span>
              Coordinates: <strong>{form.lat}</strong>, <strong>{form.lng}</strong>
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Condition Notes *
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Describe waste type (e.g. overflowing market wet waste, mixed plastics)..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-swachh-500"
            />
            {errors.notes && <p className="text-xs text-red-600 mt-1">{errors.notes}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-swachh-600 hover:bg-swachh-700 text-white font-bold text-sm shadow-sm transition-colors"
          >
            Publish Hotspot to Jabalpur Map
          </button>
        </form>
      </div>
    </div>
  );
}
