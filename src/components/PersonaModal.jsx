import React, { useState, useRef } from 'react';
import { X, Upload, Camera, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../utils/storage';
import { playTap } from '../utils/sound';

const BODY_TYPES = ['Lean', 'Balanced', 'Athletic', 'Broad', 'Curvy', 'Petite'];
const SKIN_TONES = ['#F2D3BC', '#E0B492', '#C69672', '#A67252', '#7D5137', '#4E3122'];

export default function PersonaModal() {
  const { state, showPersonaModal, setShowPersonaModal, updatePersona, toast } = useApp();
  const [form, setForm] = useState(state.persona);
  const [timer, setTimer] = useState(null);
  const faceRef = useRef(null);
  const bodyRef = useRef(null);

  if (!showPersonaModal) return null;

  const handleFile = async (e, key) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 720, 0.85);
    setForm((p) => ({ ...p, [key]: dataUrl }));
    playTap();
  };

  const triggerTimerTip = () => {
    setTimer(3);
    const id = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(id);
          bodyRef.current?.click();
          return null;
        }
        return t - 1;
      });
    }, 800);
  };

  const handleSave = () => {
    updatePersona(form);
    toast('Persona studio updated!');
    setShowPersonaModal(false);
  };

  return (
    <div className="modal-backdrop" onClick={() => setShowPersonaModal(false)}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">Two-Step Virtual Try-On Avatar</div>
            <h2 className="section-title">Build Your Persona</h2>
          </div>
          <button className="btn-icon" onClick={() => setShowPersonaModal(false)} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div
              onClick={() => faceRef.current?.click()}
              style={{
                aspectRatio: '3 / 4',
                borderRadius: 'var(--r-lg)',
                border: '1.5px dashed var(--border-strong)',
                background: 'var(--bg-elevated)',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              {form.facePhoto ? (
                <img src={form.facePhoto} alt="Face" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ textAlign: 'center', padding: 16 }}>
                  <Camera size={24} color="var(--accent)" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>1. Face Selfie</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Clear front lighting</div>
                </div>
              )}
              <input ref={faceRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFile(e, 'facePhoto')} />
            </div>

            <div
              onClick={() => bodyRef.current?.click()}
              style={{
                aspectRatio: '3 / 4',
                borderRadius: 'var(--r-lg)',
                border: '1.5px dashed var(--border-strong)',
                background: 'var(--bg-elevated)',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              {form.fullBodyPhoto ? (
                <img src={form.fullBodyPhoto} alt="Head to toe" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ textAlign: 'center', padding: 16 }}>
                  <Upload size={24} color="var(--sage)" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>2. Head-to-Toe</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Stand straight, relaxed arms</div>
                </div>
              )}
              {timer && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '3rem', fontFamily: 'var(--font-serif)' }}>
                  {timer}
                </div>
              )}
              <input ref={bodyRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFile(e, 'fullBodyPhoto')} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button className="btn btn-secondary btn-sm" onClick={triggerTimerTip}>
              <Camera size={14} />
              3-Second Self-Timer Upload
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="field-label">Persona Name</label>
              <input className="input" value={form.name || ''} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="field-label">Height (cm)</label>
              <input type="number" className="input" value={form.heightCm || 176} onChange={(e) => setForm((p) => ({ ...p, heightCm: Number(e.target.value) }))} />
            </div>
          </div>

          <div>
            <label className="field-label">Body Silhouette</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {BODY_TYPES.map((b) => (
                <button
                  key={b}
                  className={`chip ${form.bodyType === b ? 'active' : ''}`}
                  onClick={() => { playTap(); setForm((p) => ({ ...p, bodyType: b })); }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label">Avatar Skin Tone</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {SKIN_TONES.map((hex) => (
                <button
                  key={hex}
                  onClick={() => { playTap(); setForm((p) => ({ ...p, skinTone: hex })); }}
                  style={{
                    width: 34, height: 34, borderRadius: '50%', background: hex,
                    border: form.skinTone === hex ? '3px solid var(--ink)' : '2px solid var(--border)',
                  }}
                  aria-label={`Skin tone ${hex}`}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
            <button className="btn btn-secondary" onClick={() => setShowPersonaModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>
              <Check size={16} />
              Save Persona
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
