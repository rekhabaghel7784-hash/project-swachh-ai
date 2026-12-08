import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Camera,
  ClipboardCheck,
  Home,
  Leaf,
  MapPin,
  Menu,
  RotateCcw,
  Route,
  ShieldCheck,
  Users,
  X
} from 'lucide-react';

export const NAV_SECTIONS = [
  { id: 'home', label: 'Home', icon: Home, group: 'Overview' },
  { id: 'citizen', label: 'Citizen Portal', icon: Users, group: 'Citizen Services' },
  { id: 'classify', label: 'Waste Classification', icon: Camera, group: 'AI & Mapping' },
  { id: 'hotspots', label: 'Hotspot Map', icon: MapPin, group: 'AI & Mapping' },
  { id: 'routes', label: 'Route Optimization', icon: Route, group: 'Operations' },
  { id: 'complaints', label: 'Complaint Tracking', icon: ClipboardCheck, group: 'Citizen Services' },
  { id: 'rewards', label: 'Recycling Rewards', icon: Award, group: 'Citizen Services' },
  { id: 'admin', label: 'Admin Dashboard', icon: BarChart3, group: 'Operations' }
];

export default function AppShell({
  activeSection,
  onNavigate,
  openComplaintsCount,
  userPoints,
  onResetDemo,
  toast,
  onDismissToast,
  children
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f9f6] text-slate-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-emerald-100 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-forest-900 hover:bg-emerald-50 border border-emerald-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center shadow-sm group-hover:bg-swachh-700 transition-colors">
                <Leaf className="w-5 h-5 text-emerald-300" />
              </div>
              <div>
                <div className="font-display font-extrabold text-base sm:text-lg tracking-tight text-forest-950 leading-none">
                  PROJECT <span className="text-swachh-600">SWACHH AI</span>
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                  Cleaner Streets, Smarter Cities • Jabalpur
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Quick Links */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Top quick navigation">
            {NAV_SECTIONS.slice(0, 6).map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-emerald-50 text-swachh-700 border border-emerald-200'
                      : 'text-slate-600 hover:text-forest-950 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Status & CTA */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleNav('rewards')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-forest-900 hover:bg-emerald-100 transition-colors"
              title="View your Swachh Reward Points"
            >
              <Award className="w-3.5 h-3.5 text-swachh-600" />
              <span>{userPoints} pts</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('complaints')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-swachh-600 hover:bg-swachh-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Report Issue</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Sidebar + Content */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-forest-900 text-white min-h-[calc(100vh-4rem)] p-4 justify-between">
          <div className="space-y-6">
            <div className="px-3 py-2.5 rounded-xl bg-forest-800/70 border border-emerald-800/60">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-emerald-300">
                Focus Region
              </div>
              <div className="text-sm font-bold text-white mt-0.5">Jabalpur, MP</div>
              <div className="text-xs text-emerald-200/80 mt-0.5">
                Badanpur • Shakti Nagar • Markets
              </div>
            </div>

            <nav className="space-y-1.5" aria-label="Sidebar navigation">
              {NAV_SECTIONS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-swachh-600 text-white shadow-md shadow-black/20'
                        : 'text-emerald-100/85 hover:bg-forest-800 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-300'}`} />
                      {item.label}
                    </span>
                    {item.id === 'admin' && openComplaintsCount > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-400 text-forest-950">
                        {openComplaintsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 pt-4 border-t border-emerald-800/70">
            <div className="px-3 py-2.5 rounded-xl bg-forest-950/60 border border-emerald-800/50 text-xs text-emerald-100/80">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-300 mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Privacy-First Civic Tech
              </div>
              No phone numbers, Aadhaar, or sensitive personal data collected.
            </div>
            <button
              type="button"
              onClick={onResetDemo}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-200 hover:text-white bg-forest-800/60 hover:bg-forest-800 border border-emerald-700/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative w-72 max-w-[82vw] bg-forest-900 text-white h-full p-4 flex flex-col justify-between shadow-2xl overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-emerald-800">
                  <div className="flex items-center gap-2 font-display font-bold text-base">
                    <Leaf className="w-5 h-5 text-emerald-300" />
                    PROJECT SWACHH AI
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-forest-800 text-emerald-200"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {NAV_SECTIONS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-swachh-600 text-white'
                            : 'text-emerald-100/90 hover:bg-forest-800'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4 text-emerald-300" />
                          {item.label}
                        </span>
                        {item.id === 'admin' && openComplaintsCount > 0 && (
                          <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-400 text-forest-950">
                            {openComplaintsCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setMobileMenuOpen(false);
                }}
                className="mt-6 w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-emerald-200 bg-forest-800 border border-emerald-700/60"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data
              </button>
            </aside>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {toast && (
            <div
              role="status"
              className={`mb-5 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-sm text-sm font-medium ${
                toast.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-forest-900'
              }`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={onDismissToast}
                className="p-1 rounded hover:bg-black/5"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div key={activeSection} className="animate-section-in">
            {children}
          </div>

          <footer className="mt-12 pt-6 border-t border-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              <strong className="text-forest-900">PROJECT SWACHH AI</strong> — Smart Waste
              Management & Civic Sustainability Platform for Jabalpur (Badanpur, Shakti Nagar &
              Local Markets).
            </div>
            <div>
              Persistent local storage active • Sample city records clearly badged as Demo Data.
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
