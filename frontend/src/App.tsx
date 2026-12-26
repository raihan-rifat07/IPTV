import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useThemeStore } from './store/themeStore';
import { usePlayerStore } from './store/playerStore';
import { useChannelStore } from './store/channelStore';
import { FEATURED_CHANNELS } from './data/channels';
import MiniPlayer from './components/player/MiniPlayer';
import Scene from './three/Scene';
import { Loader } from './components/beui/loader';

const IPTVViewer = lazy(() => import('./pages/IPTVViewer'));
const Favorites  = lazy(() => import('./pages/Favorites'));

function PageLoader() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, minHeight: '100vh', background: '#0a0a0a', color: '#fff' }}>
      <Loader variant="spinner" size={36} />
      <span style={{ fontSize: '.85rem', color: 'rgba(255,255,255,.6)' }}>Loading IPTV…</span>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { theme } = useThemeStore();
  const { currentChannel, isMiniPlayer, setChannel } = usePlayerStore();
  const { addToHistory } = useChannelStore();

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  const handleMiniNext = () => {

    const pool = FEATURED_CHANNELS;
    const list = pool.filter(c => c.status !== 'offline');
    const source = list.length > 0 ? list : pool;
    const idx = currentChannel ? source.findIndex(c => c.id === currentChannel.id) : -1;
    const next = idx === -1 ? source[0] : source[(idx + 1) % source.length];
    if (next) {
      setChannel(next);
      addToHistory(next);
    }
  };

  return (
    <>
      <div className="bgimg" />
      <Scene className="scene-bg" />
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"          element={<IPTVViewer />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {isMiniPlayer && currentChannel && (
        <MiniPlayer channel={currentChannel} onNext={handleMiniNext} />
      )}
    </>
  );
}
