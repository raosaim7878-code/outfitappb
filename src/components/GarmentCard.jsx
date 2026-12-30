import React from 'react';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playTap } from '../utils/sound';

export default function GarmentCard({ garment, onClick, compact = false }) {
  const { updateGarment, setEditingGarment } = useApp();

  const handleOpen = () => {
    playTap();
    if (onClick) onClick(garment);
    else setEditingGarment(garment);
  };

  const handleFav = (e) => {
    e.stopPropagation();
    playTap();
    updateGarment(garment.id, { favorite: !garment.favorite });
  };

  return (
    <article className="garment-card" onClick={handleOpen}>
      <div className={`garment-thumb ${garment.isPhoto ? 'is-studio-photo' : ''} ${garment.isCutout ? 'checker-bg cutout-contain' : ''}`}>
        <img src={garment.image} alt={garment.name} loading="lazy" />
        <button
          className={`garment-fav-btn ${garment.favorite ? 'is-fav' : ''}`}
          aria-label={garment.favorite ? 'Remove favorite' : 'Mark favorite'}
          onClick={handleFav}
        >
          <Heart size={14} fill={garment.favorite ? 'currentColor' : 'none'} />
        </button>
        <span
          className="garment-swatch-dot"
          style={{ background: garment.colorHex || '#6E6A63' }}
          title={garment.colorName}
        />
        {!compact && garment.wears > 0 && (
          <span className="garment-wear-tag">{garment.wears}×</span>
        )}
      </div>
      <div className="garment-info">
        <div className="garment-name">{garment.name}</div>
        <div className="garment-sub">
          <span>{garment.colorName || garment.category}</span>
          {!compact && garment.material && (
            <span style={{ opacity: 0.72, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {garment.fit}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
