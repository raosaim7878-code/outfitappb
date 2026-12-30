import React, { useState, useRef } from 'react';
import { Search, Upload, Bookmark, ExternalLink, Sparkles, Trash2, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXPLORE_CATALOG, EXPLORE_PROMPTS } from '../data/seedData';
import { extractDominantColorFromDataUrl, colorNameFromHex } from '../utils/colorAnalysis';
import { compressImageFile } from '../utils/storage';
import { playTap, playSuccess } from '../utils/sound';

function shopUrl(query, store = 'google') {
  const q = encodeURIComponent(query);
  if (store === 'uniqlo') return `https://www.uniqlo.com/us/en/search?q=${q}`;
  if (store === 'zara') return `https://www.zara.com/uk/en/search?searchTerm=${q}`;
  if (store === 'cos') return `https://www.cos.com/en/search.html?q=${q}`;
  return `https://www.google.com/search?tbm=shop&q=${q}`;
}

export default function DiscoverView() {
  const { state, addToWishlist, removeFromWishlist, toast } = useApp();
  const [tab, setTab] = useState('find'); // find | explore | wishlist
  const [findPhoto, setFindPhoto] = useState(null);
  const [findMeta, setFindMeta] = useState(null);
  const [findCategory, setFindCategory] = useState('jacket');
  const [exploreQuery, setExploreQuery] = useState('');
  const [activeLook, setActiveLook] = useState(EXPLORE_CATALOG[0]);
  const fileRef = useRef(null);

  const handleFindUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    playTap();
    const url = await compressImageFile(file, 720, 0.85);
    const hex = await extractDominantColorFromDataUrl(url);
    const colorName = colorNameFromHex(hex);
    setFindPhoto(url);
    setFindMeta({ hex, colorName });
    playSuccess();
    toast(`Scanned ${colorName} piece — showing dupes across 3 price tiers!`);
  };

  const handleExploreSearch = (q = exploreQuery) => {
    playTap();
    const lower = q.toLowerCase();
    const match =
      EXPLORE_CATALOG.find((item) =>
        item.tags.some((t) => lower.includes(t)) || item.title.toLowerCase().includes(lower)
      ) || {
        id: `custom_${Date.now()}`,
        title: q.trim() || 'Curated Studio Edit',
        vibe: 'Balanced Neutrals · Editorial Fit',
        palette: ['#F4EFE4', '#6F7560', '#2D2520'],
        pieces: [
          { name: `${q.trim()} Hero Layer`, category: 'outerwear', budget: 60, mid: 145, designer: 480, query: `${q} jacket coat` },
          { name: `${q.trim()} Base Top`, category: 'tops', budget: 25, mid: 65, designer: 210, query: `${q} shirt knit` },
          { name: `${q.trim()} Tailored Bottoms`, category: 'bottoms', budget: 45, mid: 110, designer: 360, query: `${q} trousers` },
          { name: `${q.trim()} Footwear`, category: 'shoes', budget: 55, mid: 145, designer: 490, query: `${q} shoes loafers sneakers` },
        ],
      };
    setActiveLook(match);
  };

  const dupeQuery = findMeta ? `${findMeta.colorName} ${findCategory}` : `camel wool ${findCategory}`;

  return (
    <div className="view-container">
      <div className="page-header">
        <div>
          <div className="eyebrow">Shop Smart · Find Dupes & Explore Looks</div>
          <h1 className="page-title" style={{ marginTop: 6 }}>Find & Explore</h1>
        </div>
        <div className="segmented">
          <button className={`seg-btn ${tab === 'find' ? 'active' : ''}`} onClick={() => setTab('find')}>
            Find Dupes
          </button>
          <button className={`seg-btn ${tab === 'explore' ? 'active' : ''}`} onClick={() => setTab('explore')}>
            Explore Looks
          </button>
          <button className={`seg-btn ${tab === 'wishlist' ? 'active' : ''}`} onClick={() => setTab('wishlist')}>
            Wishlist ({state.wishlist?.length || 0})
          </button>
        </div>
      </div>

      {/* FIND (VISUAL DUPE SCANNER) */}
      {tab === 'find' && (
        <div className="two-col">
          <section className="surface-card" style={{ padding: 22 }}>
            <div className="eyebrow">Visual Matcher</div>
            <h2 className="section-title" style={{ marginBottom: 12 }}>Point at anything to shop dupes</h2>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                aspectRatio: '4 / 3',
                borderRadius: 'var(--r-lg)',
                border: '2px dashed var(--border-strong)',
                background: 'var(--bg-elevated)',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {findPhoto ? (
                <img src={findPhoto} alt="Scanned piece" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <div style={{ textAlign: 'center', padding: 24 }}>
                  <Upload size={28} color="var(--accent)" style={{ margin: '0 auto 10px' }} />
                  <div style={{ fontWeight: 600 }}>Upload any screenshot or photo</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                    Detects dominant tone & finds matches across Budget, Mid & Designer tiers
                  </div>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFindUpload} />
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center' }}>
              <label className="field-label" style={{ margin: 0 }}>Item Type</label>
              <select className="select" value={findCategory} onChange={(e) => setFindCategory(e.target.value)}>
                <option value="jacket">Jacket / Coat</option>
                <option value="sweater">Knit / Sweater</option>
                <option value="shirt">Shirt / Tee</option>
                <option value="trousers">Trousers / Jeans</option>
                <option value="loafers">Loafers / Boots</option>
                <option value="sneakers">Sneakers</option>
                <option value="bag">Bag / Accessories</option>
              </select>
            </div>

            {findMeta && (
              <div className="tint-card" style={{ padding: 12, marginTop: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: findMeta.hex }} />
                <span style={{ fontSize: '0.86rem' }}>
                  Detected tone: <strong>{findMeta.colorName}</strong> <span className="font-mono" style={{ opacity: 0.7 }}>({findMeta.hex})</span>
                </span>
              </div>
            )}
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { tier: 'Budget Dupe', price: '$25 – $55', store: 'uniqlo', storeName: 'Search Uniqlo & High Street', tone: 'sage' },
              { tier: 'Mid-Range Match', price: '$75 – $180', store: 'zara', storeName: 'Search Zara & Studio Brands', tone: 'amber' },
              { tier: 'Designer Reference', price: '$280 – $950', store: 'cos', storeName: 'Search COS & Luxury Edit', tone: 'accent' },
            ].map((tier) => (
              <div key={tier.tier} className="surface-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className={`meta-pill ${tier.tone}`}>{tier.tier}</span>
                  <span className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 600 }}>{tier.price}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', textTransform: 'capitalize' }}>
                  {dupeQuery}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                  <a
                    className="btn btn-primary btn-sm"
                    href={shopUrl(dupeQuery, tier.store)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={14} /> {tier.storeName}
                  </a>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      addToWishlist({
                        name: `${dupeQuery} (${tier.tier})`,
                        category: findCategory,
                        priceTier: tier.tier,
                        estPrice: tier.price,
                        colorHex: findMeta?.hex || '#B68F65',
                        shopQuery: dupeQuery,
                      })
                    }
                  >
                    <Bookmark size={14} /> Save
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* EXPLORE (DESCRIBE A LOOK) */}
      {tab === 'explore' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="surface-card" style={{ padding: 14, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <Search size={18} color="var(--ink-muted)" style={{ marginLeft: 4 }} />
            <input
              className="input"
              style={{ flex: '1 1 240px', border: 'none', background: 'transparent' }}
              placeholder="Describe any look (e.g. 'Quiet luxury coffee date' or 'Tokyo utility')"
              value={exploreQuery}
              onChange={(e) => setExploreQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleExploreSearch()}
            />
            <button className="btn btn-accent btn-sm" onClick={() => handleExploreSearch()}>
              <Sparkles size={14} /> Build Look
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {EXPLORE_PROMPTS.map((p) => (
              <button key={p} className="chip" onClick={() => { setExploreQuery(p); handleExploreSearch(p); }}>
                {p}
              </button>
            ))}
          </div>

          <section className="surface-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div>
                <div className="eyebrow">{activeLook.vibe}</div>
                <h2 className="section-title" style={{ fontSize: '2rem' }}>{activeLook.title}</h2>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {(activeLook.palette || []).map((hex) => (
                  <span key={hex} style={{ width: 28, height: 28, borderRadius: '50%', background: hex, border: '1px solid var(--border-strong)' }} title={hex} />
                ))}
              </div>
            </div>

            <div className="two-col" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {activeLook.pieces.map((p, idx) => (
                <div key={idx} className="tint-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <div className="eyebrow" style={{ fontSize: '0.64rem' }}>{p.category}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{p.name}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, fontSize: '0.76rem', fontFamily: 'var(--font-mono)' }}>
                    <span className="meta-pill sage">Dupe ${p.budget}</span>
                    <span className="meta-pill">Mid ${p.mid}</span>
                    <span className="meta-pill amber">Lux ${p.designer}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    <a className="btn btn-primary btn-sm" style={{ flex: 1 }} href={shopUrl(p.query)} target="_blank" rel="noreferrer">
                      <ExternalLink size={13} /> Shop
                    </a>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        addToWishlist({
                          name: p.name,
                          category: p.category,
                          priceTier: 'Mid-Range',
                          estPrice: `$${p.budget} – $${p.mid}`,
                          colorHex: activeLook.palette?.[0] || '#B68F65',
                          shopQuery: p.query,
                        })
                      }
                    >
                      <Bookmark size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* WISHLIST */}
      {tab === 'wishlist' && (
        <div>
          {(state.wishlist || []).length === 0 ? (
            <div className="tint-card" style={{ padding: 48, textAlign: 'center' }}>
              <div className="font-serif" style={{ fontSize: '1.7rem' }}>Your wishlist is clear</div>
              <p style={{ color: 'var(--ink-muted)', marginTop: 6 }}>Save finds and dupes here before you buy.</p>
            </div>
          ) : (
            <div className="three-col">
              {(state.wishlist || []).map((w) => (
                <div key={w.id} className="surface-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="meta-pill amber">{w.priceTier}</span>
                    <button className="btn-ghost" onClick={() => removeFromWishlist(w.id)} aria-label="Remove">
                      <Trash2 size={14} color="var(--rose)" />
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 18, height: 18, borderRadius: '50%', background: w.colorHex || '#6E6A63' }} />
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{w.name}</div>
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>Est. {w.estPrice}</div>
                  <a className="btn btn-primary btn-sm" href={shopUrl(w.shopQuery || w.name)} target="_blank" rel="noreferrer">
                    <ExternalLink size={13} /> Find Online
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
