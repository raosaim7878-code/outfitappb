import React, { useState } from 'react';
import { Camera, Download, Sparkles, MapPin, Shuffle, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SCENERY_PRESETS } from '../data/seedData';
import { generateOutfit } from '../utils/stylist';
import { playSuccess, playTap } from '../utils/sound';

export default function TryOnView() {
  const { state, weather, setShowPersonaModal, setActiveOutfit, toast } = useApp();
  const [sceneryId, setSceneryId] = useState(state.persona?.sceneryId || 'loft');
  const [customScene, setCustomScene] = useState('');
  const [sceneLabel, setSceneLabel] = useState('');

  const outfit = state.activeOutfit || state.outfits[0];
  const slots = outfit?.slots || {};
  const scene = SCENERY_PRESETS.find((s) => s.id === sceneryId) || SCENERY_PRESETS[0];

  const handleApplyScene = () => {
    if (!customScene.trim()) return;
    playTap();
    setSceneLabel(customScene.trim());
    toast(`Moved Persona to "${customScene.trim()}"`);
  };

  const handleShuffle = () => {
    playTap();
    const fit = generateOutfit({
      closet: state.closet,
      tempC: weather.current.temp,
      styleDna: state.styleDna,
    });
    setActiveOutfit(fit);
  };

  const handleSnapshot = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = scene.ink === '#141413' ? '#EAE3D5' : '#232833';
    ctx.fillRect(0, 0, 900, 1120);
    ctx.fillStyle = scene.ink;
    ctx.font = '600 22px sans-serif';
    ctx.fillText(`${(state.brand?.name || 'FitVibe').toUpperCase()} · VIRTUAL TRY-ON`, 60, 74);
    ctx.font = '400 56px Georgia, serif';
    ctx.fillText(outfit?.name || 'Studio Fit', 60, 146);
    ctx.font = '400 24px sans-serif';
    ctx.fillText(`${sceneLabel || scene.name} · ${state.persona?.heightCm || 176}cm ${state.persona?.bodyType || 'Balanced'}`, 60, 192);
    const items = Object.values(slots).filter(Boolean);
    ctx.font = '600 24px sans-serif';
    items.forEach((g, idx) => {
      ctx.fillText(`• ${g.name} (${g.colorName})`, 60, 290 + idx * 54);
    });
    const link = document.createElement('a');
    link.download = `persona-look-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    playSuccess();
    toast('Saved Try-On look card as PNG!');
  };

  return (
    <div className="view-container">
      <div className="page-header">
        <div>
          <div className="eyebrow">Virtual Try-On & Scenery · Free</div>
          <h1 className="page-title" style={{ marginTop: 6 }}>Persona Studio</h1>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={() => { playTap(); setShowPersonaModal(true); }}>
            <Camera size={15} />
            Edit Persona
          </button>
          <button className="btn btn-primary" onClick={handleSnapshot}>
            <Download size={15} />
            Save Look PNG
          </button>
        </div>
      </div>

      <div className="two-col">
        {/* Live Layered Stage */}
        <div
          className="tryon-stage"
          style={{
            background: scene.gradient,
            color: scene.ink,
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
            <span style={{
              padding: '6px 12px', borderRadius: 99,
              background: 'rgba(20,20,19,0.28)', color: '#FAF8F4',
              fontSize: '0.74rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5,
              backdropFilter: 'blur(8px)',
            }}>
              <MapPin size={13} />
              {sceneLabel || `${scene.name} · ${scene.location}`}
            </span>
            <button className="btn-icon" onClick={handleShuffle} title="Try next outfit">
              <Shuffle size={15} />
            </button>
          </div>

          {/* Sculpted Persona + Layered Outfit Composition */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, width: '100%', flexWrap: 'wrap', padding: '20px 0' }}>
            {/* Persona Avatar Card */}
            <div style={{
              width: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
              background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)',
              borderRadius: 24, padding: 14, border: '1px solid rgba(255,255,255,0.28)',
            }}>
              {state.persona?.fullBodyPhoto || state.persona?.facePhoto ? (
                <img
                  src={state.persona.fullBodyPhoto || state.persona.facePhoto}
                  alt="Your Persona"
                  style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 16 }}
                />
              ) : (
                <svg width="110" height="220" viewBox="0 0 110 220" fill="none">
                  <circle cx="55" cy="34" r="20" fill={state.persona?.skinTone || '#C69672'} />
                  <path d="M30 68 C30 56 80 56 80 68 L86 130 L24 130 Z" fill={slots.outerwear?.colorHex || slots.top?.colorHex || '#E8DFCF'} />
                  <path d="M34 128 L76 128 L82 206 L60 206 L55 152 L50 206 L28 206 Z" fill={slots.bottom?.colorHex || '#4E5054'} />
                  <rect x="26" y="204" width="24" height="10" rx="5" fill={slots.shoes?.colorHex || '#4A3126'} />
                  <rect x="60" y="204" width="24" height="10" rx="5" fill={slots.shoes?.colorHex || '#4A3126'} />
                </svg>
              )}
              <div style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600 }}>
                {state.persona?.name || 'Studio Persona'} · {state.persona?.heightCm || 176}cm
              </div>
            </div>

            {/* Garment Floating Stack */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 118px)', gap: 10 }}>
              {[slots.outerwear, slots.top, slots.bottom, slots.shoes].filter(Boolean).map((g) => (
                <div key={g.id} style={{
                  borderRadius: 16, overflow: 'hidden', background: '#FAF8F4',
                  boxShadow: '0 14px 28px rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.6)',
                  aspectRatio: '3 / 4', position: 'relative',
                }}>
                  <img src={g.image} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Accessories Bar */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', zIndex: 2 }}>
            {[slots.watch, slots.belt, slots.extra].filter(Boolean).map((acc) => (
              <div key={acc.id} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
                borderRadius: 99, background: 'rgba(255,255,255,0.88)', color: '#141413',
                fontSize: '0.74rem', fontWeight: 600, boxShadow: 'var(--shadow-xs)',
              }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: acc.colorHex }} />
                {acc.name}
              </div>
            ))}
          </div>
        </div>

        {/* Scenery & Fit Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="surface-card" style={{ padding: 20 }}>
            <div className="eyebrow">Scenery Backdrop</div>
            <h3 className="section-title" style={{ marginBottom: 12 }}>Describe any place</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input
                className="input"
                placeholder="e.g. Rooftop in Tokyo at dusk, beach at sunset…"
                value={customScene}
                onChange={(e) => setCustomScene(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyScene()}
              />
              <button className="btn btn-primary btn-sm" onClick={handleApplyScene}>
                <Sparkles size={14} /> Set
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {SCENERY_PRESETS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => { playTap(); setSceneryId(sc.id); setSceneLabel(''); }}
                  style={{
                    height: 68, borderRadius: 14, background: sc.gradient, color: sc.ink,
                    padding: '10px 12px', textAlign: 'left',
                    border: sceneryId === sc.id && !sceneLabel ? '2px solid var(--accent)' : '1px solid var(--border)',
                    display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{sc.name}</div>
                  <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>{sc.location}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="surface-card" style={{ padding: 20 }}>
            <div className="eyebrow">Active Look Breakdown</div>
            <h3 className="section-title" style={{ marginBottom: 10 }}>{outfit?.name}</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
              {outfit?.rationale}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Object.entries(slots).filter(([, v]) => v).map(([k, g]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 12, background: 'var(--bg-elevated)', fontSize: '0.83rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: g.colorHex }} />
                    <strong>{g.name}</strong>
                  </span>
                  <span style={{ color: 'var(--ink-muted)', textTransform: 'capitalize', fontSize: '0.74rem' }}>{k}</span>
                </div>
              ))}
            </div>
            <button
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => setShowPersonaModal(true)}
            >
              <UserCheck size={14} /> Upload Your Face & Full-Body Photo
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
