import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Cpu, Database, Sparkles } from 'lucide-react';

export function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    'In Progress': 'bg-blue-50 text-blue-800 border-blue-200',
    Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Active: 'bg-red-50 text-red-700 border-red-200'
  };
  const icons = {
    Pending: <Clock className="w-3.5 h-3.5" />,
    'In Progress': <AlertTriangle className="w-3.5 h-3.5" />,
    Resolved: <CheckCircle2 className="w-3.5 h-3.5" />,
    Active: <AlertTriangle className="w-3.5 h-3.5" />
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
}

export function DemoBadge({ label = 'Demo Data' }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
      <Database className="w-3 h-3 text-slate-500" />
      {label}
    </span>
  );
}

export function AiSourceBadge({ type = 'rule', label }) {
  if (type === 'real-ml') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300">
        <Cpu className="w-3.5 h-3.5 text-emerald-700" />
        {label || 'Real TensorFlow.js MobileNet v2'}
      </span>
    );
  }
  if (type === 'server-ai') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-900 text-emerald-200 border border-emerald-700">
        <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
        {label || 'AI-Generated Insight'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
      <Database className="w-3.5 h-3.5 text-slate-500" />
      {label || 'Rule-Based Demo Analytics'}
    </span>
  );
}

export function SectionHeader({ eyebrow, title, description, rightSlot }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-emerald-100">
      <div>
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-wider text-swachh-700 mb-1">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950 tracking-tight font-display">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-900">
          <h3 className="font-bold text-lg mb-1">Module encountered an error</h3>
          <p className="text-sm text-red-700 mb-3">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
          >
            Retry View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
