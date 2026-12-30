import React from 'react';
import {
  Crosshair,
  Palette,
  Sparkles,
  UserCheck,
  Upload,
  Flame,
  Sun,
  Cloud,
  CloudRain,
  ArrowRight,
  CheckCircle2,
  Circle,
  Shuffle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeClosetGaps, generateOutfit } from '../utils/stylist';
import { playTap } from '../utils/sound';

function WeatherIcon({ name, size = 18 }) {
  if (name === 'cloud-rain') return <CloudRain size={size} />;
  if (name === 'cloud' || name === 'cloud-fog') return <Cloud size={size} />;
  return <Sun size={size} />;
}

export default function HomeView() {
  const {
    state,
    weather,
    levelInfo,
    setActiveTab,
    setActiveOutfit,
    saveOutfit,
    setShowFitGun,
    setShowStyleDna,
    setShowUpload,
    setShowPersonaModal,
  } = useApp();

  const today = new Date().toISOString().slice(0, 10);
  const todayPlan = state.planner[today];
  const todayOutfit =
    state.outfits.find((o) => o.id === todayPlan?.outfitId) || state.activeOutfit || state.outfits[0];

  const showcasePieces = todayOutfit
    ? Object.values(todayOutfit.slots || {}).filter(Boolean).slice(0, 4)
    : state.closet.slice(0, 4);

  const gaps = analyzeClosetGaps(state.closet);
  const doneSet = new Set(state.completedSteps || []);

  const journeySteps = [
    { id: 'style_dna', label: 'Scan selfie for Style DNA', action: () => setShowStyleDna(true) },
    { id: 'add_piece', label: 'Digitize a garment or run Fit Gun', action: () => setShowFitGun(true) },
    { id: 'save_fit', label: 'Build & save an outfit in The Lab', action: () => setActiveTab('lab') },
    { id: 'persona', label: 'Create your virtual try-on Persona', action: () => setShowPersonaModal(true) },
    { id: 'plan_week', label: 'Plan your weather-aware week', action: () => setActiveTab('planner') },
  ];

  const handleShuffleToday = () => {
    playTap();
    const fit = generateOutfit({
      closet: state.closet,
      tempC: weather.current.temp,
      styleDna: state.styleDna,
    });
    setActiveOutfit(fit);
    saveOutfit(fit);
  };

  return (
    <div className="view-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>{state.brand?.city?.name || 'Lahore'} · {weather.current.temp}°C {weather.current.label}</span>
            <span style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Flame size={13} /> {state.streak}d streak
            </span>
          </div>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Good to dress you, <em style={{ fontStyle: 'italic' }}>effortlessly.</em>
          </h1>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={() => { playTap(); setShowUpload(true); }}>
            <Upload size={15} />
            Upload Pile
          </button>
          <button id="btn-launch-fitgun-home" className="btn btn-accent" onClick={() => { playTap(); setShowFitGun(true); }}>
            <Crosshair size={16} />
            Launch Fit Gun
          </button>
        </div>
      </div>

      {/* Hero: Today's Fit + Journey Card */}
      <div className="home-hero">
        <section className="surface-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className="meta-pill sage">
                  <WeatherIcon name={weather.current.icon} size={13} />
                  {weather.current.temp}°C · {weather.current.advice}
                </span>
                {todayOutfit?.score && (
                  <span className="meta-pill amber">{todayOutfit.score}% Match</span>
                )}
              </div>
              <h2 className="section-title" style={{ fontSize: '1.8rem' }}>
                {todayOutfit?.name || "Today's Studio Edit"}
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                {todayOutfit?.rationale}
              </p>
            </div>
            <button className="btn-icon" onClick={handleShuffleToday} title="Shuffle today's fit">
              <Shuffle size={16} />
            </button>
          </div>

          <div className="outfit-showcase-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {showcasePieces.map((g) => (
              <div key={g.id} className="mini-garment-tile">
                <img src={g.image} alt={g.name} />
                <span>{g.name}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => { playTap(); setActiveTab('tryon'); }}>
              <UserCheck size={16} />
              Try On Persona
            </button>
            <button className="btn btn-secondary" onClick={() => { playTap(); setActiveTab('lab'); }}>
              Open in Lab
              <ArrowRight size={15} />
            </button>
          </div>
        </section>

        {/* Journey Card */}
        <section className="journey-banner">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.72, fontWeight: 600 }}>
                Level {levelInfo.level} · {levelInfo.title}
              </span>
              <span className="font-mono" style={{ fontSize: '0.78rem', color: '#E8A889' }}>
                {levelInfo.points} XP
              </span>
            </div>
            <h2 className="font-serif" style={{ fontSize: '1.9rem', marginTop: 6, lineHeight: 1.08 }}>
              Your wardrobe, <em style={{ fontStyle: 'italic' }}>zero paywalls.</em>
            </h2>
            <div style={{ height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.16)', marginTop: 12, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${levelInfo.progress}%`, background: '#E08D67', borderRadius: 99, transition: 'width 400ms ease' }} />
            </div>
          </div>

          <div className="step-checklist">
            {journeySteps.map((st) => {
              const done = doneSet.has(st.id);
              return (
                <button
                  key={st.id}
                  className={`step-row ${done ? 'done' : ''}`}
                  onClick={() => { playTap(); st.action(); }}
                >
                  {done ? <CheckCircle2 size={16} color="#8CC4A3" /> : <Circle size={16} opacity={0.55} />}
                  <span>{st.label}</span>
                  <ArrowRight size={14} style={{ marginLeft: 'auto', opacity: 0.6 }} />
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Quick Studio Launches */}
      <div className="four-col" style={{ marginBottom: 24 }}>
        <button className="surface-card interactive" style={{ padding: 18, textAlign: 'left' }} onClick={() => { playTap(); setShowStyleDna(true); }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
              <Palette size={19} />
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {(state.styleDna?.powerColors || []).slice(0, 3).map((c) => (
                <span key={c.hex} style={{ width: 12, height: 12, borderRadius: '50%', background: c.hex }} />
              ))}
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Style DNA</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>{state.styleDna?.season}</div>
        </button>

        <button className="surface-card interactive" style={{ padding: 18, textAlign: 'left' }} onClick={() => { playTap(); setShowFitGun(true); }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--amber-soft)', color: 'var(--amber)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
            <Crosshair size={19} />
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>The Fit Gun</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>6 weapons · Hunt raids</div>
        </button>

        <button className="surface-card interactive" style={{ padding: 18, textAlign: 'left' }} onClick={() => { playTap(); setActiveTab('lab'); }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--sage-soft)', color: 'var(--sage)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
            <Sparkles size={19} />
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>The Lab</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>Builder, Swiper & Color Map</div>
        </button>

        <button className="surface-card interactive" style={{ padding: 18, textAlign: 'left' }} onClick={() => { playTap(); setActiveTab('discover'); }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--cobalt-soft)', color: 'var(--cobalt)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
            <Sparkles size={19} />
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Find & Dupes</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>Shop at every price tier</div>
        </button>
      </div>

      {/* Bottom: Stylist Closet Gaps + Recent Pieces */}
      <div className="two-col">
        <section className="surface-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <div className="eyebrow">AI Wardrobe Balance</div>
              <h3 className="section-title">What to add next</h3>
            </div>
            <button className="btn-ghost" style={{ fontSize: '0.8rem' }} onClick={() => setActiveTab('discover')}>
              Shop ideas
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {gaps.map((gap, i) => (
              <div
                key={i}
                className="tint-card"
                style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
              >
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{gap.title}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', textTransform: 'capitalize' }}>Category: {gap.category}</div>
                </div>
                <span className="meta-pill sage">{gap.impact}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <div className="eyebrow">Digital Closet · {state.closet.length} Pieces</div>
              <h3 className="section-title">Studio rotation</h3>
            </div>
            <button className="btn-ghost" style={{ fontSize: '0.8rem' }} onClick={() => setActiveTab('closet')}>
              View all
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {state.closet.slice(0, 3).map((g) => (
              <div key={g.id} className="mini-garment-tile" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('closet')}>
                <img src={g.image} alt={g.name} />
                <span>{g.name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
