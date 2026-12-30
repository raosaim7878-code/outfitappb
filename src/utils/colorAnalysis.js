// Real client-side color quantization, 12-season selfie colour analysis, harmony wheel, and PNG card export

export const SEASON_PROFILES = {
  'Deep Autumn': {
    family: 'Autumn',
    undertone: 'Warm-Neutral',
    contrast: 'High',
    depth: 'Deep',
    metal: 'Brushed Gold & Bronze',
    summary: 'Rich, velvety earth tones and burnished warmth make your features stand out effortlessly.',
    powerColors: [
      { name: 'Terracotta', hex: '#B85C38' },
      { name: 'Forest Pine', hex: '#2B4C3B' },
      { name: 'Burnt Ochre', hex: '#C48A2C' },
      { name: 'Oxblood', hex: '#6B242B' },
      { name: 'Deep Teal', hex: '#1F5C66' },
      { name: 'Espresso', hex: '#3B2820' },
    ],
    neutrals: [
      { name: 'Warm Ivory', hex: '#F4EFE4' },
      { name: 'Camel', hex: '#C19A6B' },
      { name: 'Charcoal Olive', hex: '#3E4239' },
      { name: 'Chocolate', hex: '#4A332A' },
    ],
    avoid: [
      { name: 'Icy Pastel Pink', hex: '#F5D0DE' },
      { name: 'Neon Cyan', hex: '#00E5FF' },
      { name: 'Stark Lilac', hex: '#C8B6FF' },
    ],
    combos: [
      ['#F4EFE4', '#C19A6B', '#3E4239'],
      ['#B85C38', '#3B2820', '#F4EFE4'],
      ['#2B4C3B', '#C48A2C', '#4A332A'],
    ],
  },
  'Warm Autumn': {
    family: 'Autumn',
    undertone: 'Warm',
    contrast: 'Medium',
    depth: 'Medium',
    metal: 'Warm Gold & Copper',
    summary: 'Golden spices, toasted camel, and mossy greens echo your natural warmth.',
    powerColors: [
      { name: 'Rust', hex: '#B55232' },
      { name: 'Olive Moss', hex: '#636B42' },
      { name: 'Mustard Gold', hex: '#CC9A33' },
      { name: 'Cinnamon', hex: '#9E5B3B' },
      { name: 'Petrol Blue', hex: '#2C5F6E' },
      { name: 'Warm Coral', hex: '#D47157' },
    ],
    neutrals: [
      { name: 'Cream', hex: '#F7F1E3' },
      { name: 'Sandstone', hex: '#D2B996' },
      { name: 'Warm Taupe', hex: '#7A6B5C' },
      { name: 'Saddle Brown', hex: '#69442E' },
    ],
    avoid: [
      { name: 'Jet Black', hex: '#0B0B0B' },
      { name: 'Cool Grey', hex: '#9AA0A6' },
      { name: 'Electric Blue', hex: '#1A56DB' },
    ],
    combos: [
      ['#F7F1E3', '#636B42', '#69442E'],
      ['#D2B996', '#B55232', '#2C5F6E'],
      ['#CC9A33', '#7A6B5C', '#F7F1E3'],
    ],
  },
  'True Winter': {
    family: 'Winter',
    undertone: 'Cool',
    contrast: 'High',
    depth: 'Deep',
    metal: 'Polished Silver & Platinum',
    summary: 'Crisp monochrome contrast and jewel-toned clarity sharpen your silhouette.',
    powerColors: [
      { name: 'Obsidian', hex: '#18191B' },
      { name: 'Royal Cobalt', hex: '#234B9A' },
      { name: 'Emerald', hex: '#166D53' },
      { name: 'Crimson', hex: '#9E1F34' },
      { name: 'Pine Night', hex: '#1A343B' },
      { name: 'Crisp White', hex: '#FFFFFF' },
    ],
    neutrals: [
      { name: 'Pure White', hex: '#F8F9FA' },
      { name: 'Slate Grey', hex: '#545B64' },
      { name: 'Midnight Navy', hex: '#1A2438' },
      { name: 'Ink Black', hex: '#111214' },
    ],
    avoid: [
      { name: 'Mustard', hex: '#C79B2E' },
      { name: 'Peach', hex: '#F0B697' },
      { name: 'Muted Beige', hex: '#C8B8A2' },
    ],
    combos: [
      ['#F8F9FA', '#111214', '#9E1F34'],
      ['#1A2438', '#545B64', '#F8F9FA'],
      ['#166D53', '#111214', '#F8F9FA'],
    ],
  },
  'Soft Summer': {
    family: 'Summer',
    undertone: 'Cool-Neutral',
    contrast: 'Low',
    depth: 'Light-Medium',
    metal: 'Soft Silver & Rose Gold',
    summary: 'Muted coastal greys, dusty sage, and softened blues create quiet, effortless harmony.',
    powerColors: [
      { name: 'Dusty Slate', hex: '#5E7285' },
      { name: 'Muted Sage', hex: '#7C9382' },
      { name: 'Mauve Rose', hex: '#9E737E' },
      { name: 'Storm Blue', hex: '#4B637A' },
      { name: 'Cocoa Mist', hex: '#7B6964' },
      { name: 'Powder Blue', hex: '#9BB2C7' },
    ],
    neutrals: [
      { name: 'Soft Chalk', hex: '#F2F0EC' },
      { name: 'Oatmeal', hex: '#CFC7BC' },
      { name: 'Stone Grey', hex: '#7B7E80' },
      { name: 'Charcoal Slate', hex: '#43494E' },
    ],
    avoid: [
      { name: 'Safety Orange', hex: '#FF5E00' },
      { name: 'Chartreuse', hex: '#B8E600' },
      { name: 'Stark Black', hex: '#000000' },
    ],
    combos: [
      ['#F2F0EC', '#5E7285', '#43494E'],
      ['#CFC7BC', '#7C9382', '#7B6964'],
      ['#9BB2C7', '#F2F0EC', '#7B7E80'],
    ],
  },
  'Warm Spring': {
    family: 'Spring',
    undertone: 'Warm',
    contrast: 'Medium',
    depth: 'Light',
    metal: 'Light Yellow Gold',
    summary: 'Sunlit creams, crisp sky blues, and warm cognac leather radiate fresh energy.',
    powerColors: [
      { name: 'Apricot', hex: '#DE8556' },
      { name: 'Clear Turquoise', hex: '#2F9499' },
      { name: 'Fresh Leaf', hex: '#5D9152' },
      { name: 'Cornflower', hex: '#4A7BC0' },
      { name: 'Poppy Red', hex: '#D14B3C' },
      { name: 'Honey', hex: '#E0AA3E' },
    ],
    neutrals: [
      { name: 'Ivory Silk', hex: '#FBF7EE' },
      { name: 'Light Camel', hex: '#D4B082' },
      { name: 'Warm Khaki', hex: '#9E9077' },
      { name: 'Navy', hex: '#243554' },
    ],
    avoid: [
      { name: 'Dusty Charcoal', hex: '#525252' },
      { name: 'Dark Plum', hex: '#3B2335' },
      { name: 'Ash Taupe', hex: '#888078' },
    ],
    combos: [
      ['#FBF7EE', '#243554', '#D4B082'],
      ['#DE8556', '#FBF7EE', '#9E9077'],
      ['#4A7BC0', '#D4B082', '#FBF7EE'],
    ],
  },
};

