'use strict';
// Ikililer: ust koyu/alt acik ile ust acik/alt koyu sirayla gelir; turlar ilerledikce biri acilirken oteki koyulasir
const RENK = [
  { k: '#31221D', a: '#D77F5C', b: '#EED4A5', o: '#E7AD7E', p: '#FBF3E4' },
  { k: '#162E2C', a: '#EDCF92', b: '#67A5A3', o: '#C4C188', p: '#FBF3E4' },
  { k: '#1F2D22', a: '#7EA67A', b: '#F1C6CE', o: '#D7B88F', p: '#FBF3E4' },
  { k: '#342120', a: '#AFDCD1', b: '#D5817B', o: '#E5AE92', p: '#FBF3E4' },
  { k: '#192A3C', a: '#729CBF', b: '#EFD1A4', o: '#ADC6A8', p: '#FBF3E4' },
  { k: '#2D2230', a: '#D9C3E0', b: '#BBA45D', o: '#D9B495', p: '#FBF3E4' }
];
const ADIM = 0.34;
const rgb = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
const lab = (h) => { const [r, g, b] = rgb(h), q = Math.cbrt;
  const l = q(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = q(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = q(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const hex = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => { c = Math.max(0, Math.min(1, c)); c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return Math.round(c * 255).toString(16).padStart(2, '0'); }).join(''); };
const isik = (h) => { const [r, g, b] = rgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const kont = (x, y) => { const a = isik(x), b = isik(y); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
const karis = (x, y, t, ton) => { const A = lab(x), B = lab(y);
  if (!ton) return hex(A.map((v, i) => v + (B[i] - v) * t));
  const h1 = Math.atan2(A[2], A[1]), h2 = Math.atan2(B[2], B[1]), c1 = Math.hypot(A[1], A[2]), c2 = Math.hypot(B[1], B[2]);
  let d = ((h2 - h1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; if (Math.abs(d) > 2 && d * ton < 0) d += ton * 2 * Math.PI; const h = h1 + d * t, c = c1 + (c2 - c1) * t;
  return hex([A[0] + (B[0] - A[0]) * t, c * Math.cos(h), c * Math.sin(h)]); };
const yon = (x, y) => { const A = lab(x), B = lab(y); return Math.sin(Math.atan2(B[2], B[1]) - Math.atan2(A[2], A[1])) < 0 ? -1 : 1; };
const palet = (x) => { const n = RENK.length, q = ((x % n) + n) % n, i = Math.floor(q), t = q - i, A = RENK[i], B = RENK[(i + 1) % n], y = yon(A.a, B.a);
  const c = { k: karis(A.k, B.k, t), p: karis(A.p, B.p, t), a: karis(A.a, B.a, t, y), b: karis(A.b, B.b, t, y), o: karis(A.o, B.o, t, y) };
  c.ta = kont(c.k, c.a) >= kont(c.p, c.a) ? c.k : c.p; return c; };
