import React, { useState, useRef } from 'react';
import { X, Camera, Download, Sparkles, Upload, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  analyzeSelfieColorDna,
  downloadStyleDnaCard,
  SEASON_PROFILES,
  getReadableTextColor,
} from '../utils/colorAnalysis';
import { compressImageFile } from '../utils/storage';
import { playSuccess, playTap } from '../utils/sound';

export default function StyleDnaModal() {
  const { state, showStyleDna, setShowStyleDna, updateStyleDna, toast } = useApp();
  const [dna, setDna] = useState(state.styleDna);
  const [analyzing, setAnalyzing] = useState(false);
  const [camActive, setCamActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  if (!showStyleDna) return null;

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
  };

  const close = () => {
    stopCamera();
    setShowStyleDna(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCamActive(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 60);
    } catch {
      toast('Camera blocked — upload a selfie photo instead!');
    }
  };

  const snapSelfie = async () => {
    const v = videoRef.current;
    if (!v) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth || 480;
    canvas.height = v.videoHeight || 640;
    canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    stopCamera();
    await runAnalysis(dataUrl);
  };

  const runAnalysis = async (dataUrl) => {
    setAnalyzing(true);
    playTap();
    setTimeout(async () => {
      const result = await analyzeSelfieColorDna(dataUrl);
      setDna(result);
      updateStyleDna(result);
      setAnalyzing(false);
      playSuccess();
    }, 900);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 640, 0.86);
    await runAnalysis(dataUrl);
  };

  const switchSeason = (seasonName) => {
    playTap();
    const updated = {
      ...dna,
      season: seasonName,
      ...SEASON_PROFILES[seasonName],
      analyzedAt: new Date().toISOString(),
      isStarter: false,
    };
    setDna(updated);
    updateStyleDna(updated);
  };

  const handleDownload = async () => {
    playTap();
    await downloadStyleDnaCard(dna, state.brand?.name || 'FitVibe');
    toast('Style DNA card saved as PNG!');
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">12-Season Colour Analysis · Free</div>
            <h2 className="section-title">Your Style DNA</h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={handleDownload}>
              <Download size={14} />
              Save Card PNG
            </button>
            <button className="btn-icon" onClick={close} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body two-col">
          {/* Left: Selfie Scanner */}
          <div>
            <div style={{
              borderRadius: 'var(--r-xl)',
              overflow: 'hidden',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              aspectRatio: '3 / 4',
              position: 'relative',
              display: 'grid',
              placeItems: 'center',
            }}>
              {camActive ? (
                <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
              ) : dna.selfie ? (
                <img src={dna.selfie} alt="Your selfie" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ padding: 28, textAlign: 'center' }}>
                  <div style={{
                    width: 68, height: 68, borderRadius: '50%',
                    background: 'var(--surface)', margin: '0 auto 14px',
                    display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-xs)',
                  }}>
                    <Sparkles size={26} color="var(--accent)" />
                  </div>
                  <div className="font-serif" style={{ fontSize: '1.55rem' }}>One selfie reveals your season</div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 6 }}>
                    Analyzed privately inside your browser — samples skin undertone, hair depth, and contrast.
                  </p>
                </div>
              )}

              {analyzing && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(16,15,14,0.45)', display: 'grid', placeItems: 'center', color: '#FAF8F4' }}>
                  <div style={{
                    position: 'absolute', left: 0, right: 0, height: 3,
                    background: 'var(--accent)', boxShadow: '0 0 18px var(--accent)',
                    animation: 'scanBeam 1.1s ease-in-out infinite alternate',
                  }} />
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Reading undertone & contrast…</div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              {camActive ? (
                <button className="btn btn-accent" style={{ flex: 1 }} onClick={snapSelfie}>
                  <Camera size={16} />
                  Snap & Analyze
                </button>
              ) : (
                <>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={startCamera}>
                    <Camera size={16} />
                    Live Selfie
                  </button>
                  <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>
                    <Upload size={16} />
                    Upload Photo
                  </button>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
            </div>

            {/* Detected Tones */}
            <div className="tint-card" style={{ padding: 14, marginTop: 14, display: 'flex', justifyContent: 'space-around' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 24, height: 24, borderRadius: '50%', background: dna.detectedSkinHex || '#C69672', border: '2px solid var(--surface)' }} />
                <div>
                  <div className="eyebrow" style={{ fontSize: '0.62rem' }}>Skin Tone</div>
                  <div className="font-mono" style={{ fontSize: '0.74rem' }}>{dna.detectedSkinHex || '#C69672'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 24, height: 24, borderRadius: '50%', background: dna.detectedHairHex || '#2C221E', border: '2px solid var(--surface)' }} />
                <div>
                  <div className="eyebrow" style={{ fontSize: '0.62rem' }}>Hair Depth</div>
                  <div className="font-mono" style={{ fontSize: '0.74rem' }}>{dna.detectedHairHex || '#2C221E'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Season Result & Palettes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className="meta-pill accent">{dna.undertone}</span>
                <span className="meta-pill">{dna.contrast} Contrast</span>
                <span className="meta-pill sage">{dna.metal}</span>
              </div>
              <h3 className="font-serif" style={{ fontSize: '2.5rem', lineHeight: 1 }}>{dna.season}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 8 }}>{dna.summary}</p>
            </div>

            {/* Season Selector Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {Object.keys(SEASON_PROFILES).map((s) => (
                <button
                  key={s}
                  className={`chip ${dna.season === s ? 'active' : ''}`}
                  style={{ fontSize: '0.75rem', padding: '5px 11px' }}
                  onClick={() => switchSeason(s)}
                >
                  {dna.season === s && <Check size={12} />}
                  {s}
                </button>
              ))}
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                ['Warmth', dna.metrics?.warmth ?? 76, 'var(--accent)'],
                ['Contrast', dna.metrics?.contrast ?? 72, 'var(--ink)'],
                ['Depth', dna.metrics?.depth ?? 68, 'var(--sage)'],
              ].map(([label, val, col]) => (
                <div key={label} className="tint-card" style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 600 }}>
                    <span style={{ color: 'var(--ink-muted)' }}>{label}</span>
                    <span className="font-mono">{val}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${val}%`, background: col }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Power Colours */}
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Power Colours</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 9 }}>
                {dna.powerColors.map((sw) => (
                  <div key={sw.hex} className="swatch-tile" style={{ background: sw.hex, color: getReadableTextColor(sw.hex) }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{sw.name}</div>
                    <div className="font-mono" style={{ fontSize: '0.64rem', opacity: 0.8 }}>{sw.hex}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Combos */}
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Combinations Made For You</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {dna.combos.map((combo, idx) => (
                  <div key={idx} style={{ display: 'flex', height: 42, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
                    {combo.map((hex) => <div key={hex} style={{ flex: 1, background: hex }} title={hex} />)}
                  </div>
                ))}
              </div>
            </div>

            {/* Avoid */}
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Use Sparingly</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {dna.avoid.map((sw) => (
                  <div key={sw.hex} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '6px 11px', borderRadius: 99, border: '1px solid var(--border)', fontSize: '0.76rem' }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: sw.hex }} />
                    {sw.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
