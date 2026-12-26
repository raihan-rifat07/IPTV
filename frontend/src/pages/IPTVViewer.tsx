import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Search, ChevronLeft, Heart, Frown, PlugZap, Home, RadioTower,
  Newspaper, Music, Clapperboard, Baby, Trophy, Tv, Layers, Star, Film,
  Briefcase, BookOpen, Play, User,
} from 'lucide-react';
import KurumiPlayer from '../components/player/KurumiPlayer';
import ChannelLogo from '../components/ui/ChannelLogo';
import { FloatingHeader, FloatingSearch, FloatingDock } from '../components/ui/FloatingNav';
import { Button } from '../components/beui/button';
import { Input } from '../components/beui/input';
import { Tabs, TabsList, TabsTrigger } from '../components/beui/tabs';
import { Skeleton } from '../components/beui/skeleton';
import { EmptyState } from '../components/beui/empty-state';
import Reveal from '../components/ui/Reveal';
import { useChannelStore } from '../store/channelStore';
import { usePlayerStore } from '../store/playerStore';
import { loadStaticChannels } from '../lib/staticChannels';
import { FEATURED_CHANNELS } from '../data/channels';
import { Channel } from '../types';

/* IPTV home — monochrome floating shell on the same data.
   Filters: all / BD / IN / PK / JP / cartoon / fav / cat:<genre>,
   home groups BD → IN → PK → JP → Cartoon, categories derived from data (count >= 3).
   List is curated: only BD/IN/PK/JP + all cartoon channels, every stream live-tested.
   UI: beUI primitives (Button / Input / Tabs / Skeleton / EmptyState),
   Three.js ambient scene (App), floating sidebar on desktop, floating
   header + iOS dock on mobile. Player logic untouched. */

const PAGE_SIZE = 60;

const CAT_ICONS: Record<string, React.ReactNode> = {
  news: <Newspaper size={15} />,
  entertainment: <Film size={15} />,
  religious: <Star size={15} />,
  general: <Layers size={15} />,
  music: <Music size={15} />,
  movies: <Clapperboard size={15} />,
  business: <Briefcase size={15} />,
  kids: <Baby size={15} />,
  sports: <Trophy size={15} />,
  documentary: <BookOpen size={15} />,
};

const TITLES: Record<string, string> = {
  all: 'IPTV', BD: 'Bangladesh', IN: 'India', PK: 'Pakistan', JP: 'Japan', cartoon: 'Cartoon', fav: 'Favorites',
};

