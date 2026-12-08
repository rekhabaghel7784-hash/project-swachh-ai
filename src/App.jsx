import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/common/Badges';
import AppShell from './components/layout/AppShell';
import CitizenPortalSection from './sections/CitizenPortalSection';
import ComplaintTrackingSection from './sections/ComplaintTrackingSection';
import HomeSection from './sections/HomeSection';
import RecyclingRewardsSection from './sections/RecyclingRewardsSection';
import {
  generateTrackingId,
  loadPersistedState,
  resetPersistedState,
  savePersistedState
} from './services/storageService';

const WasteClassificationSection = lazy(() => import('./sections/WasteClassificationSection'));
const HotspotMapSection = lazy(() => import('./sections/HotspotMapSection'));
const RouteOptimizationSection = lazy(() => import('./sections/RouteOptimizationSection'));
const AdminDashboardSection = lazy(() => import('./sections/AdminDashboardSection'));

function SectionLoader() {
  return (
    <div className="bg-white rounded-2xl border border-emerald-100 p-12 flex flex-col items-center justify-center gap-3 text-slate-600 shadow-sm">
      <Loader2 className="w-7 h-7 animate-spin text-swachh-600" />
      <span className="text-sm font-medium">Loading Swachh AI module...</span>
    </div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [toast, setToast] = useState(null);
  const [store, setStore] = useState(() => loadPersistedState().state);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const commitStore = useCallback(
    (updater) => {
      setStore((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const result = savePersistedState(next);
        if (!result.ok && result.error) {
          notify(result.error, 'error');
        }
        return next;
      });
    },
    [notify]
  );

  const handleAddHotspot = useCallback(
    (payload) => {
      const newHotspot = {
        id: generateTrackingId('HSP'),
        status: 'Active',
        isDemo: false,
        createdAt: new Date().toISOString(),
        ...payload
      };
      commitStore((prev) => ({
        ...prev,
        hotspots: [newHotspot, ...prev.hotspots]
      }));
    },
    [commitStore]
  );

  const handleResolveHotspot = useCallback(
    (hotspotId) => {
      commitStore((prev) => ({
        ...prev,
        hotspots: prev.hotspots.map((h) =>
          h.id === hotspotId ? { ...h, status: 'Resolved' } : h
        )
      }));
    },
    [commitStore]
  );

  const handleSubmitComplaint = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const created = {
        id: generateTrackingId('SWC-JBP'),
        status: 'Pending',
        isDemo: false,
        createdAt: now,
        updatedAt: now,
        ...payload
      };
      commitStore((prev) => ({
        ...prev,
        complaints: [created, ...prev.complaints]
      }));
      return created;
    },
    [commitStore]
  );

  const handleUpdateComplaintStatus = useCallback(
    (complaintId, nextStatus) => {
      const now = new Date().toISOString();
      commitStore((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId ? { ...c, status: nextStatus, updatedAt: now } : c
        )
      }));
    },
    [commitStore]
  );

  const handleAddRecyclingLog = useCallback(
    (payload) => {
      const newLog = {
        id: generateTrackingId('REC'),
        citizenAlias: 'You (Active Citizen)',
        isDemo: false,
        createdAt: new Date().toISOString(),
        ...payload
      };
      commitStore((prev) => ({
        ...prev,
        recyclingLogs: [newLog, ...prev.recyclingLogs]
      }));
    },
    [commitStore]
  );

  const handleRecordClassification = useCallback(
    (entry) => {
      const record = {
        id: generateTrackingId('CLS'),
        createdAt: new Date().toISOString(),
        ...entry
      };
      commitStore((prev) => ({
        ...prev,
        classificationHistory: [record, ...prev.classificationHistory].slice(0, 25),
        classificationStats: prev.classificationStats.map((stat) =>
          stat.category === entry.category ? { ...stat, count: stat.count + 1 } : stat
        )
      }));
    },
    [commitStore]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetPersistedState();
    setStore(fresh);
    notify('Demo data restored to initial Jabalpur baseline.');
  }, [notify]);

  const userPoints = useMemo(
    () => store.recyclingLogs.reduce((sum, item) => sum + Number(item.points || 0), 0),
    [store.recyclingLogs]
  );

  const openComplaintsCount = useMemo(
    () => store.complaints.filter((c) => c.status !== 'Resolved').length,
    [store.complaints]
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return (
          <HomeSection
            hotspots={store.hotspots}
            complaints={store.complaints}
            recyclingLogs={store.recyclingLogs}
            classificationStats={store.classificationStats}
            onNavigate={setActiveSection}
          />
        );
      case 'citizen':
        return (
          <CitizenPortalSection
            hotspots={store.hotspots}
            complaints={store.complaints}
            userPoints={userPoints}
            onNavigate={setActiveSection}
          />
        );
      case 'classify':
        return (
          <Suspense fallback={<SectionLoader />}>
            <WasteClassificationSection
              classificationHistory={store.classificationHistory}
              onRecordClassification={handleRecordClassification}
              onNotify={notify}
            />
          </Suspense>
        );
      case 'hotspots':
        return (
          <Suspense fallback={<SectionLoader />}>
            <HotspotMapSection
              hotspots={store.hotspots}
              onAddHotspot={handleAddHotspot}
              onNotify={notify}
            />
          </Suspense>
        );
      case 'routes':
        return (
          <Suspense fallback={<SectionLoader />}>
            <RouteOptimizationSection hotspots={store.hotspots} />
          </Suspense>
        );
      case 'complaints':
        return (
          <ComplaintTrackingSection
            complaints={store.complaints}
            onSubmitComplaint={handleSubmitComplaint}
            onNotify={notify}
          />
        );
      case 'rewards':
        return (
          <RecyclingRewardsSection
            recyclingLogs={store.recyclingLogs}
            userPoints={userPoints}
            onAddRecyclingLog={handleAddRecyclingLog}
            onNotify={notify}
          />
        );
      case 'admin':
        return (
          <Suspense fallback={<SectionLoader />}>
            <AdminDashboardSection
              complaints={store.complaints}
              hotspots={store.hotspots}
              classificationStats={store.classificationStats}
              recyclingLogs={store.recyclingLogs}
              onUpdateComplaintStatus={handleUpdateComplaintStatus}
              onResolveHotspot={handleResolveHotspot}
              onNotify={notify}
            />
          </Suspense>
        );
      default:
        return null;
    }
  };

  return (
    <AppShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      openComplaintsCount={openComplaintsCount}
      userPoints={userPoints}
      onResetDemo={handleResetDemo}
      toast={toast}
      onDismissToast={() => setToast(null)}
    >
      <ErrorBoundary>{renderSection()}</ErrorBoundary>
    </AppShell>
  );
}
