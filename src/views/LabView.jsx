import React, { useState, useMemo, useRef } from 'react';
import {
  Shuffle,
  Sparkles,
  Lock,
  Unlock,
  Bookmark,
  UserCheck,
  Heart,
  X,
  Palette,
  Layers,
  Calendar,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateOutfit, generateOptionalCloudStylistTip } from '../utils/stylist';
import { buildWardrobeColorMap } from '../utils/colorAnalysis';
import { playTap, playSuccess } from '../utils/sound';

const SLOT_DEFS = [
  { key: 'outerwear', label: 'Outerwear', category: 'outerwear' },
  { key: 'top', label: 'Top', category: 'tops' },
  { key: 'bottom', label: 'Bottom', category: 'bottoms' },
  { key: 'shoes', label: 'Shoes', category: 'shoes' },
  { key: 'watch', label: 'Watch', category: 'accessories', subType: 'watch' },
  { key: 'belt', label: 'Belt', category: 'accessories', subType: 'belt' },
  { key: 'extra', label: 'Eyewear / Cap', category: 'accessories' },
];

export default function LabView() {
  const {
    state,
    weather,
    saveOutfit,
    setActiveOutfit,
    setActiveTab,
    scheduleOutfit,
    toast,
  } = useApp();

  const [mode, setMode] = useState('builder'); // builder | swiper | colormap
  const [currentFit, setCurrentFit] = useState(
    () =>
      state.activeOutfit ||
      generateOutfit({ closet: state.closet, tempC: weather.current.temp, styleDna: state.styleDna })
  );
  const [locked, setLocked] = useState({});
  const [prompt, setPrompt] = useState('');
  const [cloudTip, setCloudTip] = useState('');
  const [thinking, setThinking] = useState(false);

  // Picker modal state
  const [pickingSlot, setPickingSlot] = useState(null);

  // Swiper deck state
  const [swiperMode, setSwiperMode] = useState('dna'); // dna | shuffle
  const [deck, setDeck] = useState(() =>
    Array.from({ length: 6 }, () =>
      generateOutfit({ closet: state.closet, tempC: weather.current.temp, styleDna: state.styleDna })
    )
  );
  const [dragX, setDragX] = useState(0);
  const dragStartRef = useRef(null);

  const colorMap = useMemo(() => buildWardrobeColorMap(state.closet), [state.closet]);

  const handleShuffle = (customPrompt = prompt) => {
    playTap();
    const lockedItems = {};
    Object.keys(locked).forEach((k) => {
      if (locked[k] && currentFit.slots?.[k]) lockedItems[k] = currentFit.slots[k];
    });
    const next = generateOutfit({
      closet: state.closet,
      locked: lockedItems,
      prompt: customPrompt,
      tempC: weather.current.temp,
      styleDna: state.styleDna,
    });
    setCurrentFit(next);
    setActiveOutfit(next);
    setCloudTip('');
  };

  const handleAskStylist = async () => {
    if (!prompt.trim()) {
      handleShuffle('');
      return;
    }
    setThinking(true);
    playTap();
    const lockedItems = {};
    Object.keys(locked).forEach((k) => {
      if (locked[k] && currentFit.slots?.[k]) lockedItems[k] = currentFit.slots[k];
    });
    const next = generateOutfit({
      closet: state.closet,
      locked: lockedItems,
      prompt,
      tempC: weather.current.temp,
      styleDna: state.styleDna,
    });
    setCurrentFit(next);
    setActiveOutfit(next);

    if (state.apiConfig?.key) {
      const summary = Object.values(next.slots).filter(Boolean).map((g) => g.name).join(', ');
      const tip = await generateOptionalCloudStylistTip(state.apiConfig, prompt, summary);
      if (tip) setCloudTip(tip);
    }
    setThinking(false);
    playSuccess();
    toast(`Styled "${next.name}" (${next.score}% match)`);
  };

  const toggleLock = (key) => {
    playTap();
    setLocked((p) => ({ ...p, [key]: !p[key] }));
  };

  const setSlotPiece = (key, item) => {
    playTap();
    const updated = {
      ...currentFit,
      slots: { ...currentFit.slots, [key]: item },
    };
    setCurrentFit(updated);
    setActiveOutfit(updated);
    setPickingSlot(null);
  };

  // Swiper handlers
  const popDeck = (liked) => {
    const topCard = deck[0];
    if (!topCard) return;
    if (liked) {
      saveOutfit(topCard);
      setCurrentFit(topCard);
      setActiveOutfit(topCard);
    } else {
      playTap();
    }
    setDragX(0);
    setDeck((prev) => {
      const rest = prev.slice(1);
      if (rest.length < 3) {
        return [
          ...rest,
          generateOutfit({
            closet: state.closet,
            tempC: weather.current.temp,
            styleDna: swiperMode === 'dna' ? state.styleDna : null,
          }),
        ];
      }
      return rest;
    });
  };

  const pickerItems = useMemo(() => {
    if (!pickingSlot) return [];
    const def = SLOT_DEFS.find((s) => s.key === pickingSlot);
    if (!def) return state.closet;
    return state.closet.filter((g) => g.category === def.category);
  }, [pickingSlot, state.closet]);

  return (
    <div className="view-container">
      <div className="page-header">
        <div>
          <div className="eyebrow">AI Outfit Maker · Free Unlimited</div>
          <h1 className="page-title" style={{ marginTop: 6 }}>The Lab</h1>
        </div>
        <div className="segmented">
          <button className={`seg-btn ${mode === 'builder' ? 'active' : ''}`} onClick={() => { playTap(); setMode('builder'); }}>
            <Layers size={15} /> Builder
          </button>
          <button className={`seg-btn ${mode === 'swiper' ? 'active' : ''}`} onClick={() => { playTap(); setMode('swiper'); }}>
            <Heart size={15} /> Swiper
          </button>
          <button className={`seg-btn ${mode === 'colormap' ? 'active' : ''}`} onClick={() => { playTap(); setMode('colormap'); }}>
            <Palette size={15} /> Color Map
          </button>
        </div>
      </div>

      {/* MODE 1: BUILDER */}
      {mode === 'builder' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* AI Prompt Bar */}
          <div className="surface-card" style={{ padding: 14, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <Wand2 size={18} color="var(--accent)" style={{ marginLeft: 4 }} />
            <input
              className="input"
              style={{ flex: '1 1 240px', border: 'none', background: 'transparent', padding: '8px 4px' }}
              placeholder="Describe the occasion or vibe (e.g. 'Rainy rooftop dinner in earth tones')"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAskStylist()}
            />
            <button className="btn btn-secondary btn-sm" onClick={() => handleShuffle('')}>
              <Shuffle size={14} /> Shuffle
            </button>
            <button className="btn btn-accent btn-sm" onClick={handleAskStylist} disabled={thinking}>
              <Sparkles size={14} /> {thinking ? 'Styling…' : 'AI Style'}
            </button>
          </div>

          {/* Summary Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 className="section-title">{currentFit.name}</h2>
                <span className="meta-pill sage">{currentFit.score}% Harmony</span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                {cloudTip || currentFit.rationale}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => saveOutfit(currentFit)}>
                <Bookmark size={14} /> Save Fit
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  saveOutfit(currentFit);
                  scheduleOutfit(new Date().toISOString().slice(0, 10), currentFit.id);
                }}
              >
                <Calendar size={14} /> Wear Today
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => { setActiveOutfit(currentFit); setActiveTab('tryon'); }}>
                <UserCheck size={14} /> Try On Persona
              </button>
            </div>
          </div>

          {/* Slot Grid */}
          <div className="lab-canvas">
            {SLOT_DEFS.map((slot) => {
              const item = currentFit.slots?.[slot.key];
              const isLocked = Boolean(locked[slot.key]);
              return (
                <div key={slot.key} className={`lab-slot ${isLocked ? 'locked' : ''}`}>
                  <div className="lab-slot-head">
                    <span>{slot.label}</span>
                    <button
                      onClick={() => toggleLock(slot.key)}
                      style={{ color: isLocked ? 'var(--accent)' : 'var(--ink-faint)', display: 'grid', placeItems: 'center' }}
                      title={isLocked ? 'Unlock piece' : 'Lock piece'}
                    >
                      {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                  </div>
                  <div className="lab-slot-img" onClick={() => setPickingSlot(slot.key)}>
                    {item ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>+ Tap to add</span>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item ? item.name : 'Empty Slot'}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                      {item && <span style={{ width: 9, height: 9, borderRadius: '50%', background: item.colorHex }} />}
                      {item ? item.colorName : 'Optional layer'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: OUTFIT SWIPER */}
      {mode === 'swiper' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div className="segmented">
            <button className={`seg-btn ${swiperMode === 'dna' ? 'active' : ''}`} onClick={() => setSwiperMode('dna')}>
              Style DNA Mode
            </button>
            <button className={`seg-btn ${swiperMode === 'shuffle' ? 'active' : ''}`} onClick={() => setSwiperMode('shuffle')}>
              Full Shuffle
            </button>
          </div>

          <div className="swiper-wrap">
            {deck.slice(0, 2).reverse().map((card, i, arr) => {
              const isTop = i === arr.length - 1;
              const transform = isTop
                ? `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`
                : 'scale(0.95) translateY(14px)';
              return (
                <div
                  key={card.id}
                  className="swiper-card"
                  style={{ transform, opacity: isTop ? 1 : 0.65, zIndex: isTop ? 3 : 1 }}
                  onPointerDown={(e) => {
                    if (!isTop) return;
                    dragStartRef.current = e.clientX;
                  }}
                  onPointerMove={(e) => {
                    if (!isTop || dragStartRef.current === null) return;
                    setDragX(e.clientX - dragStartRef.current);
                  }}
                  onPointerUp={() => {
                    if (!isTop || dragStartRef.current === null) return;
                    dragStartRef.current = null;
                    if (dragX > 90) popDeck(true);
                    else if (dragX < -90) popDeck(false);
                    else setDragX(0);
                  }}
                >
                  {isTop && dragX > 45 && <div className="swiper-stamp wear">SAVE FIT</div>}
                  {isTop && dragX < -45 && <div className="swiper-stamp skip">NEXT</div>}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div className="eyebrow">{card.occasion}</div>
                      <h3 className="section-title">{card.name}</h3>
                    </div>
                    <span className="meta-pill sage">{card.score}%</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flex: 1 }}>
                    {Object.values(card.slots || {}).filter(Boolean).slice(0, 4).map((g) => (
                      <div key={g.id} className="mini-garment-tile" style={{ aspectRatio: 'auto' }}>
                        <img src={g.image} alt={g.name} />
                        <span>{g.name}</span>
                      </div>
                    ))}
                  </div>

                  <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{card.rationale}</p>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            <button className="btn-icon" style={{ width: 56, height: 56, color: 'var(--rose)' }} onClick={() => popDeck(false)} aria-label="Skip look">
              <X size={24} />
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                if (deck[0]) {
                  setActiveOutfit(deck[0]);
                  setActiveTab('tryon');
                }
              }}
            >
              <UserCheck size={16} /> Try On
            </button>
            <button className="btn-icon" style={{ width: 56, height: 56, background: 'var(--sage)', color: '#fff', borderColor: 'transparent' }} onClick={() => popDeck(true)} aria-label="Save look">
              <Heart size={24} fill="currentColor" />
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: COLOR MAP */}
      {mode === 'colormap' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="surface-card" style={{ padding: 22 }}>
            <div className="eyebrow">Your Wardrobe Swatches ({colorMap.unique.length} unique tones)</div>
            <h2 className="section-title" style={{ marginBottom: 14 }}>Colours extracted from your own closet</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {colorMap.unique.map((c) => (
                <div key={c.hex} className="tint-card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: c.hex, border: '2px solid var(--surface)', boxShadow: 'var(--shadow-xs)' }} />
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{c.name}</div>
                    <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                      {c.items.length} {c.items.length === 1 ? 'piece' : 'pieces'} · {c.neutral ? 'Neutral' : 'Accent'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="two-col">
            {colorMap.harmonies.map((h) => (
              <div key={h.id} className="surface-card" style={{ padding: 20 }}>
                <div className="meta-pill accent" style={{ marginBottom: 8 }}>{h.rule}</div>
                <h3 className="section-title">{h.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 4 }}>{h.description}</p>
                <div style={{ display: 'flex', height: 48, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', margin: '14px 0' }}>
                  {h.colors.map((c) => (
                    <div key={c.hex} style={{ flex: 1, background: c.hex }} title={`${c.name} (${c.hex})`} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                  {h.colors.flatMap((c) => c.items).slice(0, 4).map((g) => (
                    <div key={g.id} style={{ width: 64, height: 80, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0, background: '#FAF8F4' }}>
                      <img src={g.image} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Piece Picker Modal */}
      {pickingSlot && (
        <div className="modal-backdrop" onClick={() => setPickingSlot(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="section-title">Choose {SLOT_DEFS.find((s) => s.key === pickingSlot)?.label}</h3>
              <button className="btn-icon" onClick={() => setPickingSlot(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="garment-grid">
                <button
                  className="tint-card"
                  style={{ minHeight: 160, display: 'grid', placeItems: 'center', fontWeight: 600, color: 'var(--ink-muted)' }}
                  onClick={() => setSlotPiece(pickingSlot, null)}
                >
                  Clear Slot
                </button>
                {pickerItems.map((item) => (
                  <div
                    key={item.id}
                    className="garment-card"
                    onClick={() => setSlotPiece(pickingSlot, item)}
                  >
                    <div className="garment-thumb">
                      <img src={item.image} alt={item.name} />
                      <span className="garment-swatch-dot" style={{ background: item.colorHex }} />
                    </div>
                    <div className="garment-info">
                      <div className="garment-name">{item.name}</div>
                      <div className="garment-sub">{item.colorName}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
