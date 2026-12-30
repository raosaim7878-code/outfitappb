import React, { useState } from 'react';
import { X, Trash2, Scissors, RotateCcw, Save, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { removeBackground } from '../utils/bgRemoval';
import { playSuccess, playTap } from '../utils/sound';

const CATEGORIES = ['tops', 'bottoms', 'outerwear', 'shoes', 'accessories', 'dresses'];
const FITS = ['Oversized', 'Relaxed', 'Regular', 'Tailored', 'Slim', 'Boxy', 'Wide-Leg', 'Straight'];
const ALL_SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter', 'All Season'];

export default function GarmentEditorModal() {
  const { editingGarment, setEditingGarment, updateGarment, deleteGarment, toast } = useApp();
  const [form, setForm] = useState(() => ({ ...editingGarment }));
  const [tolerance, setTolerance] = useState(42);
  const [processing, setProcessing] = useState(false);
  const [originalImg] = useState(editingGarment?.originalImage || editingGarment?.image);

  if (!editingGarment) return null;

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const toggleSeason = (season) => {
    playTap();
    setForm((p) => {
      const list = p.seasons || [];
      return {
        ...p,
        seasons: list.includes(season) ? list.filter((s) => s !== season) : [...list, season],
      };
    });
  };

  const handleCutout = async () => {
    setProcessing(true);
    playTap();
    const out = await removeBackground(originalImg, tolerance, 16);
    setForm((p) => ({ ...p, image: out, originalImage: originalImg, isCutout: true }));
    setProcessing(false);
    playSuccess();
    toast('Background removed locally — 100% free!');
  };

  const handleRestore = () => {
    playTap();
    setForm((p) => ({ ...p, image: originalImg, isCutout: false }));
  };

  const handleSave = () => {
    updateGarment(editingGarment.id, form);
    playSuccess();
    toast(`Updated "${form.name}"`);
    setEditingGarment(null);
  };

  const handleDelete = () => {
    deleteGarment(editingGarment.id);
    setEditingGarment(null);
  };

  const cpw = form.price > 0 && form.wears > 0 ? (form.price / form.wears).toFixed(1) : null;

  return (
    <div className="modal-backdrop" onClick={() => setEditingGarment(null)}>
      <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">Edit Piece</div>
            <h2 className="section-title">{form.name || 'Untitled Garment'}</h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-icon"
              aria-label="Favorite"
              onClick={() => setField('favorite', !form.favorite)}
              style={{ color: form.favorite ? 'var(--accent)' : 'var(--ink-muted)' }}
            >
              <Heart size={16} fill={form.favorite ? 'currentColor' : 'none'} />
            </button>
            <button className="btn-icon" onClick={() => setEditingGarment(null)} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body two-col">
          {/* Left: Studio Image + Interactive Background Remover */}
          <div>
            <div
              className={form.isCutout ? 'checker-bg' : ''}
              style={{
                borderRadius: 'var(--r-lg)',
                overflow: 'hidden',
                aspectRatio: '3 / 4',
                border: '1px solid var(--border)',
                background: form.isCutout ? undefined : '#FAF8F4',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <img
                src={form.image}
                alt={form.name}
                style={{ width: '100%', height: '100%', objectFit: form.isCutout ? 'contain' : 'cover', padding: form.isCutout ? 18 : 0 }}
              />
            </div>

            <div className="tint-card" style={{ padding: 14, marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="eyebrow">Free Cut-Out Tool</span>
                <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                  Tolerance: {tolerance}
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="85"
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={handleCutout} disabled={processing}>
                  <Scissors size={14} />
                  {processing ? 'Cutting out…' : 'Remove Background'}
                </button>
                {form.isCutout && (
                  <button className="btn btn-secondary btn-sm" onClick={handleRestore}>
                    <RotateCcw size={14} />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Metadata Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="field-label">Piece Name</label>
              <input className="input" value={form.name || ''} onChange={(e) => setField('name', e.target.value)} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="field-label">Category</label>
                <select className="select" value={form.category} onChange={(e) => setField('category', e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">Fit</label>
                <select className="select" value={form.fit || 'Regular'} onChange={(e) => setField('fit', e.target.value)}>
                  {FITS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="field-label">Color Name</label>
                <input className="input" value={form.colorName || ''} onChange={(e) => setField('colorName', e.target.value)} />
              </div>
              <div>
                <label className="field-label">Hex Swatch</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="color"
                    value={form.colorHex || '#6E6A63'}
                    onChange={(e) => setField('colorHex', e.target.value)}
                    style={{ width: 46, height: 42, border: '1px solid var(--border)', borderRadius: 10, padding: 2, background: 'var(--surface)' }}
                  />
                  <input
                    className="input font-mono"
                    value={form.colorHex || ''}
                    onChange={(e) => setField('colorHex', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="field-label">Material / Fabric</label>
                <input className="input" value={form.material || ''} onChange={(e) => setField('material', e.target.value)} />
              </div>
              <div>
                <label className="field-label">Brand</label>
                <input className="input" value={form.brand || ''} onChange={(e) => setField('brand', e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label className="field-label">Price ($)</label>
                <input type="number" className="input" value={form.price ?? 0} onChange={(e) => setField('price', Number(e.target.value))} />
              </div>
              <div>
                <label className="field-label">Wears</label>
                <input type="number" className="input" value={form.wears ?? 0} onChange={(e) => setField('wears', Number(e.target.value))} />
              </div>
              <div>
                <label className="field-label">Cost / Wear</label>
                <div className="input font-mono" style={{ background: 'var(--bg-elevated)', color: 'var(--sage)', fontWeight: 600 }}>
                  {cpw ? `$${cpw}` : '—'}
                </div>
              </div>
            </div>

            <div>
              <label className="field-label">Seasons</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {ALL_SEASONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`chip ${(form.seasons || []).includes(s) ? 'active' : ''}`}
                    onClick={() => toggleSeason(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-ghost" style={{ color: 'var(--rose)' }} onClick={handleDelete}>
                <Trash2 size={15} />
                Delete Piece
              </button>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={15} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