const COUNTRY_LABEL: Record<string, string> = {
  BD: 'Bangladesh', IN: 'India', PK: 'Pakistan', JP: 'Japan',
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

let toastId = 0;

export default function IPTVViewer({ initialFilter = 'all' }: { initialFilter?: string }) {
  const { toggleFavorite, isFavorite, addToHistory, favorites } = useChannelStore();
  const { currentChannel, setChannel, setMiniPlayer } = usePlayerStore();

  const [filter, setFilter] = useState(initialFilter);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [all, setAll] = useState<Channel[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [notes, setNotes] = useState<{ id: number; title: string; msg: string; tone: string }[]>([]);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const heroDrag = useRef<{ x0: number; dx: number; dragging: boolean }>({ x0: 0, dx: 0, dragging: false });

  const notify = useCallback((title: string, msg: string, tone = '') => {
    const id = ++toastId;
    setNotes(prev => [...prev.slice(-2), { id, title, msg, tone }]);
    setTimeout(() => setNotes(prev => prev.filter(n => n.id !== id)), 3200);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    loadStaticChannels().then(list => {
      setAll(list.length > 0 ? list : (FEATURED_CHANNELS as unknown as Channel[]));
      setLoading(false);
    });
  }, []);

  useEffect(() => { setPage(1); }, [filter, debounced]);

  useEffect(() => {
    document.body.classList.toggle('drawer', drawer);
    return () => { document.body.classList.remove('drawer'); };
  }, [drawer]);

  useEffect(() => {
    if (mobileSearch) mobileSearchRef.current?.focus();
  }, [mobileSearch]);

  const favIds = useMemo(() => new Set(favorites.map(f => f.id)), [favorites]);

  const cats = useMemo(() => {
    const count: Record<string, number> = {};
    all.forEach(c => { count[c.category] = (count[c.category] || 0) + 1; });
    return Object.keys(count)
      .filter(g => count[g] >= 3)
      .sort((a, b) => count[b] - count[a])
      .map(g => ({ id: g, label: cap(g), count: count[g] }));
  }, [all]);

  const counts = useMemo(() => ({
    all: all.length,
    BD: all.filter(c => c.country === 'BD').length,
    IN: all.filter(c => c.country === 'IN').length,
    PK: all.filter(c => c.country === 'PK').length,
    JP: all.filter(c => c.country === 'JP').length,
    cartoon: all.filter(c => c.cartoon).length,
  }), [all]);

  const filtered = useMemo(() => {
    const q = debounced.toLowerCase();
    return all.filter(c => {
      if (filter === 'BD' && c.country !== 'BD') return false;
      if (filter === 'IN' && c.country !== 'IN') return false;
      if (filter === 'PK' && c.country !== 'PK') return false;
      if (filter === 'JP' && c.country !== 'JP') return false;
      if (filter === 'cartoon' && !c.cartoon) return false;
      if (filter === 'fav' && !favIds.has(c.id)) return false;
      if (filter.startsWith('cat:') && c.category !== filter.slice(4)) return false;
      return !q || c.name.toLowerCase().includes(q);
    });
  }, [all, filter, debounced, favIds]);

  const isHome = filter === 'all' && !debounced;
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = isHome
    ? filtered.filter(c => c.country === 'BD').length > page * 20
      || filtered.filter(c => c.country === 'IN').length > page * 20
      || filtered.filter(c => c.country === 'PK').length > page * 20
      || filtered.filter(c => c.country === 'JP').length > page * 20
      || filtered.filter(c => c.cartoon).length > page * 20
    : filtered.length > visible.length;

  /* Home shows each group capped per page (the full list is 2,300+ — 20 per group per page). */
  const homeGroups = isHome ? ([
    ['Bangladesh', filtered.filter(c => c.country === 'BD')],
    ['India', filtered.filter(c => c.country === 'IN')],
    ['Pakistan', filtered.filter(c => c.country === 'PK')],
    ['Japan', filtered.filter(c => c.country === 'JP')],
    ['Cartoon', filtered.filter(c => c.cartoon)],
  ] as const).map(([label, list]) => ({ label, total: list.length, shown: list.slice(0, page * 20) })) : [];

  const loadMore = useCallback(() => {
    if (!hasMore) return;
    setPage(p => p + 1);
  }, [hasMore]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMore();
    }, { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  /* hero: first 3 verified BD sports channels from the live-tested list
     (the old static FEATURED list had expiring signed URLs) */
  const heroSlides = useMemo(() => {
    const bdSports = all.filter(c => c.country === 'BD' && c.category === 'sports');
    const bd = all.filter(c => c.country === 'BD');
    const src = bdSports.length >= 3 ? bdSports : bd.length >= 3 ? bd : all;
    return (src.length ? src.slice(0, 3) : FEATURED_CHANNELS.slice(0, 3)) as unknown as Channel[];
  }, [all]);
  useEffect(() => {
    if (!isHome || heroSlides.length < 2) return;
    const t = setTimeout(() => setHeroIdx(i => (i + 1) % heroSlides.length), 5500);
    return () => clearTimeout(t);
  }, [heroIdx, isHome, heroSlides.length]);

  const pickFilter = (f: string) => {
    setFilter(f);
    setSearch('');
    setDrawer(false);
    setMobileSearch(false);
  };

  const handleSelect = useCallback((ch: Channel) => {
    setMiniPlayer(false);
    setChannel(ch);
    addToHistory(ch);
    setPlayerOpen(true);
    notify('Now streaming', ch.name, 'ok');
  }, [setChannel, addToHistory, setMiniPlayer, notify]);

  const handleFav = (ch: Channel, e: React.MouseEvent) => {
    e.stopPropagation();
    const on = !isFavorite(ch.id);
    toggleFavorite(ch);
    notify(on ? 'Added to Favorites' : 'Removed', ch.name, on ? 'ok' : '');
  };

  const title = debounced
    ? `Results for “${debounced}”`
    : filter.startsWith('cat:') ? cap(filter.slice(4)) : (TITLES[filter] || filter);

  const menuItems = [
    { f: 'all', icon: <Home size={15} />, label: 'Home', n: counts.all },
    { f: 'BD', icon: <RadioTower size={15} />, label: 'Bangladesh', n: counts.BD },
    { f: 'IN', icon: <RadioTower size={15} />, label: 'India', n: counts.IN },
    { f: 'PK', icon: <RadioTower size={15} />, label: 'Pakistan', n: counts.PK },
    { f: 'JP', icon: <RadioTower size={15} />, label: 'Japan', n: counts.JP },
    { f: 'cartoon', icon: <Baby size={15} />, label: 'Cartoon', n: counts.cartoon },
    { f: 'fav', icon: <Heart size={15} />, label: 'Favorites', n: favorites.length },
  ];

  const chips: { f: string; label: string }[] = [
    { f: 'all', label: 'Home' },
    { f: 'BD', label: 'Bangladesh' },
    { f: 'IN', label: 'India' },
    { f: 'PK', label: 'Pakistan' },
    { f: 'JP', label: 'Japan' },
    { f: 'cartoon', label: 'Cartoon' },
    { f: 'fav', label: 'Favorites' },
    ...cats.map(g => ({ f: `cat:${g.id}`, label: g.label })),
  ];

  const group = (label: string, shown: Channel[], total: number) => shown.length > 0 && (
    <Reveal key={label}>
      <div className="sec">{label} <small>{total}</small></div>
      <div className="grid">{shown.map((c, k) => <ChannelCard key={c.id} channel={c} k={k} onSelect={handleSelect} onFav={handleFav} isFav={isFavorite(c.id)} />)}</div>
    </Reveal>
  );

  const heroBg = [
    'linear-gradient(135deg,#2e2e2e,#0a0a0a)',
    'linear-gradient(135deg,#262626,#0a0a0a)',
    'linear-gradient(135deg,#1c1c1c,#0a0a0a)',
  ];

  return (
    <>
      <FloatingHeader onSearchClick={() => setMobileSearch(v => !v)} />
      {mobileSearch && (
        <FloatingSearch value={search} onChange={setSearch} inputRef={mobileSearchRef} />
      )}
      <FloatingDock filter={filter} onPick={pickFilter} onMenu={() => setDrawer(true)} />

      <div className="app">
        <div className="scrim" onClick={() => setDrawer(false)} />

        <aside className={`panel${collapsed ? ' collapsed' : ''}`}>
          <div className="header">
            <div className="brand">
              <div className="mark"><img src="/logo-white.png" alt="" /></div>
              <h1>IPTV</h1>
            </div>
            <button
              className="toggle-btn"
              aria-label="Toggle panel"
              onClick={() => {
                if (window.innerWidth <= 900) { setDrawer(false); return; }
                setCollapsed(v => !v);
              }}
            >
              <ChevronLeft size={17} />
            </button>
          </div>

          <div className="search-wrap">
            <Input
              type="search"
              placeholder="Search channels"
              autoComplete="off"
              value={search}
              onChange={setSearch}
              leftIcon={<Search size={15} />}
            />
          </div>

          <nav className="menu">
            {menuItems.map(it => (
              <button key={it.f} className={`menu-item${filter === it.f ? ' active' : ''}`} onClick={() => pickFilter(it.f)} title={it.label}>
                {it.icon}<span>{it.label}</span><em className="count">{it.n}</em>
              </button>
            ))}
            <div className="divider" />
            <div className="menu-label">Categories</div>
            {cats.map(g => (
              <button key={g.id} className={`menu-item${filter === `cat:${g.id}` ? ' active' : ''}`} onClick={() => pickFilter(`cat:${g.id}`)} title={g.label}>
                {CAT_ICONS[g.id] || <Tv size={15} />}<span>{g.label}</span><em className="count">{g.count}</em>
              </button>
            ))}
          </nav>

          <button
            className="user"
            onClick={() => notify('No account needed', 'Pick any channel — IPTV needs no signup.', 'ok')}
          >
            <div className="avatar"><User size={17} /></div>
            <div className="user-meta"><b>Guest</b><small>No signup — just watch</small></div>
          </button>
        </aside>

        <main className="main">
          <div className="top">
            <div>
              <h2>{title}</h2>
              <p>{filtered.length} channel{filtered.length === 1 ? '' : 's'}</p>
            </div>
            <div className="live-pill"><span className="dot" /><span className="t">LIVE NOW</span></div>
          </div>

          <div className="chipbar">
            <Tabs value={filter} onValueChange={pickFilter} variant="pill">
              <TabsList>
                {chips.map(c => (
                  <TabsTrigger key={c.f} value={c.f}>{c.label}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="scroll" id="scroll">
            {isHome && !loading && heroSlides.length > 0 && (
              <Reveal>
              <div
                className="hero"
                onPointerDown={e => { heroDrag.current = { x0: e.clientX, dx: 0, dragging: true }; }}
                onPointerMove={e => {
                  if (!heroDrag.current.dragging) return;
                  heroDrag.current.dx = e.clientX - heroDrag.current.x0;
                }}
                onPointerUp={() => {
                  const { dx } = heroDrag.current;
                  heroDrag.current.dragging = false;
                  if (Math.abs(dx) > 60) {
                    setHeroIdx(i => (i + (dx < 0 ? 1 : -1) + heroSlides.length) % heroSlides.length);
                  }
                }}
              >
                <div className="btrack anim" style={{ transform: `translateX(${-heroIdx * 100}%)` }}>
                  {heroSlides.map((s, i) => (
                    <div key={s.id} className="slide" onClick={() => handleSelect(s)}>
                      <div className="slide-bg" style={{ background: heroBg[i % heroBg.length] }}>
                        <div className="slide-logo"><ChannelLogo channel={s} /></div>
                      </div>
                      <div className="cap">
                        <b>{s.name}</b>
                        <span>{cap(s.category)} · {COUNTRY_LABEL[s.country || ''] || 'Live TV'}</span>
                        <div style={{ marginTop: 12 }}>
                          <Button variant="primary" size="sm" onClick={() => handleSelect(s)}>
                            <Play size={14} fill="currentColor" /> Watch now
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="dots">
                  {heroSlides.map((s, i) => (
                    <i key={s.id} className={i === heroIdx ? 'on' : ''} onClick={e => { e.stopPropagation(); setHeroIdx(i); }} />
                  ))}
                </div>
              </div>
              </Reveal>
            )}

            <div id="list">
              {loading ? (
                <div className="grid">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="card" style={{ pointerEvents: 'none' }}>
                      <Skeleton className="h-[94px] w-full" />
                      <div className="meta"><Skeleton lines={2} /></div>
                    </div>
                  ))}
                </div>
              ) : all.length === 0 ? (
                <EmptyState
                  icon={PlugZap}
                  title="Channel list failed to load"
                  actionLabel="Reload"
                  onAction={() => window.location.reload()}
                >
                  Check your internet and open IPTV again.
                </EmptyState>
              ) : filtered.length === 0 ? (
                <EmptyState
                  icon={Frown}
                  title={filter === 'fav' ? 'No favorites yet' : 'No channels found'}
                  actionLabel="Browse all channels"
                  onAction={() => pickFilter('all')}
                >
                  {filter === 'fav' ? 'Tap the heart on any channel to save it here.' : 'Try a different search or section.'}
                </EmptyState>
              ) : isHome ? (
                <>
                  {homeGroups.map(g => group(g.label, g.shown, g.total))}
                </>
              ) : (
                <div className="grid">
                  {visible.map((c, k) => (
                    <ChannelCard key={c.id} channel={c} k={k} onSelect={handleSelect} onFav={handleFav} isFav={isFavorite(c.id)} />
                  ))}
                </div>
              )}
              <div ref={sentinelRef} style={{ height: 1 }} />
            </div>

            {isHome && !loading && (
              <Reveal>
              <div className="foot">
                Only publicly available stream links are shown here.
                <br />© {new Date().getFullYear()} IPTV
              </div>
              </Reveal>
            )}
          </div>
        </main>
      </div>

      {playerOpen && currentChannel && (
        <KurumiPlayer
          channel={currentChannel}
          pool={filtered}
          onSelect={handleSelect}
          onClose={() => setPlayerOpen(false)}
        />
      )}

      <div className="notes">
        {notes.map(n => (
          <div key={n.id} className="note" onClick={() => setNotes(prev => prev.filter(x => x.id !== n.id))}>
            <div className={`ni ${n.tone}`}><Play size={16} /></div>
            <div className="nt"><b>{n.title}</b><span>{n.msg}</span></div>
          </div>
        ))}
      </div>
    </>
  );
}

function ChannelCard({ channel, k, onSelect, onFav, isFav }: {
  channel: Channel; k: number;
  onSelect: (ch: Channel) => void;
  onFav: (ch: Channel, e: React.MouseEvent) => void;
  isFav: boolean;
}) {
  return (
    <div
      className="card"
      role="button"
      tabIndex={0}
      style={{ ['--d' as string]: Math.min(k, 24) } as React.CSSProperties}
      onClick={() => onSelect(channel)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(channel); } }}
    >
      <div className="logo"><ChannelLogo channel={channel} /></div>
      <span className="badge"><span className="dot" />{channel.cartoon ? 'TOON' : (channel.country || 'TV')}</span>
      <button className={`heart${isFav ? ' on' : ''}`} onClick={e => onFav(channel, e)} aria-label="Favorite">
        <Heart size={13} fill={isFav ? 'currentColor' : 'none'} />
      </button>
      <div className="meta"><b>{channel.name}</b><span>{channel.category}</span></div>
    </div>
  );
}
