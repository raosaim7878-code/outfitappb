// Intelligent outfit generator & prompt stylist (zero cost, works offline, optional BYO AI key!)
import { hexToHsl, isNeutralHex } from './colorAnalysis';

function pickRandom(list) {
  if (!list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

function scorePair(a, b) {
  if (!a || !b) return 0;
  const ah = hexToHsl(a.colorHex || '#888');
  const bh = hexToHsl(b.colorHex || '#888');
  if (isNeutralHex(a.colorHex) || isNeutralHex(b.colorHex)) return 8;
  const diff = Math.abs(ah.h - bh.h);
  const dist = Math.min(diff, 360 - diff);
  if (dist < 35) return 9; // Monochromatic / analogous
  if (dist > 140 && dist < 215) return 7; // Complementary
  if (dist > 95 && dist < 135) return 6; // Triadic
  return 4;
}

export function generateOutfit({
  closet = [],
  locked = {},
  prompt = '',
  tempC = 19,
  styleDna = null,
  includeAccessories = true,
}) {
  const q = prompt.toLowerCase();
  const wantsWarm = tempC <= 18 || /(cold|winter|rain|coat|evening|night|layer|chill|autumn)/.test(q);
  const wantsCool = tempC >= 27 || /(summer|hot|beach|linen|breathable|warm)/.test(q);
  const wantsFormal = /(wedding|dinner|office|work|formal|date|smart|tailored|interview|meeting|rooftop)/.test(q);
  const wantsCasual = /(casual|coffee|gym|weekend|street|errand|chill|travel)/.test(q);
  const wantsDark = /(black|dark|monochrome|minimal|moody|noir|charcoal)/.test(q);
  const wantsEarth = /(earth|camel|olive|beige|cream|autumn|warm|neutral|old money)/.test(q);

  const byCat = (cat) => closet.filter((g) => g.category === cat);

  const scoreItem = (g) => {
    let s = Math.random() * 2.5;
    const text = `${g.name} ${g.colorName} ${g.material} ${g.occasion} ${g.fit}`.toLowerCase();
    const { l, h } = hexToHsl(g.colorHex || '#888');

    if (wantsFormal && /(tailor|wool|coat|blazer|trouser|loafer|oxford|shirt|leather|watch)/.test(text)) s += 6;
    if (wantsCasual && /(tee|denim|jean|sneaker|overshirt|cap|relaxed|hoodie)/.test(text)) s += 5;
    if (wantsDark && l < 34) s += 6;
    if (wantsEarth && (isNeutralHex(g.colorHex) || (h >= 15 && h <= 100))) s += 5;
    if (wantsWarm && /(wool|coat|knit|turtleneck|overshirt|boot|scarf)/.test(text)) s += 5;
    if (wantsCool && /(linen|tee|oxford|shirt|sneaker|light)/.test(text)) s += 5;
    if (styleDna && styleDna.powerColors) {
      const match = styleDna.powerColors.some((p) => {
        const ph = hexToHsl(p.hex);
        const gh = hexToHsl(g.colorHex || '#888');
        return Math.abs(ph.h - gh.h) < 28;
      });
      if (match) s += 3.5;
    }
    if (g.favorite) s += 1.2;
    return s;
  };

  const choose = (cat, currentLocked, anchor = null) => {
    if (currentLocked) return currentLocked;
    const list = byCat(cat);
    if (!list.length) return null;
    const ranked = [...list]
      .map((item) => ({ item, score: scoreItem(item) + (anchor ? scorePair(item, anchor) * 0.6 : 0) }))
      .sort((a, b) => b.score - a.score);
    return ranked[0]?.item || pickRandom(list);
  };

  const top = choose('tops', locked.top);
  const bottom = choose('bottoms', locked.bottom, top);
  const outerwear = wantsWarm || Math.random() > 0.35 || locked.outerwear
    ? choose('outerwear', locked.outerwear, bottom || top)
    : null;
  const shoes = choose('shoes', locked.shoes, bottom);

  // Accessories: watch, belt matching shoe leather, and occasional eyewear or cap
  const accessories = byCat('accessories');
  const watch = includeAccessories
    ? locked.watch || accessories.find((a) => a.subType === 'watch' || /watch/i.test(a.name)) || null
    : null;

  let belt = locked.belt || null;
  if (includeAccessories && !belt) {
    const belts = accessories.filter((a) => a.subType === 'belt' || /belt/i.test(a.name));
    if (belts.length && shoes) {
      belt = belts
        .map((b) => ({ b, score: scorePair(b, shoes) }))
        .sort((a, b) => b.score - a.score)[0]?.b || belts[0];
    } else if (belts.length) {
      belt = belts[0];
    }
  }

  let extra = locked.extra || null;
  if (includeAccessories && !extra && Math.random() > 0.35) {
    const extras = accessories.filter((a) => /glass|sunglass|cap|hat|tote|bag|scarf/i.test(a.name) || ['eyewear', 'cap', 'bag'].includes(a.subType));
    extra = pickRandom(extras);
  }

  const pieces = [outerwear, top, bottom, shoes, watch, belt, extra].filter(Boolean);
  const colorHarmonyScore = Math.min(
    99,
    Math.round(
      76 +
        scorePair(top, bottom) * 1.4 +
        (outerwear ? scorePair(outerwear, top) * 0.8 : 4) +
        (styleDna ? 4 : 0)
    )
  );

  const label = wantsFormal
    ? 'Tailored Evening Edit'
    : wantsDark
    ? 'Monochrome Studio Fit'
    : wantsEarth
    ? 'Warm Earth Capsule'
    : wantsWarm
    ? 'Layered Cool-Weather Look'
    : wantsCool
    ? 'Breezy Daylight Fit'
    : 'Effortless Daily Edit';

  const rationale = buildRationale({ label, prompt, tempC, pieces, belt, shoes, styleDna });

  return {
    id: `fit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: prompt ? prompt.slice(0, 32).replace(/^\w/, (c) => c.toUpperCase()) : label,
    slots: { outerwear, top, bottom, shoes, watch, belt, extra },
    score: colorHarmonyScore,
    rationale,
    occasion: wantsFormal ? 'Smart Casual' : wantsCasual ? 'Casual' : 'Everyday',
    createdAt: new Date().toISOString(),
  };
}

function buildRationale({ prompt, tempC, belt, shoes, styleDna }) {
  const parts = [];
  if (prompt) parts.push(`Built around "${prompt.trim()}".`);
  if (tempC <= 18) parts.push(`Balanced for ${tempC}°C with breathable warmth and layering.`);
  else if (tempC >= 27) parts.push(`Kept light and airy for ${tempC}°C weather.`);
  else parts.push(`Proportioned for comfortable ${tempC}°C mild conditions.`);
  if (belt && shoes) parts.push(`Belt toned to complement your ${shoes.name.toLowerCase()}.`);
  if (styleDna?.season) parts.push(`Aligned with your ${styleDna.season} palette.`);
  return parts.join(' ');
}

export function analyzeClosetGaps(closet = []) {
  const count = (cat) => closet.filter((g) => g.category === cat).length;
  const gaps = [];
  if (count('tops') < 4) gaps.push({ title: 'Add a neutral knit or Oxford shirt', category: 'tops', impact: '+14 new outfits' });
  if (count('bottoms') < 3) gaps.push({ title: 'Add straight-leg trousers or chinos', category: 'bottoms', impact: '+12 new outfits' });
  if (count('outerwear') < 2) gaps.push({ title: 'Add a transitional overshirt or trench', category: 'outerwear', impact: '+10 layered fits' });
  if (count('shoes') < 3) gaps.push({ title: 'Add leather loafers or clean sneakers', category: 'shoes', impact: '+9 smart pairings' });
  if (count('accessories') < 3) gaps.push({ title: 'Add a leather belt & classic watch', category: 'accessories', impact: 'Elevates every look' });
  if (!gaps.length) {
    gaps.push({ title: 'Your capsule is balanced! Try adding a statement color piece.', category: 'tops', impact: 'High versatility' });
  }
  return gaps;
}

export async function generateOptionalCloudStylistTip(apiConfig, prompt, outfitSummary) {
  if (!apiConfig?.key) return null;
  try {
    if (apiConfig.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiConfig.key}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a concise luxury wardrobe stylist. Give a sharp 2-sentence styling tip.',
            },
            { role: 'user', content: `Request: ${prompt}. Outfit pieces: ${outfitSummary}.` },
          ],
          max_tokens: 90,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.choices?.[0]?.message?.content?.trim() || null;
    }
    if (apiConfig.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiConfig.key)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a concise luxury wardrobe stylist. Give a sharp 2-sentence tip for this outfit (${outfitSummary}) answering: "${prompt}".`,
                },
              ],
            },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    }
  } catch {
    return null;
  }
  return null;
}
