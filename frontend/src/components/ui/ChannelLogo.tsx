import React, { useState } from 'react';
import { Channel } from '../../types';

/* KuRuMi logo fallback: channel logo -> site favicon -> gradient initials */
const GRAD = [
  '#ff6a88,#ff99ac', '#e0244a,#ff7a45', '#00b4db,#0083b0', '#f7971e,#ffd200',
  '#11998e,#38ef7d', '#ee0979,#ff6a00', '#4776e6,#8e54e9', '#fc4a1a,#f7b733',
];

function initials(name: string) {
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const w = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
  const t = ((w[0] || name[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase();
  return { grad: GRAD[h % GRAD.length], text: t };
}

function faviconFromUrl(url: string): string | null {
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
  } catch {
    return null;
  }
}

type Stage = 'orig' | 'favicon' | 'fb' | 'txt';

export default function ChannelLogo({ channel }: { channel: Channel }) {
  const [stage, setStage] = useState<Stage>(
    channel.logo ? 'orig' : faviconFromUrl(channel.url) ? 'favicon' : 'fb',
  );

  if (stage === 'txt' || stage === 'fb') {
    const { grad, text } = initials(channel.name);
    return (
      <div className="ini" style={{ background: `linear-gradient(135deg,${grad})` }}>
        {text}
      </div>
    );
  }

  const src = stage === 'orig' ? channel.logo : faviconFromUrl(channel.url);
  return (
    <img
      src={src || undefined}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setStage(stage === 'orig' ? 'favicon' : 'txt')}
      onLoad={e => {
        const img = e.currentTarget;
        if (img.naturalWidth <= 16) setStage(stage === 'orig' ? 'fb' : 'txt');
      }}
      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
    />
  );
}
