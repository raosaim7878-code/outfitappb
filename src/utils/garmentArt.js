// High-craft minimalist editorial flat-lay SVG artwork generator for starter accessories & extra garments
// Encoded as crisp SVG data URIs so every item works 100% offline with zero broken links.

function shade(hex, percent) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + percent));
  const b = Math.min(255, Math.max(0, (num & 255) + percent));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export function createGarmentArt(kind, color = '#1D1C1A', accent = '#C4A484') {
  const dark = shade(color, -28);
  const light = shade(color, 28);
  const bg = '#FAF8F4';

  const shapes = {
    oxford: `
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
      <path d="M110 82 L150 68 L190 82 L248 118 L228 182 L196 164 L196 318 L104 318 L104 164 L72 182 L52 118 Z" fill="url(#g)" stroke="${dark}" stroke-width="2" stroke-opacity=".28"/>
      <path d="M126 74 L150 112 L174 74 L150 64 Z" fill="#FAF8F4" opacity=".6"/>
      <path d="M126 74 L150 112 L138 116 L116 86 Z" fill="${color}" stroke="${dark}" stroke-opacity=".25"/>
      <path d="M174 74 L150 112 L162 116 L184 86 Z" fill="${color}" stroke="${dark}" stroke-opacity=".25"/>
      <line x1="150" y1="112" x2="150" y2="316" stroke="${dark}" stroke-opacity=".22" stroke-width="2"/>
      ${[138,166,194,222,250,278].map(y => `<circle cx="150" cy="${y}" r="2.8" fill="${accent}" opacity=".85"/>`).join('')}
      <rect x="164" y="148" width="24" height="26" rx="3" fill="none" stroke="${dark}" stroke-opacity=".25" stroke-width="1.5"/>
    `,
    blazer: `
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
      <path d="M112 72 L150 86 L188 72 L242 106 L254 272 L222 276 L202 162 L198 326 L102 326 L98 162 L78 276 L46 272 L58 106 Z" fill="url(#g)" stroke="${dark}" stroke-opacity=".3" stroke-width="2"/>
      <path d="M114 72 L150 194 L120 154 L106 108 Z" fill="${dark}" opacity=".35"/>
      <path d="M186 72 L150 194 L180 154 L194 108 Z" fill="${dark}" opacity=".35"/>
      <path d="M132 78 L150 176 L168 78" fill="#FAF8F4" opacity=".18"/>
      <circle cx="144" cy="212" r="4" fill="${accent}"/><circle cx="144" cy="244" r="4" fill="${accent}"/>
      <rect x="112" y="252" width="26" height="6" rx="2" fill="${dark}" opacity=".4"/>
      <rect x="162" y="252" width="26" height="6" rx="2" fill="${dark}" opacity=".4"/>
    `,
    trousers: `
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
      <path d="M98 64 L202 64 L214 330 L166 330 L150 164 L134 330 L86 330 Z" fill="url(#g)" stroke="${dark}" stroke-opacity=".28" stroke-width="2"/>
      <rect x="98" y="64" width="104" height="20" rx="2" fill="${dark}" opacity=".2"/>
      <line x1="126" y1="84" x2="112" y2="320" stroke="${dark}" stroke-opacity=".2" stroke-width="1.5"/>
      <line x1="174" y1="84" x2="188" y2="320" stroke="${dark}" stroke-opacity=".2" stroke-width="1.5"/>
      <circle cx="150" cy="74" r="3" fill="${accent}"/>
    `,
    loafer: `
      <g transform="translate(0,18)">
        <path d="M52 216 C54 182 96 170 132 162 L182 142 C210 138 232 152 246 178 L250 222 C220 232 90 234 52 222 Z" fill="${color}" stroke="${dark}" stroke-opacity=".35" stroke-width="2"/>
        <path d="M52 220 L250 220 L250 236 C210 244 90 246 52 234 Z" fill="${dark}"/>
        <path d="M126 164 L184 148 L194 166 L138 182 Z" fill="${light}" opacity=".35"/>
        <rect x="138" y="160" width="38" height="10" rx="4" transform="rotate(-14 157 165)" fill="${accent}" opacity=".85"/>
        <path d="M68 186 C100 184 128 192 144 204" stroke="#FAF8F4" stroke-opacity=".28" stroke-width="2" fill="none"/>
      </g>
    `,
    sneaker: `
      <g transform="translate(0,22)">
        <path d="M46 210 C50 170 92 156 124 142 L166 116 C188 128 214 144 236 164 C248 176 254 196 252 214 Z" fill="${color}" stroke="${dark}" stroke-opacity=".25" stroke-width="2"/>
        <path d="M44 210 L254 210 L254 232 C254 236 248 238 242 238 L56 238 C48 238 44 234 44 228 Z" fill="#F2EFE9" stroke="#CFC9BC" stroke-width="1.5"/>
        <path d="M122 148 L162 128" stroke="#D6CFC1" stroke-width="4" stroke-linecap="round"/>
        <path d="M132 156 L172 136" stroke="#D6CFC1" stroke-width="4" stroke-linecap="round"/>
        <path d="M142 164 L182 144" stroke="#D6CFC1" stroke-width="4" stroke-linecap="round"/>
        <path d="M106 186 C140 198 188 192 222 170" stroke="${accent}" stroke-width="8" stroke-linecap="round" fill="none" opacity=".9"/>
      </g>
    `,
    boot: `
      <g transform="translate(0,8)">
        <path d="M118 92 L182 92 L188 182 L248 210 C258 216 260 232 256 248 L66 248 L68 186 C96 174 114 144 118 92 Z" fill="${color}" stroke="${dark}" stroke-opacity=".35" stroke-width="2"/>
        <path d="M64 246 L258 246 L258 266 L64 266 Z" fill="${dark}"/>
        <rect x="136" y="106" width="28" height="62" rx="14" fill="${dark}" opacity=".45"/>
        <circle cx="150" cy="78" r="10" fill="none" stroke="${color}" stroke-width="5"/>
      </g>
    `,
    watch: `
      <g transform="translate(0,0)">
        <rect x="128" y="64" width="44" height="272" rx="12" fill="${color}" stroke="${dark}" stroke-opacity=".35" stroke-width="2"/>
        <rect x="136" y="76" width="28" height="10" rx="3" fill="${accent}"/>
        <circle cx="150" cy="200" r="56" fill="${accent}" stroke="${shade(accent, -35)}" stroke-width="3"/>
        <circle cx="150" cy="200" r="46" fill="#FAF8F4"/>
        ${[0,30,60,90,120,150,180,210,240,270,300,330].map(a => `<line x1="150" y1="160" x2="150" y2="${a % 90 === 0 ? 168 : 164}" stroke="#1D1C1A" stroke-width="${a % 90 === 0 ? 2.5 : 1.5}" transform="rotate(${a} 150 200)"/>`).join('')}
        <line x1="150" y1="200" x2="150" y2="170" stroke="#1D1C1A" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="150" y1="200" x2="174" y2="210" stroke="#B85C38" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="150" cy="200" r="4" fill="#1D1C1A"/>
      </g>
    `,
    belt: `
      <g transform="translate(0,18)">
        <rect x="38" y="162" width="224" height="38" rx="8" fill="${color}" stroke="${dark}" stroke-opacity=".3" stroke-width="2"/>
        <line x1="48" y1="170" x2="252" y2="170" stroke="#FAF8F4" stroke-opacity=".2" stroke-dasharray="4 4"/>
        <line x1="48" y1="192" x2="252" y2="192" stroke="#FAF8F4" stroke-opacity=".2" stroke-dasharray="4 4"/>
        <rect x="66" y="150" width="46" height="62" rx="8" fill="none" stroke="${accent}" stroke-width="9"/>
        <line x1="68" y1="181" x2="96" y2="181" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        ${[196,214,232,250].map(x => `<circle cx="${x}" cy="181" r="3" fill="#FAF8F4" opacity=".65"/>`).join('')}
      </g>
    `,
    eyewear: `
      <g transform="translate(0,20)">
        <path d="M40 162 Q44 148 64 148 L124 148 Q138 148 140 164 L138 186 Q134 212 96 212 Q52 212 46 184 Z" fill="${color}" stroke="${dark}" stroke-width="4"/>
        <path d="M260 162 Q256 148 236 148 L176 148 Q162 148 160 164 L162 186 Q166 212 204 212 Q248 212 254 184 Z" fill="${color}" stroke="${dark}" stroke-width="4"/>
        <path d="M136 160 Q150 150 164 160" fill="none" stroke="${color}" stroke-width="7"/>
        <path d="M58 160 L82 194" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>
        <path d="M174 160 L198 194" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>
        <circle cx="52" cy="156" r="2.5" fill="${accent}"/><circle cx="248" cy="156" r="2.5" fill="${accent}"/>
      </g>
    `,
    cap: `
      <g transform="translate(0,18)">
        <path d="M68 202 C68 134 106 106 150 106 C194 106 232 134 232 202 Z" fill="${color}" stroke="${dark}" stroke-opacity=".28" stroke-width="2"/>
        <path d="M60 198 C100 184 206 188 258 216 C230 232 136 226 60 208 Z" fill="${dark}"/>
        <path d="M150 106 C132 140 124 168 122 196" stroke="#FAF8F4" stroke-opacity=".18" stroke-width="2" fill="none"/>
        <path d="M150 106 C168 140 176 168 178 196" stroke="#FAF8F4" stroke-opacity=".18" stroke-width="2" fill="none"/>
        <circle cx="150" cy="106" r="6" fill="${accent}"/>
      </g>
    `,
    tote: `
      <g transform="translate(0,10)">
        <path d="M116 142 C116 74 184 74 184 142" fill="none" stroke="${dark}" stroke-width="11" stroke-linecap="round"/>
        <path d="M74 136 L226 136 L216 312 L84 312 Z" fill="${color}" stroke="${dark}" stroke-opacity=".26" stroke-width="2"/>
        <path d="M108 142 L108 310 M192 142 L192 310" stroke="#FAF8F4" stroke-opacity=".18" stroke-width="2"/>
        <rect x="122" y="184" width="56" height="4" rx="2" fill="${accent}" opacity=".7"/>
      </g>
    `,
    scarf: `
      <g transform="translate(0,12)">
        <path d="M98 110 C110 86 190 86 202 110 L218 296 L168 296 L152 172 L132 296 L84 296 Z" fill="${color}" stroke="${dark}" stroke-opacity=".22" stroke-width="2"/>
        <path d="M100 132 L202 132 M96 170 L206 170 M88 260 L138 260 M164 260 L214 260" stroke="${accent}" stroke-width="6" opacity=".55"/>
        ${[88,98,108,118,128,172,182,192,202,212].map(x => `<line x1="${x}" y1="296" x2="${x}" y2="316" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>`).join('')}
      </g>
    `,
    shirt: `
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
      <path d="M106 86 L150 74 L194 86 L246 122 L222 184 L194 166 L194 316 L106 316 L106 166 L78 184 L54 122 Z" fill="url(#g)" stroke="${dark}" stroke-opacity=".26" stroke-width="2"/>
      <path d="M124 79 L150 118 L176 79" fill="none" stroke="${dark}" stroke-opacity=".35" stroke-width="2.5"/>
      <line x1="150" y1="118" x2="150" y2="314" stroke="${dark}" stroke-opacity=".22" stroke-width="2"/>
      ${[144,174,204,234,264].map(y => `<circle cx="150" cy="${y}" r="2.8" fill="${accent}"/>`).join('')}
    `,
  };

  const body = shapes[kind] || shapes.oxford;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
    <rect width="300" height="400" fill="${bg}"/>
    <ellipse cx="150" cy="356" rx="88" ry="12" fill="#141413" opacity="0.06"/>
    ${body}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
