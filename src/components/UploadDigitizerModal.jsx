import React, { useState, useRef } from 'react';
import { X, Upload, Sparkles, Check, Scissors, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../utils/storage';
import { autoTagGarment, removeBackground } from '../utils/bgRemoval';
import { playSuccess, playTap } from '../utils/sound';

export default function UploadDigitizerModal() {
  const { showUpload, setShowUpload, addGarment } = useApp();
  const [stage, setStage] = useState('idle'); // idle | scanning | reveal
  const [autoCutout, setAutoCutout] = useState(true);
  const [queue, setQueue] = useState([]);
  const [progressText, setProgressText] = useState('');
  const inputRef = useRef(null);

  if (!showUpload) return null;

  const processFiles = async (files) => {
    if (!files || !files.length) return;
    playTap();
    setStage('scanning');
    const results = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgressText(`Digitizing piece ${i + 1} of ${files.length}…`);
      const raw = await compressImageFile(file, 720, 0.85);
      const cut = autoCutout ? await removeBackground(raw, 40, 16) : raw;
      const tags = await autoTagGarment(cut, file.name);
      results.push({
        ...tags,
        image: cut,
        originalImage: raw,
        isPhoto: true,
        isCutout: autoCutout,
      });
    }

    setQueue(results);
    setStage('reveal');
    playSuccess();
  };

  const handleSaveAll = () => {
    queue.forEach((item) => addGarment(item, 20));
    setQueue([]);
    setStage('idle');
    setShowUpload(false);
  };

  const close = () => {
    setQueue([]);
    setStage('idle');
    setShowUpload(false);
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">Closet Digitizer · Free & Local</div>
            <h2 className="section-title">Upload Single or Pile of Clothes</h2>
          </div>
          <button className="btn-icon" onClick={close} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {stage === 'idle' && (
            <div>
              <div
                onClick={() => inputRef.current?.click()}
                style={{
                  border: '2px dashed var(--border-strong)',
                  borderRadius: 'var(--r-xl)',
                  padding: '48px 24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'var(--bg-elevated)',
                  transition: 'border-color 180ms ease',
                }}
              >
                <div style={{
                  width: 60, height: 60, borderRadius: '50%',
                  background: 'var(--surface)', display: 'grid', placeItems: 'center',
                  margin: '0 auto 16px', boxShadow: 'var(--shadow-xs)',
                }}>
                  <Upload size={24} color="var(--accent)" />
                </div>
                <h3 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: 6 }}>
                  Drop photos of your clothes
                </h3>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', maxWidth: 420, margin: '0 auto' }}>
                  Select one item or an entire pile at once. Each photo is cut out, color-sampled, and auto-tagged right inside your browser.
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => processFiles(Array.from(e.target.files || []))}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, padding: '14px 16px', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Scissors size={18} color="var(--accent)" />
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Auto Background Cut-Out</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Clean transparent silhouette on plain backdrops</div>
                  </div>
                </div>
                <button
                  className={`chip ${autoCutout ? 'active' : ''}`}
                  onClick={() => { playTap(); setAutoCutout(!autoCutout); }}
                >
                  {autoCutout ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          )}

          {stage === 'scanning' && (
            <div style={{ textAlign: 'center', padding: '56px 20px' }}>
              <div style={{
                width: 110, height: 140, margin: '0 auto 22px',
                borderRadius: 'var(--r-md)', border: '1px solid var(--border)',
                background: 'var(--bg-elevated)', position: 'relative', overflow: 'hidden',
                display: 'grid', placeItems: 'center',
              }}>
                <Layers size={36} color="var(--ink-faint)" />
                <div style={{
                  position: 'absolute', left: 0, right: 0, height: 3,
                  background: 'var(--accent)', boxShadow: '0 0 18px var(--accent)',
                  animation: 'scanBeam 1.2s ease-in-out infinite alternate',
                }} />
              </div>
              <h3 className="font-serif" style={{ fontSize: '1.7rem' }}>{progressText}</h3>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.86rem', marginTop: 6 }}>
                Removing background, extracting dominant hex color & tagging fabric…
              </p>
            </div>
          )}

          {stage === 'reveal' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Sparkles size={16} color="var(--accent)" />
                <span style={{ fontWeight: 600 }}>
                  {queue.length} {queue.length === 1 ? 'piece' : 'pieces'} digitized and ready!
                </span>
              </div>
              <div className="garment-grid" style={{ maxHeight: 360, overflowY: 'auto', paddingBottom: 8 }}>
                {queue.map((item, idx) => (
                  <div key={idx} className="surface-card" style={{ overflow: 'hidden' }}>
                    <div className={item.isCutout ? 'checker-bg' : ''} style={{ aspectRatio: '3 / 4', display: 'grid', placeItems: 'center' }}>
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: item.isCutout ? 'contain' : 'cover', padding: item.isCutout ? 10 : 0 }} />
                    </div>
                    <div style={{ padding: 10 }}>
                      <input
                        className="input"
                        style={{ padding: '6px 9px', fontSize: '0.82rem', fontWeight: 600 }}
                        value={item.name}
                        onChange={(e) => setQueue((prev) => prev.map((q, i) => (i === idx ? { ...q, name: e.target.value } : q)))}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 7, fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.colorHex, display: 'inline-block' }} />
                          {item.colorName}
                        </span>
                        <span>{item.category}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button className="btn btn-secondary" onClick={() => setStage('idle')}>Scan More</button>
                <button className="btn btn-primary" onClick={handleSaveAll}>
                  <Check size={16} />
                  Add All to Closet (+{queue.length * 20} XP)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
