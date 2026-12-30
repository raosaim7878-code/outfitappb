import React, { useState } from 'react';
import {
  Home,
  Shirt,
  Sparkles,
  Calendar,
  Compass,
  Users,
  Crosshair,
  Palette,
  UserCheck,
  Settings,
  Sun,
  Moon,
  Plus,
  LayoutGrid,
  X,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playTap } from '../utils/sound';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'closet', label: 'Closet', icon: Shirt, countKey: 'closet' },
  { id: 'lab', label: 'The Lab', icon: Sparkles },
  { id: 'tryon', label: 'Persona', icon: UserCheck },
  { id: 'planner', label: 'Planner', icon: Calendar },
  { id: 'discover', label: 'Find & Explore', icon: Compass },
  { id: 'world', label: 'World', icon: Users },
];

export default function Navigation() {
  const {
    state,
    levelInfo,
    activeTab,
    setActiveTab,
    setShowFitGun,
    setShowStyleDna,
    setShowUpload,
    setShowSettings,
    updateSettings,
  } = useApp();

  const [moreOpen, setMoreOpen] = useState(false);
  const brandName = state.brand?.name || 'FitVibe';

  const go = (id) => {
    playTap();
    setActiveTab(id);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isMoreActive = ['planner', 'tryon', 'discover', 'world'].includes(activeTab);

  return (
    <>
      {/* Desktop Editorial Side Rail */}
      <aside className="side-rail" aria-label="Main navigation">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4a2 2 0 1 0-1.5 3.3V8L4 12.6a1.4 1.4 0 0 0 .8 2.5h14.4a1.4 1.4 0 0 0 .8-2.5L13.5 8V7.3"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M6.5 18.5h11" stroke="#B85C38" strokeWidth="2.1" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="brand-wordmark">{brandName}</div>
            <div className="brand-badge">100% Free Forever</div>
          </div>
        </div>

        <nav className="rail-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                className={`rail-item ${active ? 'active' : ''}`}
                onClick={() => go(item.id)}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
                {item.countKey === 'closet' && (
                  <span className="badge-count">{state.closet.length}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="rail-quick-group">
          <button
            id="btn-open-fitgun-rail"
            className="btn btn-accent btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              playTap();
              setShowFitGun(true);
            }}
          >
            <Crosshair size={16} />
            Fit Gun Scanner
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                playTap();
                setShowStyleDna(true);
              }}
            >
              <Palette size={14} />
              DNA
            </button>
            <button
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                playTap();
                setShowUpload(true);
              }}
            >
              <Plus size={14} />
              Add
            </button>
          </div>
        </div>

        <div className="rail-level-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="eyebrow" style={{ fontSize: '0.62rem' }}>
                Level {levelInfo.level}
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{levelInfo.title}</div>
            </div>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>
              {levelInfo.points} XP
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${levelInfo.progress}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, gap: 6 }}>
            <button
              className="btn-ghost"
              style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 5, padding: '4px 6px', borderRadius: 8 }}
              onClick={() => {
                playTap();
                updateSettings({ theme: state.theme === 'dark' ? 'light' : 'dark' });
              }}
            >
              {state.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {state.theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              id="btn-open-settings"
              className="btn-ghost"
              style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 5, padding: '4px 6px', borderRadius: 8 }}
              onClick={() => {
                playTap();
                setShowSettings(true);
              }}
            >
              <Settings size={14} />
              Settings
            </button>
          </div>
        </div>
      </aside>

      {/* Android / Mobile Top App Bar */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark" style={{ width: 32, height: 32, borderRadius: 10 }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4a2 2 0 1 0-1.5 3.3V8L4 12.6a1.4 1.4 0 0 0 .8 2.5h14.4a1.4 1.4 0 0 0 .8-2.5L13.5 8V7.3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path d="M6.5 18.5h11" stroke="#B85C38" strokeWidth="2.1" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="brand-wordmark" style={{ fontSize: '1.26rem' }}>{brandName}</div>
            <div style={{ fontSize: '0.62rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Lvl {levelInfo.level} · {levelInfo.points} XP
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className="btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Style DNA"
            onClick={() => { playTap(); setShowStyleDna(true); }}
          >
            <Palette size={16} />
          </button>
          <button
            className="btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Add garment"
            onClick={() => { playTap(); setShowUpload(true); }}
          >
            <Plus size={17} />
          </button>
          <button
            className="btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Settings"
            onClick={() => { playTap(); setShowSettings(true); }}
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Android Material-style Bottom Navigation Bar */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <button className={`bottom-tab ${activeTab === 'home' ? 'active' : ''}`} onClick={() => go('home')}>
          <Home size={20} strokeWidth={activeTab === 'home' ? 2.3 : 1.8} />
          <span>Home</span>
        </button>
        <button className={`bottom-tab ${activeTab === 'closet' ? 'active' : ''}`} onClick={() => go('closet')}>
          <Shirt size={20} strokeWidth={activeTab === 'closet' ? 2.3 : 1.8} />
          <span>Closet</span>
        </button>
        <button
          className="bottom-tab-gun"
          aria-label="Launch Fit Gun"
          onClick={() => { playTap(); setMoreOpen(false); setShowFitGun(true); }}
        >
          <Crosshair size={23} />
        </button>
        <button className={`bottom-tab ${activeTab === 'lab' ? 'active' : ''}`} onClick={() => go('lab')}>
          <Sparkles size={20} strokeWidth={activeTab === 'lab' ? 2.3 : 1.8} />
          <span>Lab</span>
        </button>
        <button
          className={`bottom-tab ${isMoreActive || moreOpen ? 'active' : ''}`}
          aria-label="More features"
          onClick={() => { playTap(); setMoreOpen((v) => !v); }}
        >
          <LayoutGrid size={20} strokeWidth={isMoreActive || moreOpen ? 2.3 : 1.8} />
          <span>More</span>
        </button>
      </nav>

      {/* Android Bottom Sheet for Additional Views & Actions */}
      {moreOpen && (
        <div className="android-sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="android-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div className="eyebrow">All Features · Free</div>
                <div className="font-serif" style={{ fontSize: '1.5rem' }}>{brandName} Menu</div>
              </div>
              <button className="btn-icon" onClick={() => setMoreOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>

            <div className="sheet-grid">
              <button className={`sheet-tile ${activeTab === 'tryon' ? 'active' : ''}`} onClick={() => go('tryon')}>
                <UserCheck size={20} color="var(--accent)" />
                <strong>Persona Try-On</strong>
                <span>Scenery & fit preview</span>
              </button>
              <button className={`sheet-tile ${activeTab === 'planner' ? 'active' : ''}`} onClick={() => go('planner')}>
                <Calendar size={20} color="var(--sage)" />
                <strong>Weekly Planner</strong>
                <span>7-day weather & events</span>
              </button>
              <button className={`sheet-tile ${activeTab === 'discover' ? 'active' : ''}`} onClick={() => go('discover')}>
                <Compass size={20} color="var(--cobalt)" />
                <strong>Find & Explore</strong>
                <span>Dupes & wishlist</span>
              </button>
              <button className={`sheet-tile ${activeTab === 'world' ? 'active' : ''}`} onClick={() => go('world')}>
                <Users size={20} color="var(--amber)" />
                <strong>World & Friends</strong>
                <span>Feed, closets & chat</span>
              </button>
              <button className="sheet-tile" onClick={() => { setMoreOpen(false); setShowStyleDna(true); }}>
                <Palette size={20} color="var(--rose)" />
                <strong>Style DNA</strong>
                <span>{state.styleDna?.season}</span>
              </button>
              <button className="sheet-tile" onClick={() => { setMoreOpen(false); setShowUpload(true); }}>
                <Upload size={20} color="var(--ink)" />
                <strong>Upload Pile</strong>
                <span>Auto cut-out & tag</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => { playTap(); updateSettings({ theme: state.theme === 'dark' ? 'light' : 'dark' }); }}
              >
                {state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {state.theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => { setMoreOpen(false); setShowSettings(true); }}
              >
                <Settings size={15} />
                App Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
