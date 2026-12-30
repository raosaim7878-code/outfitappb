import React, { useState, useRef } from 'react';
import {
  X,
  Camera,
  Upload,
  Sparkles,
  Info,
  Check,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FIT_GUN_WEAPONS, FIT_GUN_HUNTS, DEMO_SCENE_HOTSPOTS } from '../data/seedData';
import { playWeaponShot, playSuccess, playTap } from '../utils/sound';
import { autoTagGarment } from '../utils/bgRemoval';
import { compressImageFile } from '../utils/storage';

function ReticleSvg({ weaponId, color }) {
  if (weaponId === 'sniper') {
    return (
      <svg width="92" height="92" viewBox="0 0 92 92" fill="none">
        <circle cx="46" cy="46" r="36" stroke={color} strokeWidth="2" />
        <line x1="46" y1="2" x2="46" y2="30" stroke={color} strokeWidth="2" />
        <line x1="46" y1="62" x2="46" y2="90" stroke={color} strokeWidth="2" />
        <line x1="2" y1="46" x2="30" y2="46" stroke={color} strokeWidth="2" />
        <line x1="62" y1="46" x2="90" y2="46" stroke={color} strokeWidth="2" />
        <circle cx="46" cy="46" r="3" fill={color} />
      </svg>
    );
  }
  if (weaponId === 'shotgun') {
    return (
      <svg width="112" height="112" viewBox="0 0 112 112" fill="none">
        <circle cx="56" cy="56" r="46" stroke={color} strokeWidth="2.5" strokeDasharray="10 8" />
        <circle cx="56" cy="56" r="22" stroke={color} strokeWidth="1.5" opacity="0.7" />
        <circle cx="38" cy="46" r="3" fill={color} />
        <circle cx="72" cy="48" r="3" fill={color} />
        <circle cx="56" cy="70" r="3" fill={color} />
      </svg>
    );
  }
  if (weaponId === 'cannon') {
    return (
      <svg width="128" height="128" viewBox="0 0 128 128" fill="none">
        <rect x="16" y="16" width="96" height="96" rx="18" stroke={color} strokeWidth="3" strokeDasharray="18 12" />
        <circle cx="64" cy="64" r="28" stroke={color} strokeWidth="2" />
        <circle cx="64" cy="64" r="6" fill={color} />
      </svg>
    );
  }
  if (weaponId === 'plasma') {
    return (
      <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
        <polygon points="44,8 78,44 44,80 10,44" stroke={color} strokeWidth="2" />
        <circle cx="44" cy="44" r="14" stroke={color} strokeWidth="2" />
        <circle cx="44" cy="44" r="3" fill={color} />
      </svg>
    );
  }
  if (weaponId === 'orbit') {
    return (
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <ellipse cx="60" cy="60" rx="52" ry="32" stroke={color} strokeWidth="2" />
        <circle cx="60" cy="60" r="4" fill={color} />
        <path d="M12 42 L20 34 M108 42 L100 34 M12 78 L20 86 M108 78 L100 86" stroke={color} strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg width="74" height="74" viewBox="0 0 74 74" fill="none">
      <circle cx="37" cy="37" r="24" stroke={color} strokeWidth="2" />
      <path d="M37 8V20M37 54V66M8 37H20M54 37H66" stroke={color} strokeWidth="2" />
      <circle cx="37" cy="37" r="2.5" fill={color} />
    </svg>
  );
}

export default function FitGunModal() {
  const { state, showFitGun, setShowFitGun, addGarment, awardPoints, toast } = useApp();
  const [phase, setPhase] = useState('play'); // play | haul
  const [weapon, setWeapon] = useState(FIT_GUN_WEAPONS[0]);
  const [hunt, setHunt] = useState(FIT_GUN_HUNTS[0]);
  const [mode, setMode] = useState('demo'); // demo | camera | photo
  const [photoSrc, setPhotoSrc] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [cursor, setCursor] = useState({ x: 50, y: 45 });
  const [flashKey, setFlashKey] = useState(0);
  const [recoilKey, setRecoilKey] = useState(0);
  const [capturedIds, setCapturedIds] = useState([]);
  const [haul, setHaul] = useState([]);
  const [haulIndex, setHaulIndex] = useState(0);

  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  if (!showFitGun) return null;

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const close = () => {
    stopCamera();
    setPhase('play');
    setHaul([]);
    setCapturedIds([]);
    setMode('demo');
    setShowFitGun(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setMode('camera');
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 60);
    } catch {
      toast('Camera unavailable — try the Interactive Closet or upload a photo!');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const url = await compressImageFile(file, 960, 0.88);
    setPhotoSrc(url);
    setMode('photo');
    playTap();
  };

  const triggerFx = () => {
    playWeaponShot(weapon.id);
    setFlashKey((k) => k + 1);
    setRecoilKey((k) => k + 1);
  };

  const cropFromElement = (sourceEl, relX, relY, boxFrac = 0.34) => {
    const canvas = document.createElement('canvas');
    const sw = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
    const sh = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
    const cw = Math.max(80, Math.round(sw * boxFrac));
    const ch = Math.max(100, Math.round(sh * boxFrac * 1.15));
    const sx = Math.max(0, Math.min(sw - cw, Math.round(sw * relX - cw / 2)));
    const sy = Math.max(0, Math.min(sh - ch, Math.round(sh * relY - ch / 2)));
    canvas.width = cw;
    canvas.height = ch;
    canvas.getContext('2d').drawImage(sourceEl, sx, sy, cw, ch, 0, 0, cw, ch);
    return canvas.toDataURL('image/jpeg', 0.88);
  };

  const shootDemoHotspot = (spot) => {
    triggerFx();
    const remainingSpots = DEMO_SCENE_HOTSPOTS.filter((s) => !capturedIds.includes(s.id));
    let targets = [spot];
    if (weapon.id === 'cannon') {
      targets = remainingSpots;
    } else if (weapon.capturesPerShot > 1) {
      targets = [spot, ...remainingSpots.filter((s) => s.id !== spot.id).slice(0, weapon.capturesPerShot - 1)];
    }

    const added = [];
    const newCaptured = [...capturedIds];
    targets.forEach((t) => {
      if (newCaptured.includes(t.id)) return;
      newCaptured.push(t.id);
      const base = state.closet.find((g) => g.id === t.garmentId);
      if (base) {
        added.push({
          ...base,
          id: `haul_${Date.now()}_${t.id}`,
          name: `${base.name} (Scan)`,
          glowColor: weapon.color,
          weaponName: weapon.name,
        });
      }
    });

    if (added.length) {
      setCapturedIds(newCaptured);
      setHaul((prev) => [...prev, ...added]);
      toast(`${weapon.name} captured ${added.length} ${added.length === 1 ? 'piece' : 'pieces'}!`);
    }
  };

  const handleStageClick = async (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    if (mode === 'demo') return; // Hotspots handle click directly

    triggerFx();
    if (mode === 'camera' && videoRef.current) {
      const crop = cropFromElement(videoRef.current, relX, relY, weapon.id === 'cannon' ? 0.85 : weapon.id === 'orbit' ? 0.65 : 0.36);
      const tags = await autoTagGarment(crop, `${weapon.name} Capture`);
      setHaul((prev) => [...prev, { ...tags, image: crop, isPhoto: true, glowColor: weapon.color, weaponName: weapon.name }]);
      toast(`Snapped "${tags.name}"!`);
    } else if (mode === 'photo' && photoSrc) {
      const img = new Image();
      img.onload = async () => {
        const crop = cropFromElement(img, relX, relY, weapon.id === 'cannon' ? 0.85 : weapon.id === 'orbit' ? 0.6 : 0.34);
        const tags = await autoTagGarment(crop, `${weapon.name} Crop`);
        setHaul((prev) => [...prev, { ...tags, image: crop, isPhoto: true, glowColor: weapon.color, weaponName: weapon.name }]);
        toast(`Grabbed "${tags.name}"!`);
      };
      img.src = photoSrc;
    }
  };

  const handleMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursor({ x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) });
  };

  const openHaul = () => {
    playSuccess();
    setHaulIndex(0);
    setPhase('haul');
  };

  const saveHaulToCloset = () => {
    haul.forEach((item) => {
      const { id, glowColor, weaponName, ...clean } = item;
      addGarment(clean, 15);
    });
    if (haul.length >= hunt.goal) {
      awardPoints(hunt.xp, `${hunt.name} Hunt Complete!`);
    }
    close();
  };

  const huntProgress = Math.min(100, Math.round((haul.length / hunt.goal) * 100));

  return (
    <div className="fitgun-overlay">
      {/* Top HUD */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(11,11,10,0.92)', gap: 12, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: weapon.color, boxShadow: `0 0 12px ${weapon.color}` }} />
          <div>
            <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.65 }}>
              {hunt.name} · {haul.length}/{hunt.goal} captured
            </div>
            <div className="font-serif" style={{ fontSize: '1.35rem', lineHeight: 1.05 }}>{weapon.name}</div>
          </div>
          <button
            className="btn-icon"
            style={{ width: 30, height: 30, background: 'rgba(255,255,255,0.1)', borderColor: 'transparent', color: '#fff' }}
            onClick={() => setShowInfo(!showInfo)}
            aria-label="Weapon info"
          >
            <Info size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {FIT_GUN_HUNTS.map((h) => (
            <button
              key={h.id}
              onClick={() => { playTap(); setHunt(h); }}
              style={{
                padding: '6px 12px', borderRadius: 99, fontSize: '0.74rem', fontWeight: 600,
                background: hunt.id === h.id ? weapon.color : 'rgba(255,255,255,0.1)',
                color: '#fff',
              }}
            >
              {h.name} ({h.goal})
            </button>
          ))}
          {haul.length > 0 && phase === 'play' && (
            <button className="btn btn-sm" style={{ background: '#FAF8F4', color: '#141413' }} onClick={openHaul}>
              Review Haul ({haul.length})
            </button>
          )}
          <button
            className="btn-icon"
            style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'transparent', color: '#fff' }}
            onClick={close}
            aria-label="Close Fit Gun"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Hunt Progress Strip */}
      <div style={{ height: 4, background: 'rgba(255,255,255,0.08)' }}>
        <div style={{ height: '100%', width: `${huntProgress}%`, background: weapon.color, transition: 'width 260ms ease' }} />
      </div>

      {phase === 'play' ? (
        <>
          <div
            ref={stageRef}
            className="fitgun-stage"
            onMouseMove={handleMove}
            onClick={handleStageClick}
            style={{ cursor: 'crosshair' }}
          >
            {showInfo && (
              <div style={{
                position: 'absolute', top: 18, left: 18, zIndex: 30, maxWidth: 280,
                padding: '12px 15px', borderRadius: 14, background: 'rgba(20,20,19,0.9)',
                border: `1px solid ${weapon.color}`, fontSize: '0.8rem',
              }}>
                <div style={{ fontWeight: 700, color: weapon.color }}>{weapon.name} · {weapon.tag}</div>
                <p style={{ opacity: 0.85, marginTop: 4 }}>{weapon.desc}</p>
              </div>
            )}

            {/* Flash Pulse on Shot */}
            {flashKey > 0 && (
              <div key={flashKey} className="fitgun-flash" style={{ background: weapon.color }} />
            )}

            {/* Background Mode Content */}
            {mode === 'demo' && (
              <div style={{ position: 'relative', width: '100%', height: '100%', maxWidth: 980, margin: '0 auto' }}>
                <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', fontSize: '0.76rem', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.7, zIndex: 4, textAlign: 'center' }}>
                  Aim & shoot any piece — or switch to Camera / Upload
                </div>
                {DEMO_SCENE_HOTSPOTS.map((spot) => {
                  const g = state.closet.find((item) => item.id === spot.garmentId);
                  if (!g) return null;
                  const captured = capturedIds.includes(spot.id);
                  return (
                    <div
                      key={spot.id}
                      className={`fitgun-target-box ${captured ? 'captured' : ''}`}
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        width: `${spot.w}%`,
                        height: `${spot.h}%`,
                        borderColor: captured ? 'rgba(255,255,255,0.2)' : weapon.color,
                        overflow: 'hidden',
                        background: '#FAF8F4',
                        padding: 0,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        shootDemoHotspot(spot);
                      }}
                    >
                      <img src={g.image} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: captured ? 0.4 : 1 }} />
                      <span style={{
                        position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
                        background: captured ? '#3D6B52' : 'rgba(14,14,13,0.82)',
                        color: '#fff', fontSize: '0.7rem', fontWeight: 600,
                        padding: '3px 9px', borderRadius: 99, whiteSpace: 'nowrap',
                      }}>
                        {captured ? '✓ Captured' : spot.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {mode === 'camera' && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  transform: weapon.id === 'orbit' ? 'scale(0.92)' : 'scale(1)',
                  transition: 'transform 280ms ease',
                }}
              />
            )}

            {mode === 'photo' && photoSrc && (
              <img
                src={photoSrc}
                alt="Uploaded pile"
                style={{
                  maxWidth: '100%', maxHeight: '100%', objectFit: 'contain',
                  transform: weapon.id === 'orbit' ? 'scale(0.92)' : 'scale(1)',
                  transition: 'transform 280ms ease',
                }}
              />
            )}

            {/* Dynamic Reticle */}
            <div className="fitgun-reticle" style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}>
              <ReticleSvg weaponId={weapon.id} color={weapon.color} />
            </div>

            {/* Bottom Weapon Rig with Recoil */}
            <div key={recoilKey} className={`fitgun-weapon-rig ${recoilKey > 0 ? 'recoil' : ''}`}>
              <svg width="200" height="84" viewBox="0 0 200 84" fill="none">
                <rect x="64" y="26" width="72" height="58" rx="14" fill="#1C1B1A" stroke={weapon.color} strokeWidth="3" />
                <rect x="86" y="6" width="28" height="32" rx="6" fill={weapon.color} />
                <circle cx="100" cy="48" r="9" fill={weapon.color} opacity="0.85" />
                <rect x="74" y="64" width="52" height="6" rx="3" fill="rgba(255,255,255,0.22)" />
              </svg>
            </div>
          </div>

          {/* Weapon Dock & Input Switcher */}
          <div style={{
            padding: '12px 18px 18px', background: '#0B0B0A',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', justifyContent: 'center' }}>
              {FIT_GUN_WEAPONS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => { playTap(); setWeapon(w); }}
                  style={{
                    padding: '9px 14px', borderRadius: 14, flexShrink: 0,
                    background: weapon.id === w.id ? w.color : 'rgba(255,255,255,0.08)',
                    border: weapon.id === w.id ? '1px solid rgba(255,255,255,0.5)' : '1px solid transparent',
                    color: '#fff', textAlign: 'left', transition: 'all 160ms ease',
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{w.name}</div>
                  <div style={{ fontSize: '0.66rem', opacity: 0.8 }}>{w.tag}</div>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-sm" style={{ background: mode === 'demo' ? '#FAF8F4' : 'rgba(255,255,255,0.12)', color: mode === 'demo' ? '#141413' : '#fff' }} onClick={() => { stopCamera(); setMode('demo'); }}>
                <Crosshair size={14} /> Studio Rack
              </button>
              <button className="btn btn-sm" style={{ background: mode === 'camera' ? '#FAF8F4' : 'rgba(255,255,255,0.12)', color: mode === 'camera' ? '#141413' : '#fff' }} onClick={startCamera}>
                <Camera size={14} /> Live Camera
              </button>
              <button className="btn btn-sm" style={{ background: mode === 'photo' ? '#FAF8F4' : 'rgba(255,255,255,0.12)', color: mode === 'photo' ? '#141413' : '#fff' }} onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Upload Photo
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoUpload} />
              {capturedIds.length > 0 && mode === 'demo' && (
                <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }} onClick={() => setCapturedIds([])}>
                  <RotateCcw size={14} /> Reset Rack
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Haul Review Side-by-Side Carousel */
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20, overflowY: 'auto' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: weapon.color, fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <Sparkles size={14} />
              {haul.length >= hunt.goal ? `${hunt.name} Complete! +${hunt.xp} Bonus XP` : 'Your Capture Haul'}
            </div>
            <h2 className="font-serif" style={{ fontSize: '2.4rem', marginTop: 4 }}>{haul.length} Pieces Ready</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 18, maxWidth: 680, width: '100%', justifyContent: 'center' }}>
            <button
              className="btn-icon"
              style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'transparent' }}
              onClick={() => setHaulIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={20} />
            </button>

            {haul[haulIndex] && (
              <div style={{
                width: 280, borderRadius: 24, overflow: 'hidden', background: '#1C1B1A',
                border: `2px solid ${haul[haulIndex].glowColor || weapon.color}`,
                boxShadow: `0 18px 50px ${haul[haulIndex].glowColor || weapon.color}44`,
              }}>
                <div style={{ aspectRatio: '3 / 4', background: '#FAF8F4' }}>
                  <img src={haul[haulIndex].image} alt={haul[haulIndex].name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: 14 }}>
                  <div style={{ fontWeight: 700 }}>{haul[haulIndex].name}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', opacity: 0.72, marginTop: 4 }}>
                    <span>{haul[haulIndex].colorName} · {haul[haulIndex].material}</span>
                    <span style={{ color: haul[haulIndex].glowColor }}>{haulIndex + 1}/{haul.length}</span>
                  </div>
                </div>
              </div>
            )}

            <button
              className="btn-icon"
              style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'transparent' }}
              onClick={() => setHaulIndex((i) => Math.min(haul.length - 1, i + 1))}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }} onClick={() => setPhase('play')}>
              Keep Shooting
            </button>
            <button className="btn" style={{ background: weapon.color, color: '#fff' }} onClick={saveHaulToCloset}>
              <Check size={16} />
              Save All to Closet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
