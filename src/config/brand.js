export const DEFAULT_BRAND = {
  name: 'FitVibe',
  tagline: 'Your Free AI Wardrobe & Stylist',
  ownerName: 'You',
  city: {
    name: 'Lahore',
    country: 'Pakistan',
    lat: 31.5204,
    lon: 74.3587,
  },
  currency: '$',
};

export const LEVEL_THRESHOLDS = [
  { level: 1, title: 'Closet Rookie', min: 0 },
  { level: 2, title: 'Edit Curator', min: 120 },
  { level: 3, title: 'Tone Seeker', min: 280 },
  { level: 4, title: 'Look Architect', min: 500 },
  { level: 5, title: 'Capsule Director', min: 800 },
  { level: 6, title: 'Style Icon', min: 1200 },
];

export function getLevelInfo(points = 0) {
  let current = LEVEL_THRESHOLDS[0];
  let next = LEVEL_THRESHOLDS[1];
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (points >= LEVEL_THRESHOLDS[i].min) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] || null;
    }
  }
  const progress = next
    ? Math.min(100, Math.round(((points - current.min) / (next.min - current.min)) * 100))
    : 100;
  return { ...current, next, progress, points };
}
