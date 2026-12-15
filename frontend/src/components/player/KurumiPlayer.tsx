import React, { useEffect, useRef } from 'react';
import { ChevronLeft, Heart, Maximize, Minimize, SkipBack, SkipForward } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import ChannelLogo from '../ui/ChannelLogo';
import { Channel } from '../../types';
import { useChannelStore } from '../../store/channelStore';
import { usePlayerStore } from '../../store/playerStore';

interface Props {
  channel: Channel;
  pool: Channel[];
  onSelect: (ch: Channel) => void;
  onClose: () => void;
}

export default function KurumiPlayer({ channel, pool, onSelect, onClose }: Props) {
  const { toggleFavorite, isFavorite } = useChannelStore();
  const { setMiniPlayer } = usePlayerStore();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isFs, setIsFs] = React.useState(false);

  const fav = isFavorite(channel.id);
  const idx = pool.findIndex(c => c.id === channel.id);
  const around = idx === -1 ? pool.slice(0, 16) : pool.slice(Math.max(0, idx - 3), Math.max(0, idx - 3) + 16);
  const step = (d: number) => {
    if (pool.length === 0) return;
    const i = pool.findIndex(c => c.id === channel.id);
    const next = pool[(i === -1 ? 0 : i + d + pool.length) % pool.length];
    if (next) onSelect(next);
  };

  useEffect(() => {
    document.body.classList.add('sheet-open');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('sheet-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    const h = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  const toggleFs = async () => {
    if (!document.fullscreenElement) {
      await overlayRef.current?.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  };

  const countryName = channel.country === 'BD' ? '🇧🇩 Bangladesh' : channel.country === 'IN' ? '🇮🇳 India' : channel.country ? `🌐 ${channel.country}` : '';

  return (
    <section className="player" ref={overlayRef}>
      <div className="pl-top">
        <div className="grab" />
        <button className="back" onClick={onClose}>
          <ChevronLeft size={16} />Back
        </button>
        <div className="spacer" />
        <button className={`ibtn${fav ? ' on' : ''}`} onClick={() => toggleFavorite(channel)} aria-label="Favorite">
          <Heart size={15} fill={fav ? 'currentColor' : 'none'} />
        </button>
        <button className="ibtn" onClick={toggleFs} aria-label="Fullscreen">
          {isFs ? <Minimize size={15} /> : <Maximize size={15} />}
        </button>
      </div>

      <div className="pl-body">
        <div className="pl-main">
          <div className="stage">
            <VideoPlayer
              channel={channel}
              fill
              onNext={() => step(1)}
              onMinimize={() => { setMiniPlayer(true); onClose(); }}
            />
          </div>
          <div className="info">
            <div className="logo"><ChannelLogo channel={channel} /></div>
            <div style={{ minWidth: 0 }}>
              <h3>{channel.name}</h3>
              <p>{[countryName, channel.category].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="nav">
              <button className="ibtn" onClick={() => step(-1)} aria-label="Previous">
                <SkipBack size={15} />
              </button>
              <button className="ibtn" onClick={() => step(1)} aria-label="Next">
                <SkipForward size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="side">
          <h4>{pool.includes(channel) ? 'Up next' : 'More channels'}</h4>
          <div>
            {around.map(x => (
              <button key={x.id} className={`mini${x.id === channel.id ? ' cur' : ''}`} onClick={() => onSelect(x)}>
                <div className="logo"><ChannelLogo channel={x} /></div>
                <div style={{ minWidth: 0 }}>
                  <b>{x.name}</b>
                  <small>{x.category}</small>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
