import React, { useState, useMemo } from 'react';
import { Search, Plus, Crosshair, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import GarmentCard from '../components/GarmentCard';
import { playTap } from '../utils/sound';

const CATS = [
  { id: 'all', label: 'All Pieces' },
  { id: 'tops', label: 'Tops' },
  { id: 'bottoms', label: 'Bottoms' },
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'dresses', label: 'Dresses' },
];

export default function ClosetView() {
  const { state, setShowUpload, setShowFitGun } = useApp();
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [sortBy, setSortBy] = useState('default');

  const filtered = useMemo(() => {
    let list = state.closet.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      if (onlyFavs && !g.favorite) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return `${g.name} ${g.colorName} ${g.material} ${g.brand} ${g.category}`.toLowerCase().includes(q);
      }
      return true;
    });
    if (sortBy === 'wears') list = [...list].sort((a, b) => (b.wears || 0) - (a.wears || 0));
    if (sortBy === 'price') list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    return list;
  }, [state.closet, category, search, onlyFavs, sortBy]);

  const totalValue = state.closet.reduce((sum, g) => sum + (Number(g.price) || 0), 0);
  const totalWears = state.closet.reduce((sum, g) => sum + (Number(g.wears) || 0), 0);

  return (
    <div className="view-container">
      <div className="page-header">
        <div>
          <div className="eyebrow">
            {state.closet.length} Digitized Pieces · ${totalValue.toLocaleString()} Archive · {totalWears} Wears
          </div>
          <h1 className="page-title" style={{ marginTop: 6 }}>Digital Closet</h1>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={() => { playTap(); setShowFitGun(true); }}>
            <Crosshair size={15} />
            Fit Gun
          </button>
          <button className="btn btn-primary" onClick={() => { playTap(); setShowUpload(true); }}>
            <Plus size={16} />
            Add Clothes
          </button>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 380 }}>
          <Search size={16} color="var(--ink-muted)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Search color, fabric, brand, name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className={`chip ${onlyFavs ? 'active' : ''}`}
          onClick={() => { playTap(); setOnlyFavs(!onlyFavs); }}
        >
          <Heart size={13} fill={onlyFavs ? 'currentColor' : 'none'} />
          Favorites
        </button>
        <select
          className="select"
          style={{ width: 'auto', minWidth: 140 }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="default">Recent First</option>
          <option value="wears">Most Worn</option>
          <option value="price">Highest Value</option>
        </select>
      </div>

      {/* Category Filter Rail */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 14, marginBottom: 8 }}>
        {CATS.map((c) => {
          const count = c.id === 'all' ? state.closet.length : state.closet.filter((g) => g.category === c.id).length;
          return (
            <button
              key={c.id}
              className={`chip ${category === c.id ? 'active' : ''}`}
              onClick={() => { playTap(); setCategory(c.id); }}
            >
              {c.label}
              <span style={{ opacity: 0.65, fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="tint-card" style={{ padding: 48, textAlign: 'center' }}>
          <div className="font-serif" style={{ fontSize: '1.7rem' }}>No garments match that filter</div>
          <p style={{ color: 'var(--ink-muted)', marginTop: 6, fontSize: '0.88rem' }}>
            Upload a photo or launch the Fit Gun to digitize something new.
          </p>
        </div>
      ) : (
        <div className="garment-grid">
          {filtered.map((g) => (
            <GarmentCard key={g.id} garment={g} />
          ))}
        </div>
      )}
    </div>
  );
}