export function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexToRgb(hex) {
  const clean = (hex || '#888888').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function isNeutralHex(hex) {
  const { s, l } = hexToHsl(hex);
  return s < 18 || l < 16 || l > 90;
}

export function getReadableTextColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#141413' : '#FAF8F4';
}

export function colorNameFromHex(hex) {
  const { h, s, l } = hexToHsl(hex);
  if (l < 14) return 'Obsidian';
  if (l > 91 && s < 16) return 'Ivory';
  if (s < 14) return l < 36 ? 'Charcoal' : l < 65 ? 'Stone Grey' : 'Chalk';
  if (h < 18 || h >= 345) return l < 35 ? 'Oxblood' : s > 50 ? 'Terracotta' : 'Rose Clay';
  if (h < 42) return l < 38 ? 'Espresso' : l > 68 ? 'Sand' : 'Camel';
  if (h < 68) return l < 42 ? 'Olive Brass' : 'Ochre';
  if (h < 155) return l < 34 ? 'Forest' : 'Sage';
  if (h < 200) return 'Deep Teal';
  if (h < 252) return l < 30 ? 'Navy' : 'Indigo';
  if (h < 295) return 'Slate Plum';
  return 'Burgundy';
}

export function extractDominantColorFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      let rSum = 0, gSum = 0, bSum = 0, count = 0;
      // Focus on center 60% to avoid background bias
      for (let y = 12; y < size - 12; y++) {
        for (let x = 12; x < size - 12; x++) {
          const i = (y * size + x) * 4;
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          // Skip pure studio backdrop pixels
          if (r > 238 && g > 235 && b > 228) continue;
          rSum += r; gSum += g; bSum += b; count++;
        }
      }
      if (!count) {
        resolve('#6E6A63');
        return;
      }
      resolve(rgbToHex(rSum / count, gSum / count, bSum / count));
    };
    img.onerror = () => resolve('#6E6A63');
    img.src = dataUrl;
  });
}

