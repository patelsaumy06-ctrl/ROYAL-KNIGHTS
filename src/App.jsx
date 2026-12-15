import Info from './pages/Info';
import { demo } from './services/demo';
import { useSyncExternalStore, useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { G, css } from './styles/theme';
import { api } from './services/api';
import { backendApi } from './services/backendApi';
import { useNgoRealtimeData } from './hooks/useNgoRealtimeData';
import { useOfflineSync } from './hooks/useOfflineSync';
import { useMediaQuery } from './hooks/useMediaQuery';
import { GOOGLE_MAPS_API_KEY } from './services/maps';
import { calculateRiskScore } from './core';
import { buildIntelligenceSnapshot } from './services/intelligence';
import { fetchWeather, FALLBACK_WEATHER, DEFAULT_WEATHER_COORDS } from './services/weather';
import { logoutUser, onAuthChange } from './services/authService';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import QuickActionMenu from './components/QuickActionMenu';
import AIAssistant from './components/AIAssistant';
import WalkthroughOverlay from './components/WalkthroughOverlay';
import { AnimatePresence, motion } from 'framer-motion';
const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Insights = lazy(() => import('./pages/Insights'));
const Map = lazy(() => import('./pages/Map'));
const Upload = lazy(() => import('./pages/Upload'));
const Volunteers = lazy(() => import('./pages/Volunteers'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Reports = lazy(() => import('./pages/Reports'));
import Auth from './pages/Auth';
const CommunityNeeds = lazy(() => import('./pages/CommunityNeeds'));
const CrisisPipeline = lazy(() => import('./pages/CrisisPipeline'));
import EmergencyMode from './components/EmergencyMode';
import { usePageSEO } from './hooks/usePageSEO';
import { usePageRoute } from './hooks/usePageRoute';
import NotFound from './components/NotFound';

const defaultIntelligence = {
  predictions: [],
  prioritizedTasks: [],
  recommendations: [],
  hotspotList: [],
  impact: {
    peopleHelped: 0,
    tasksCompleted: 0,
    activeTasks: 0,
    responseTimeImprovementPct: 0,
    resourceDistributionEfficiencyPct: 0,
    volunteerUtilizationPct: 0,
  },
  impactTrend: [],
};

export default function App() {
  const [page, setPage] = usePageRoute();
  const [navCtx, setNavCtx] = useState(null);
  const [ngo, setNgo] = useState(null);

  useEffect(() => {
    const clearHistoryContext = () => setNavCtx(null);
    window.addEventListener('popstate', clearHistoryContext);
    return () => window.removeEventListener('popstate', clearHistoryContext);
  }, []);

  // Dynamic SEO meta and title synchronization on route/state change
  usePageSEO(page);

  useEffect(() => {
    if (ngo && (page === 'portal' || page === 'signup')) setPage('landing', true);
  }, [ngo, page, setPage]);

  const [showTour, setShowTour] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [smartMode, setSmartMode] = useState(true);
  const [manualEmergencyPauseUntil, setManualEmergencyPauseUntil] = useState(0);
  const [realtimeSimEnabled, setRealtimeSimEnabled] = useState(false);
  const [riskModel, setRiskModel] = useState({ score: 0, level: 'stable', autoEmergency: false });
  const [realWeather, setRealWeather] = useState(FALLBACK_WEATHER);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [members, setVolunteers] = useState([]);
  const sample = useSyncExternalStore(demo.subscribe, demo.read);
  const volunteers = sample?.volunteers ?? members;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isMobile, isTablet, isDesktop } = useMediaQuery();
  const [aiSnapshot, setAiSnapshot] = useState({
    leadMessage: 'Monitoring incoming reports.',
    deployMessage: 'No urgent deployment recommended yet.',
    confidence: 70,
    riskScore: 0,
  });
  const realEmail = ngo?.demo ? undefined : ngo?.email;
  const live = useNgoRealtimeData(realEmail);
  const liveNeeds = sample?.needs ?? live.needs;
  const liveNotifications = sample?.notifications ?? live.notifications;
  const unreadCount = sample ? sample.notifications.filter(n => !n.read).length : live.unreadCount;

  // Close sidebar on resize to desktop
  useEffect(() => {
    if (isDesktop) setSidebarOpen(false);
  }, [isDesktop]);

  // Lock body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen && !isDesktop) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
    return () => document.body.classList.remove('sidebar-open');
  }, [sidebarOpen, isDesktop]);

  const evaluateEmergency = useCallback(async () => {
    const needs = liveNeeds || [];
    const notifs = liveNotifications || [];
    const vols = volunteers || [];
    const unresolved = (needs || []).filter((n) => n.status !== 'resolved');
    const urgent = unresolved.filter((n) => n.priority === 'urgent');
    const keywordPool = [
      ...unresolved.map((n) => `${n.category} ${n.location}`),
      ...notifs.slice(0, 8).map((n) => `${n.title} ${n.body}`),
    ]
      .join(' ')
      .toLowerCase();
    const keywords = ['flood', 'dengue', 'fire', 'rescue', 'medical'].filter((k) => keywordPool.includes(k));
    const model = calculateRiskScore({
      reportCount: unresolved.length + (notifs || []).filter((n) => n.type === 'urgent').length,
      keywords,
      weather: realWeather || FALLBACK_WEATHER,
    });

    // If emergency is already manually active, boost risk score to reflect critical state
    if (emergency) {
      const boostedScore = Math.max(model.score, 75 + urgent.length * 5);
      const boostedModel = { ...model, score: Math.min(100, boostedScore), level: 'critical', autoEmergency: true };
      setRiskModel(boostedModel);
      setAiSnapshot({
        leadMessage: `🚨 EMERGENCY ACTIVE — ${urgent.length} urgent tasks require immediate attention. ${unresolved.length} total incidents under management.`,
        deployMessage: urgent[0]
          ? `Deploy ${Math.max(1, urgent[0].volunteers - urgent[0].assigned)} volunteers near ${urgent[0].location}.`
          : 'All available volunteers are being dispatched to critical zones.',
        confidence: Math.max(75, Math.min(99, Math.round(70 + boostedScore * 0.25 + vols.filter(v => v.available).length))),
        riskScore: boostedModel.score,
      });
      return;
    }

    setRiskModel(model);
    const isManualPauseActive = Date.now() < manualEmergencyPauseUntil;
    setEmergency(!isManualPauseActive && model.autoEmergency);
    setAiSnapshot({
      leadMessage: model.autoEmergency 
        ? `High risk detected. ${urgent.length} urgent tasks require immediate attention.`
        : `System stable. ${urgent.length} urgent tasks under observation.`,
      deployMessage: urgent[0] 
        ? `Deploy ${Math.max(1, urgent[0].volunteers - urgent[0].assigned)} volunteers near ${urgent[0].location}.`
        : 'Rebalance teams to improve response coverage.',
      confidence: Math.max(55, Math.min(99, Math.round(60 + model.score * 0.35 + vols.filter(v => v.available).length))),
      riskScore: model.score,
    });
  }, [liveNeeds, liveNotifications, manualEmergencyPauseUntil, volunteers, realWeather, emergency]);

  useEffect(() => {
    setWeatherLoading(true);
    fetchWeather(DEFAULT_WEATHER_COORDS.lat, DEFAULT_WEATHER_COORDS.lon)
      .then((w) => {
        if (w) setRealWeather(w);
      })
      .catch((err) => console.error('Weather fetch failed', err))
      .finally(() => setWeatherLoading(false));

    // Restore Firebase Auth session & token on page load/refresh
    let restoring = true;
    const unsubscribe = onAuthChange(async (user) => {
      const initial = restoring;
      restoring = false;
      if (demo.read()) return;
      if (!user) {
        api.setAccount(null);
        backendApi.clearToken();
        setNgo(null);
      } else if (initial) {
        try {
          const token = await user.getIdToken();
          if (demo.read()) return;
          backendApi.setToken(token);
          const email = user.email || `guest_${user.uid.substring(0, 5)}@Needlink.org`;
          api.setAccount(email);
          localStorage.setItem('Needlink_current_ngo_email', email);
          setNgo((prev) => prev || {
            email,
            name: user.displayName || email,
            type: 'Relief NGO',
            firebaseIdToken: token,
          });
        } catch (e) {
          console.warn('[App] Error getting token on auth change:', e);
        }
      }
    });

    return () => unsubscribe?.();
  }, []);

  useEffect(() => {
    if (!ngo) return;
    evaluateEmergency();
  }, [ngo, evaluateEmergency]);

  useEffect(() => {
    if (!ngo || !realtimeSimEnabled) return undefined;
    let disposed = false;
    let busy = false;

    const tick = async () => {
      if (busy || disposed) return;
      busy = true;
      try {
        await api.simulateIncident();
        if (Math.random() > 0.65) {
          await api.activateEmergencyMode();
        }
        await evaluateEmergency();
      } catch (error) {
        console.error('Realtime simulation tick failed', error);
      } finally {
        busy = false;
      }
    };

    tick();
    const handle = setInterval(tick, 12000);
    return () => {
      disposed = true;
      clearInterval(handle);
    };
  }, [ngo, realtimeSimEnabled, evaluateEmergency]);

  const { isOnline, cachedNeeds } = useOfflineSync({
    ngoEmail: realEmail,
    needs: liveNeeds,
    onReconnectSync: async () => {
      await evaluateEmergency();
    },
  });

  const effectiveNeeds = isOnline || ngo?.demo || liveNeeds.length ? liveNeeds : cachedNeeds;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableNeeds = useMemo(() => effectiveNeeds, [JSON.stringify(effectiveNeeds)]);

  useEffect(() => {
    if (!ngo || ngo.demo) {
      setVolunteers([]);
      return undefined;
    }
    let active = true;
    api
      .getVolunteers()
      .then((items) => {
        if (active) setVolunteers(Array.isArray(items) ? items : []);
      })
      .catch(() => {
        if (active) setVolunteers([]);
      });
    return () => {
      active = false;
    };
  }, [ngo, page, stableNeeds]);

  const intelligence = useMemo(() => {
    if (!ngo) return defaultIntelligence;
    return buildIntelligenceSnapshot({
      needs: stableNeeds,
      notifications: liveNotifications,
      volunteers,
      smartMode,
    });
  }, [ngo, stableNeeds, liveNotifications, volunteers, smartMode]);

  const handleLogin = async (account) => {
    api.setAccount(account.email);
    if (account.demo) {
      setSmartMode(true);
      setNgo(account);
      setPage('dashboard', true);
      return;
    }
    backendApi.setToken(account.firebaseIdToken);
    localStorage.setItem('Needlink_current_ngo_email', account.email);
    setNgo(account);
    if (page === 'portal' || page === 'signup') setPage('landing', true);
    const tourKey = `Needlink_tour_seen_${account.email}`;
    if (!localStorage.getItem(tourKey)) setShowTour(true);
  };

  const handleLogout = async () => {
    if (ngo?.demo) {
      demo.close();
    } else {
      await logoutUser();
      backendApi.clearToken();
      localStorage.removeItem('Needlink_current_ngo_email');
    }
    api.setAccount(null);
    setNgo(null);
    setPage('portal');
    setShowTour(false);
    setEmergency(false);
    setManualEmergencyPauseUntil(0);
    setRealtimeSimEnabled(false);
    setSidebarOpen(false);
  };

  const handleDeactivateEmergency = () => {
    setEmergency(false);
    setManualEmergencyPauseUntil(Date.now() + 5 * 60 * 1000);
  };

  const handleNav = (p, ctx = null) => {
    setPage(p);
    setNavCtx(ctx);
  };
  const clearNavCtx = useCallback(() => setNavCtx(null), []);
  const sidebarNav = (p) => {
    setNavCtx(null);
    setPage(p);
    if (!isDesktop) setSidebarOpen(false);
  };

  if (page === 'notFound') return <NotFound />;

  if (['privacy', 'terms', 'about'].includes(page)) {
    return <Info page={page} signedIn={!!ngo} onNav={handleNav} />;
  }

  if (!ngo) {
    return <Auth onLogin={handleLogin} mode={page === 'signup' ? 'signup' : 'signin'} onModeChange={mode => setPage(mode === 'signup' ? 'signup' : 'portal')} />;
  }

  const pages = {
    notifications: <section style={{ padding: 24, color: G.t1 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Alerts</h1>
      {!liveNotifications.length && <p>No alerts to show.</p>}
      {liveNotifications.map(item => <article key={item.id} style={css.card({ padding: 16, marginBottom: 10 })}>
        <h2 style={{ fontWeight: 600 }}>{item.title}</h2><p style={{ color: G.t2 }}>{item.body}</p>
      </article>)}
    </section>,
    landing: <Landing needs={stableNeeds} volunteers={volunteers} onNav={handleNav} />,
    dashboard: <Dashboard volunteers={volunteers} intelligence={intelligence} onNav={handleNav} emergency={emergency} setEmergency={setEmergency} onDeactivateEmergency={handleDeactivateEmergency} evaluateEmergency={evaluateEmergency} riskScore={riskModel.score} needsOverride={stableNeeds} />,
    insights: <Insights onNav={handleNav} onEmergencyActivated={evaluateEmergency} intelligence={intelligence} smartMode={smartMode} />,
    map: <Map onNav={handleNav} initialTask={navCtx} emergency={emergency} riskScore={riskModel.score} needsOverride={effectiveNeeds} ngoEmail={ngo?.email} />,
    communityNeeds: <CommunityNeeds onNav={handleNav} intelligence={intelligence} />,
    pipeline: <CrisisPipeline onNav={handleNav} intelligence={intelligence} />,
    upload: <Upload ngoEmail={ngo?.email} onImportSuccess={() => evaluateEmergency()} />,
    volunteers: <Volunteers initialTask={navCtx} needsOverride={effectiveNeeds} intelligence={intelligence} smartMode={smartMode} />,
    tasks: <Tasks onNav={handleNav} taskDraft={navCtx} onConsumeTaskDraft={clearNavCtx} emergency={emergency} prioritizedTasks={intelligence.prioritizedTasks} />,
    reports: <Reports intelligence={intelligence} />,

  };

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <div style={{ display: 'flex', height: '100dvh', width: '100vw', background: G.bg, fontFamily: "'Inter',sans-serif", overflow: 'hidden', boxShadow: emergency ? 'inset 0 0 0 2px rgba(239,68,68,0.4), inset 0 0 140px rgba(239,68,68,0.12)' : undefined }}>
        {/* Sidebar backdrop for mobile */}
        {!isDesktop && (
          <div
            className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <Sidebar
          active={page}
          onNav={sidebarNav}
          ngo={ngo}
          onLogout={handleLogout}
          unreadCount={unreadCount}
          isMobile={!isDesktop}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div style={{
          marginLeft: isDesktop ? 240 : 0,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100dvh',
          width: isDesktop ? 'calc(100vw - 240px)' : '100vw',
          minWidth: 0,
        }}>
          <TopBar
            page={page}
            needs={stableNeeds}
            volunteers={volunteers}
            onNav={sidebarNav}
            ngo={ngo}
            unreadCount={unreadCount}
            smartMode={smartMode}
            onToggleSmartMode={() => setSmartMode((prev) => !prev)}
            realtimeSimEnabled={realtimeSimEnabled}
            onToggleRealtimeSimulation={() => setRealtimeSimEnabled((prev) => !prev)}
            isMobile={isMobile}
            isTablet={isTablet}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />
          <main style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
            <AnimatePresence mode="wait">
              <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} style={{ height: '100%' }}>
                <Suspense fallback={<div role="status" style={{ padding: 24 }}>Loading page…</div>}>{pages[page] || pages.landing}</Suspense>
              </motion.div>
            </AnimatePresence>
          </main>
          {isMobile && page !== 'landing' && <div aria-hidden style={{ background: 'white', flexShrink: 0, height: 'calc(60px + env(safe-area-inset-bottom))', borderTop: '1px solid ' + G.border }} />}
        </div>
        {(page !== 'landing' && page !== 'signin' && page !== 'signup') && (
          <>
            <QuickActionMenu
              isMobile={isMobile}
              onAction={async (act) => {
                if (act === 'task') handleNav('tasks', { openModal: true });
                if (act === 'volunteer') handleNav('volunteers', 'new');
                if (act === 'upload') handleNav('upload');
                if (act === 'emergency') {
                  await api.simulateIncident();
                  await evaluateEmergency();
                  setPage('dashboard');
                }
                if (act === 'smartAssign') handleNav('volunteers', { smartAssign: true });
              }}
            />
            <AIAssistant emergency={emergency} riskScore={riskModel.score} aiSnapshot={aiSnapshot} isMobile={isMobile} weatherLoading={weatherLoading} />
            {!isOnline && (
              <div style={{ position: 'fixed', right: isMobile ? 12 : 24, bottom: isMobile ? 68 : 24, padding: '8px 12px', borderRadius: 10, background: 'rgba(180,83,9,0.95)', color: '#fff', fontSize: 12, zIndex: 1200 }}>
                Offline mode: showing cached crisis data
              </div>
            )}
          </>
        )}
        {showTour && (
          <WalkthroughOverlay
            onComplete={() => {
              setShowTour(false);
              if (ngo?.email) localStorage.setItem(`Needlink_tour_seen_${ngo.email}`, 'true');
            }}
            onNav={handleNav}
          />
        )}
      </div>
    </APIProvider>
  );
}
