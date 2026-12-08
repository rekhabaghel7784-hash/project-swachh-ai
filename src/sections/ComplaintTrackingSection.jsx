import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Search,
  ShieldCheck,
  X
} from 'lucide-react';
import { DemoBadge, SectionHeader, StatusBadge } from '../components/common/Badges';
import { COMPLAINT_CATEGORIES, JABALPUR_WARDS } from '../data/jabalpurData';
import { compressImageFile } from '../services/imageUtils';

export default function ComplaintTrackingSection({ complaints, onSubmitComplaint, onNotify }) {
  const [form, setForm] = useState({
    ward: 'Badanpur',
    locationText: '',
    category: COMPLAINT_CATEGORIES[0],
    priority: 'High',
    description: '',
    alias: '',
    photoDataUrl: null
  });
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const { dataUrl } = await compressImageFile(file, 480, 0.72);
      setForm((prev) => ({ ...prev, photoDataUrl: dataUrl }));
    } catch (err) {
      setPhotoError(err.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.locationText.trim() || form.locationText.trim().length < 5) {
      nextErrors.locationText = 'Enter a street, landmark, or colony name (min 5 characters).';
    }
    if (!form.description.trim() || form.description.trim().length < 12) {
      nextErrors.description = 'Describe the sanitation issue clearly (min 12 characters).';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const created = onSubmitComplaint({
      ward: form.ward,
      locationText: form.locationText.trim(),
      category: form.category,
      priority: form.priority,
      description: form.description.trim(),
      alias: form.alias.trim() || 'Anonymous Citizen',
      photoDataUrl: form.photoDataUrl
    });

    setLastCreatedId(created.id);
    setForm({
      ward: form.ward,
      locationText: '',
      category: COMPLAINT_CATEGORIES[0],
      priority: 'High',
      description: '',
      alias: '',
      photoDataUrl: null
    });
    onNotify(`Complaint ${created.id} submitted to Jabalpur Sanitation Queue!`);
  };

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q) ||
        c.locationText.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Citizen-to-Authority Bridge"
        title="Citizen Complaint System & Live Tracking"
        description="Submit sanitation complaints with location details and photos, then track live Pending, In Progress, and Resolved status updates."
        rightSlot={<DemoBadge label="Demo Queue + Persistent Submissions" />}
      />

      {lastCreatedId && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-forest-950">
            <CheckCircle2 className="w-5 h-5 text-swachh-600 shrink-0" />
            <span>
              Complaint registered! Save your Tracking ID:{' '}
              <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">
                {lastCreatedId}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSearchQuery(lastCreatedId)}
            className="text-xs font-bold text-swachh-700 underline"
          >
            Filter Tracker to {lastCreatedId}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Submit Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <ClipboardCheck className="w-5 h-5 text-swachh-600" />
            <h3 className="font-bold text-forest-950 font-display text-lg">
              Report Garbage Problem
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ward / Area *
              </label>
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
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Street / Landmark Location *
            </label>
            <input
              type="text"
              value={form.locationText}
              onChange={(e) => setForm({ ...form, locationText: e.target.value })}
              placeholder="e.g., Shakti Nagar Main Gate near Sai Mandir"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-swachh-500"
            />
            {errors.locationText && (
              <p className="text-xs text-red-600 mt-1">{errors.locationText}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Urgency</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="High">High (Overflow / Health Risk)</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Display Alias (Optional)
              </label>
              <input
                type="text"
                maxLength={28}
                value={form.alias}
                onChange={(e) => setForm({ ...form, alias: e.target.value })}
                placeholder="e.g., Resident-SN"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Issue Description *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the garbage accumulation, bin status, or blocked drain..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-swachh-500"
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Attach Photo Evidence (Optional, JPG/PNG/WebP)
            </label>
            {form.photoDataUrl ? (
              <div className="relative inline-block">
                <img
                  src={form.photoDataUrl}
                  alt="Complaint evidence"
                  className="h-28 rounded-xl border border-emerald-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, photoDataUrl: null }))}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
                  aria-label="Remove attached photo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50 cursor-pointer text-xs font-semibold text-swachh-800">
                <Camera className="w-4 h-4" />
                <span>Upload Photograph (auto-compressed)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
            {photoError && <p className="text-xs text-red-600 mt-1">{photoError}</p>}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-swachh-700 shrink-0 mt-0.5" />
            <span>
              Privacy protection: Do not upload faces, vehicle plates, or personal phone numbers.
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-swachh-600 hover:bg-swachh-700 text-white font-bold text-sm shadow-sm transition-colors"
          >
            Submit Complaint & Generate Tracking ID
          </button>
        </form>

        {/* Right: Live Tracking List */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <h3 className="font-bold text-forest-950 font-display text-lg">
              Complaint Status Tracker ({filteredComplaints.length})
            </h3>
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID (SWC-JBP-1041) or ward..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-swachh-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  statusFilter === st
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
            {filteredComplaints.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No complaints match your search filter.
              </div>
            ) : (
              filteredComplaints.map((c) => (
                <article
                  key={c.id}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-200 bg-slate-50/40 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-forest-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {c.id}
                      </span>
                      <span className="text-xs font-bold text-slate-800">{c.ward}</span>
                      {c.isDemo && <DemoBadge label="Demo" />}
                    </div>
                    <StatusBadge status={c.status} />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-between">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-forest-950">
                        {c.category} — <span className="font-medium text-slate-700">{c.locationText}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{c.description}</p>
                      <div className="text-[11px] text-slate-400 pt-1">
                        Reported by {c.alias} • Priority: {c.priority} • Updated{' '}
                        {new Date(c.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    {c.photoDataUrl && (
                      <img
                        src={c.photoDataUrl}
                        alt={`Complaint ${c.id}`}
                        className="w-24 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
