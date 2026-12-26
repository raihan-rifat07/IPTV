export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // beUI design tokens (monochrome: white on near-black; red only for LIVE).
        background: '#0a0a0a',
        foreground: '#ffffff',
        card: { DEFAULT: 'rgba(255,255,255,0.05)', foreground: '#ffffff' },
        popover: { DEFAULT: '#141414', foreground: '#ffffff' },
        primary: { DEFAULT: '#ffffff', foreground: '#0a0a0a' },
        secondary: { DEFAULT: 'rgba(255,255,255,0.08)', foreground: '#ffffff' },
        muted: { DEFAULT: 'rgba(255,255,255,0.06)', foreground: 'rgba(255,255,255,0.6)' },
        accent: { DEFAULT: 'rgba(255,255,255,0.08)', foreground: '#ffffff' },
        destructive: { DEFAULT: '#e50914', foreground: '#ffffff' },
        border: 'rgba(255,255,255,0.14)',
        'border-strong': 'rgba(255,255,255,0.28)',
        input: 'rgba(255,255,255,0.14)',
        ring: 'rgba(255,255,255,0.35)',
        // IPTV legacy tokens.
        base: '#000001',
        surface: '#0a0a0a',
        hover: '#161616',
        live: '#e50914',
        online: '#4ade80',
        warning: '#facc15'
      },
      backgroundImage: {
        'accent-grad': 'linear-gradient(135deg, #ffffff, #d4d4d4)'
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    }
  },
  plugins: []
};
