// Floating mobile chrome: a glass header pill (logo + LIVE + search) and an
// iOS-style floating dock (Home / BD / Cartoon / Favorites / Menu). Desktop
// hides both via CSS — the sidebar owns navigation there.
import { Baby, Heart, Home, Menu, RadioTower, Search } from "lucide-react";
import { Input } from "../beui/input";

export function FloatingHeader({
  onSearchClick,
}: {
  onSearchClick: () => void;
}) {
  return (
    <header className="float-header">
      <div className="fh-brand">
        <div className="fh-mark">
          <img src="/logo-white.png" alt="" />
        </div>
        <b>IPTV</b>
      </div>
      <div className="fh-live">
        <span className="dot" />
        LIVE
      </div>
      <button className="fh-btn" aria-label="Search" onClick={onSearchClick}>
        <Search size={16} />
      </button>
    </header>
  );
}

export function FloatingSearch({
  value,
  onChange,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}) {
  return (
    <div className="float-search">
      <Input
        ref={inputRef}
        type="search"
        placeholder="Search channels"
        autoComplete="off"
        value={value}
        onChange={onChange}
        leftIcon={<Search size={15} />}
      />
    </div>
  );
}

export function FloatingDock({
  filter,
  onPick,
  onMenu,
}: {
  filter: string;
  onPick: (f: string) => void;
  onMenu: () => void;
}) {
  const items = [
    { f: "all", label: "Home", icon: <Home size={18} /> },
    { f: "BD", label: "BD", icon: <RadioTower size={18} /> },
    { f: "cartoon", label: "Toon", icon: <Baby size={18} /> },
    { f: "fav", label: "Saved", icon: <Heart size={18} /> },
  ];
  return (
    <nav className="float-dock" aria-label="Sections">
      {items.map((it) => (
        <button
          key={it.f}
          className={`dock-btn${filter === it.f ? " active" : ""}`}
          onClick={() => onPick(it.f)}
          aria-label={it.label}
        >
          {it.icon}
          <span>{it.label}</span>
          {filter === it.f && <i className="dock-dot" />}
        </button>
      ))}
      <button className="dock-btn" onClick={onMenu} aria-label="All sections">
        <Menu size={18} />
        <span>Menu</span>
      </button>
    </nav>
  );
}