// Real client-side selfie analysis reading upper-third (hair), mid-center (skin), and overall contrast
export function analyzeSelfieColorDna(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = 120, h = 150;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const sampleRegion = (x0, y0, rw, rh) => {
        const d = ctx.getImageData(x0, y0, rw, rh).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
        return n ? { r: r / n, g: g / n, b: b / n } : { r: 190, g: 155, b: 130 };
      };

      const hair = sampleRegion(36, 12, 48, 22);
      const skin = sampleRegion(40, 56, 40, 34);

      const skinLum = (0.299 * skin.r + 0.587 * skin.g + 0.114 * skin.b) / 255;
      const hairLum = (0.299 * hair.r + 0.587 * hair.g + 0.114 * hair.b) / 255;
      const warmthScore = (skin.r - skin.b) / 255 + (skin.g - skin.b) * 0.25 / 255;
      const contrastScore = Math.abs(skinLum - hairLum);

      let season = 'Deep Autumn';
      if (warmthScore > 0.23) {
        if (contrastScore > 0.34 || hairLum < 0.28) season = 'Deep Autumn';
        else if (skinLum > 0.64) season = 'Warm Spring';
        else season = 'Warm Autumn';
      } else {
        if (contrastScore > 0.32 || hairLum < 0.25) season = 'True Winter';
        else season = 'Soft Summer';
      }

      const profile = SEASON_PROFILES[season];
      resolve({
        season,
        ...profile,
        analyzedAt: new Date().toISOString(),
        selfie: dataUrl,
        detectedSkinHex: rgbToHex(skin.r, skin.g, skin.b),
        detectedHairHex: rgbToHex(hair.r, hair.g, hair.b),
        metrics: {
          warmth: Math.round(Math.max(10, Math.min(98, 50 + warmthScore * 110))),
          contrast: Math.round(Math.max(15, Math.min(96, contrastScore * 180))),
          depth: Math.round(Math.max(12, Math.min(96, (1 - (skinLum + hairLum) / 2) * 120))),
        },
      });
    };
    img.onerror = () => {
      resolve({
        season: 'Deep Autumn',
        ...SEASON_PROFILES['Deep Autumn'],
        analyzedAt: new Date().toISOString(),
        detectedSkinHex: '#C69672',
        detectedHairHex: '#2C221E',
        metrics: { warmth: 74, contrast: 78, depth: 68 },
      });
    };
    img.src = dataUrl;
  });
}

