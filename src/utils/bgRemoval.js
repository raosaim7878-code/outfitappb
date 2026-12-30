// Real client-side studio background removal using edge-seeded flood fill + color distance feathering
import { colorNameFromHex, extractDominantColorFromDataUrl } from './colorAnalysis';

function dist(r1, g1, b1, r2, g2, b2) {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

export function removeBackground(dataUrl, tolerance = 42, feather = 18) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 640;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Average corner backdrop color
      const corners = [
        [2, 2],
        [w - 3, 2],
        [2, h - 3],
        [w - 3, h - 3],
        [Math.floor(w / 2), 2],
        [2, Math.floor(h / 2)],
        [w - 3, Math.floor(h / 2)],
      ];
      let br = 0, bg = 0, bb = 0;
      corners.forEach(([cx, cy]) => {
        const idx = (cy * w + cx) * 4;
        br += data[idx];
        bg += data[idx + 1];
        bb += data[idx + 2];
      });
      br /= corners.length;
      bg /= corners.length;
      bb /= corners.length;

      // Flood fill from perimeter pixels so inner same-color details stay intact
      const visited = new Uint8Array(w * h);
      const stack = [];
      for (let x = 0; x < w; x++) {
        stack.push(x, (h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        stack.push(y * w, y * w + (w - 1));
      }

      const hard = tolerance;
      const soft = tolerance + feather;

      while (stack.length > 0) {
        const p = stack.pop();
        if (visited[p]) continue;
        visited[p] = 1;
        const i = p * 4;
        const d = dist(data[i], data[i + 1], data[i + 2], br, bg, bb);
        if (d <= hard) {
          data[i + 3] = 0;
          const x = p % w;
          const y = (p - x) / w;
          if (x > 0) stack.push(p - 1);
          if (x < w - 1) stack.push(p + 1);
          if (y > 0) stack.push(p - w);
          if (y < h - 1) stack.push(p + w);
        } else if (d <= soft) {
          const alpha = Math.round(((d - hard) / feather) * 255);
          data[i + 3] = Math.min(data[i + 3], alpha);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

const MATERIALS_BY_CATEGORY = {
  tops: ['Organic Cotton', 'Merino Wool', 'Linen Blend', 'Heavy Jersey'],
  bottoms: ['Wool Twill', 'Selvedge Denim', 'Cotton Chinos', 'Linen'],
  outerwear: ['Wool Cashmere', 'Cotton Twill', 'Waterproof Shell', 'Suede'],
  shoes: ['Full-Grain Leather', 'Suede', 'Canvas & Rubber', 'Calfskin'],
  accessories: ['Italian Leather', 'Brushed Steel', 'Acetate', 'Cashmere'],
  dresses: ['Silk Blend', 'Organic Linen', 'Ribbed Knit', 'Cotton Poplin'],
};

const FITS = ['Relaxed', 'Tailored', 'Oversized', 'Regular', 'Slim'];

export async function autoTagGarment(dataUrl, hintName = '', hintCategory = null) {
  const hex = await extractDominantColorFromDataUrl(dataUrl);
  const colorName = colorNameFromHex(hex);
  const lower = hintName.toLowerCase();

  let category = hintCategory || 'tops';
  if (!hintCategory) {
    if (/(pant|trouser|jean|denim|chino|short|skirt)/.test(lower)) category = 'bottoms';
    else if (/(coat|jacket|blazer|overshirt|trench|parka|hoodie)/.test(lower)) category = 'outerwear';
    else if (/(shoe|sneaker|boot|loafer|heel|mule|sandal)/.test(lower)) category = 'shoes';
    else if (/(watch|belt|glass|cap|hat|bag|tote|scarf|tie)/.test(lower)) category = 'accessories';
    else if (/(dress|gown|jumpsuit)/.test(lower)) category = 'dresses';
  }

  const mats = MATERIALS_BY_CATEGORY[category] || MATERIALS_BY_CATEGORY.tops;
  const material = mats[Math.floor(Math.random() * mats.length)];
  const fit = FITS[Math.floor(Math.random() * FITS.length)];
  const cleanTitle = hintName
    ? hintName.replace(/\.(jpg|jpeg|png|webp)$/i, '').replace(/[_-]+/g, ' ').trim()
    : `${colorName} ${category === 'tops' ? 'Studio Knit' : category === 'bottoms' ? 'Trousers' : category === 'outerwear' ? 'Layer' : category === 'shoes' ? 'Footwear' : 'Piece'}`;

  return {
    name: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
    category,
    colorHex: hex,
    colorName,
    material,
    fit,
    seasons: category === 'outerwear' ? ['Autumn', 'Winter'] : ['All Season'],
    occasion: category === 'shoes' || category === 'outerwear' ? 'Smart Casual' : 'Everyday',
    brand: 'Studio Archive',
    price: category === 'outerwear' ? 140 : category === 'shoes' ? 120 : 65,
  };
}