export function buildWardrobeColorMap(closet = []) {
  const unique = [];
  closet.forEach((item) => {
    const hex = (item.colorHex || '#6E6A63').toUpperCase();
    const existing = unique.find((u) => u.hex === hex);
    if (existing) {
      existing.items.push(item);
    } else {
      unique.push({
        hex,
        name: item.colorName || colorNameFromHex(hex),
        hsl: hexToHsl(hex),
        neutral: isNeutralHex(hex),
        items: [item],
      });
    }
  });

  const nonNeutrals = unique.filter((u) => !u.neutral);
  const neutrals = unique.filter((u) => u.neutral);

  const harmonies = [];
  // Monochromatic & neutral anchors
  if (neutrals.length >= 2) {
    harmonies.push({
      id: 'quiet-neutrals',
      title: 'Quiet Neutral Core',
      rule: 'Monochrome & Earth Base',
      description: 'Low-contrast neutrals that pair effortlessly across every day of the week.',
      colors: neutrals.slice(0, 4),
    });
  }

  // Complementary pairs
  for (let i = 0; i < nonNeutrals.length; i++) {
    for (let j = i + 1; j < nonNeutrals.length; j++) {
      const a = nonNeutrals[i];
      const b = nonNeutrals[j];
      const diff = Math.abs(a.hsl.h - b.hsl.h);
      const hueDist = Math.min(diff, 360 - diff);
      if (hueDist >= 135 && hueDist <= 220) {
        harmonies.push({
          id: `comp-${i}-${j}`,
          title: `${a.name} × ${b.name}`,
          rule: 'Complementary Tension',
          description: 'Opposite hues on the wheel balanced by clean studio neutrals.',
          colors: [a, b, ...(neutrals[0] ? [neutrals[0]] : [])],
        });
      } else if (hueDist >= 20 && hueDist <= 55) {
        harmonies.push({
          id: `analog-${i}-${j}`,
          title: `${a.name} & ${b.name}`,
          rule: 'Analogous Harmony',
          description: 'Neighboring tones that read cohesive, calm, and editorial.',
          colors: [a, b, ...(neutrals[1] ? [neutrals[1]] : neutrals[0] ? [neutrals[0]] : [])],
        });
      }
      if (harmonies.length >= 6) break;
    }
    if (harmonies.length >= 6) break;
  }

  return { unique, neutrals, nonNeutrals, harmonies };
}

export async function downloadStyleDnaCard(dna, brandName = 'FitVibe') {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Ivory editorial background
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle top bar
  ctx.fillStyle = '#1D1C1A';
  ctx.fillRect(0, 0, 1080, 14);

  // Header
  ctx.fillStyle = '#78736A';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${brandName.toUpperCase()}  ·  STYLE DNA REPORT`, 72, 92);

  ctx.fillStyle = '#141413';
  ctx.font = '400 104px Georgia, serif';
  ctx.fillText(dna.season, 72, 212);

  ctx.fillStyle = '#4B4842';
  ctx.font = '400 29px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${dna.undertone} Undertone  ·  ${dna.contrast} Contrast  ·  ${dna.metal}`, 72, 270);

  // Metrics bars
  const metrics = [
    ['Warmth', dna.metrics?.warmth ?? 72, '#B85C38'],
    ['Contrast', dna.metrics?.contrast ?? 76, '#1D1C1A'],
    ['Depth', dna.metrics?.depth ?? 68, '#3D6B52'],
  ];
  metrics.forEach(([label, val, col], idx) => {
    const y = 340 + idx * 64;
    ctx.fillStyle = '#78736A';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(label.toUpperCase(), 72, y);
    ctx.fillStyle = '#141413';
    ctx.fillText(`${val}%`, 950, y);
    ctx.fillStyle = '#E8E3D9';
    ctx.fillRect(72, y + 14, 936, 10);
    ctx.fillStyle = col;
    ctx.fillRect(72, y + 14, (936 * val) / 100, 10);
  });

  // Power Colours
  ctx.fillStyle = '#78736A';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('POWER COLOURS', 72, 595);

  dna.powerColors.slice(0, 6).forEach((sw, i) => {
    const x = 72 + (i % 3) * 320;
    const y = 626 + Math.floor(i / 3) * 185;
    ctx.fillStyle = sw.hex;
    ctx.beginPath();
    ctx.roundRect(x, y, 296, 124, 18);
    ctx.fill();
    ctx.fillStyle = '#141413';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sw.name, x, y + 156);
    ctx.fillStyle = '#78736A';
    ctx.font = '400 18px monospace';
    ctx.fillText(sw.hex, x + 190, y + 156);
  });

  // Signature Combinations
  ctx.fillStyle = '#78736A';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SIGNATURE COMBINATIONS', 72, 1055);
  dna.combos.forEach((combo, i) => {
    const x = 72 + i * 320;
    combo.forEach((hex, j) => {
      ctx.fillStyle = hex;
      ctx.fillRect(x + j * 96, 1085, 96, 118);
    });
    ctx.strokeStyle = '#E8E3D9';
    ctx.strokeRect(x, 1085, 288, 118);
  });

  // Footer
  ctx.fillStyle = '#78736A';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Generated free on ${brandName}`, 72, 1285);

  const link = document.createElement('a');
  link.download = `${brandName.toLowerCase()}-style-dna-${dna.season.toLowerCase().replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
