// Oda sunucusu. Durum bellekte durur; sunucu degisirse oyuncularin gonderdigi ozetten geri kurulur.
import { karsilastir, sade, temiz } from './kelime.js';
import { HEP, odaOku, odaYaz } from './kayit.js';
export const odalar = new Map();
const RENK = 6, STIL = 3, OMUR = 2 * 3600e3;
const rast = (n, dis) => { let x; do x = Math.floor(Math.random() * n); while (x === dis); return x; };
const yeniOda = () => ({ p: [null, null], g: 1, tema: { s: rast(STIL), c: rast(RENK) }, hist: [], w: [null, null], oy: [null, null], bitti: false, tekrar: [false, false], son: Date.now() });
const yz = (v) => (v > 0 && v < 32 ? v | 0 : 0);
const yakinMi = (o) => !o.bitti && o.w[0] && o.w[1];
const supur = () => { if (HEP) return; const t = Date.now(); for (const [k, o] of odalar) if (t - o.son > OMUR) odalar.delete(k); while (odalar.size > 5000) odalar.delete(odalar.keys().next().value); };

const canli = (x) => !!x && !!x.ws && Date.now() - Math.max(x.gor, x.ws.sonPing?.() || 0) < 40e3;
const onlar = (o) => o.p.map(canli).join();
const yolla = (ws, m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
const goster = (o, s) => ({
  t: 'durum', ben: s, p: o.p.map((x) => x && { ad: x.ad, yuz: x.yuz || 0, on: canli(x) }), g: o.g, tema: o.tema, hist: o.hist,
  gonderdi: o.w.map(Boolean), benim: s < 0 ? null : o.w[s], bitti: o.bitti, tekrar: o.tekrar,
  yakin: yakinMi(o) && s >= 0 ? { cift: o.w, oy: o.oy[s], karsi: o.oy[1 - s] !== null } : null
});
// Ikisi de cevrimiciyken kayit gerekmez; biri yoksa ya da cikarsa oyun kalici depoya yazilir
const veri = (o) => ({ g: o.g, tema: o.tema, hist: o.hist, w: o.w, oy: o.oy, bitti: o.bitti, tekrar: o.tekrar, p: o.p.map((x) => x && { id: x.id, ad: x.ad, yuz: x.yuz || 0 }) });
const sakla = (o) => {
  if (!o.kod || (!HEP && (!o.p[0] || !o.p[1] || (canli(o.p[0]) && canli(o.p[1])) || (!o.hist.length && !o.w[0] && !o.w[1])))) return;
  const v = veri(o), imza = JSON.stringify(v); if (imza === o.imza) return;
  o.imza = imza; odaYaz(o.kod, v);
};
export const kayittan = (v) => { const o = Object.assign(yeniOda(), v); o.p = v.p.map((x) => x && { ...x, ws: null, gor: 0 }); o.imza = JSON.stringify(veri(o)); return o; };
const yay = (o) => { o.son = Date.now(); o.onlar = onlar(o); o.p.forEach((x, i) => x && yolla(x.ws, goster(o, i))); (o.izle || []).forEach((ws) => yolla(ws, goster(o, -1))); sakla(o); };
const kapat = (o, bitti) => { o.hist.push([o.w[0], o.w[1]]); o.w = [null, null]; o.oy = [null, null]; o.bitti = bitti; };
const degerlendir = (o) => {
  if (!o.w[0] || !o.w[1]) return;
  const k = karsilastir(o.w[0], o.w[1]);
  if (k !== 'yakin') kapat(o, k === 'ayni');
};
const ozetAl = (z) => {
  if (!z || !Array.isArray(z.hist) || z.hist.length > 200) return null;
  const hist = z.hist.map((c) => [temiz(c?.[0], 24), temiz(c?.[1], 24)]);
  if (hist.some((c) => !c[0] || !c[1])) return null;
  return { g: Math.max(1, z.g | 0), hist, bitti: !!z.bitti, tema: { s: Math.abs(z.tema?.s | 0) % STIL, c: Math.abs(z.tema?.c | 0) % RENK }, adlar: [temiz(z.adlar?.[0], 14), temiz(z.adlar?.[1], 14)], yuzler: [yz(z.yuzler?.[0]), yz(z.yuzler?.[1])], ben: z.ben === 1 ? 1 : 0, w: temiz(z.w, 24) || null };
};

export function bagla(ws, once) {
  let kod = null, id = null, sayac = 0, pencere = Date.now();
  const oda = () => odalar.get(kod);
  const yer = () => { const o = oda(); return o ? o.p.findIndex((x) => x && x.id === id) : -1; };
  ws.on('error', () => {});
  let yukleniyor = false; const bekleyen = [];
  const isle = (ham, hazir) => {
    if (yukleniyor) { if (bekleyen.length < 20) bekleyen.push(ham); return; }
    if (Date.now() - pencere > 10e3) { pencere = Date.now(); sayac = 0; }
    if (++sayac > 60) return ws.close(1008);
    let m; try { m = JSON.parse(ham.toString()); } catch { return; }
    if (!m || typeof m !== 'object') return;
    { const o = oda(), x = o && o.p[yer()]; if (x) x.gor = Date.now(); if (m.t === 'p') { yolla(ws, { t: 'p' }); if (o && o.onlar !== onlar(o)) yay(o); return; } }

    if (m.t === 'merhaba') {
      if ((kod && !hazir) || !/^[a-z0-9]{6,12}$/.test(m.oda || '') || !/^[a-z0-9]{16,40}$/.test(m.id || '')) return;
      supur(); kod = m.oda; id = m.id; ws.kimlik?.(id);
      // Oda bu sunucuda yoksa once kalici kayda bakilir
      if (!oda() && !hazir && !(m.kur && !m.ozet)) {
        yukleniyor = true; const k0 = kod;
        odaOku(k0).then((v) => { try { if (v && !odalar.has(k0)) odalar.set(k0, kayittan(v)); } catch {} yukleniyor = false; isle(ham, true); bekleyen.splice(0).forEach((x) => isle(x)); });
        return;
      }
      const z = ozetAl(m.ozet), ad = temiz(m.ad, 14), yuz = yz(m.yuz);
      let o = oda();
      if (!o) {
        // Gecerli link hicbir zaman bosa dusmez: oda kaybolduysa davetli yeniden acar, kurucunun yeri ona ayrilir
        odalar.set(kod, (o = yeniOda()));
        if (!z && !m.kur) o.p[0] = { id: null, ad: 'Arkadaşın', ws: null, gor: 0 };
      }
      o.kod = kod;
      if (z && (yer() >= 0 || !o.p[z.ben]?.id)) {
        const ileri = z.g > o.g || (z.g === o.g && z.hist.length > o.hist.length);
        if (ileri || (!o.p[0] && !o.p[1])) { Object.assign(o, { g: z.g, hist: z.hist, bitti: z.bitti, tema: z.tema, oy: [null, null], tekrar: [false, false], w: [null, null] }); }
        z.adlar.forEach((a, i) => { if (a && !o.p[i]) o.p[i] = { id: null, ad: a, yuz: z.yuzler[i], ws: null, gor: 0 }; });
        const k = o.p[z.ben];
        if (yer() < 0 && k && !k.id) { k.id = id; k.ad = z.adlar[z.ben] || k.ad; }
        if (yer() === z.ben && z.w && !o.w[z.ben] && z.g === o.g && z.hist.length === o.hist.length && !o.bitti) { o.w[z.ben] = z.w; degerlendir(o); }
      } else if (!z && m.kur && ad && (!o.p[0] || !o.p[0].id) && yer() < 0) o.p[0] = { id, ad, yuz, ws: null, gor: 0 };
      const s = yer();
      if (s >= 0) { if (ad) { o.p[s].ad = ad; o.p[s].yuz = yuz; } const eski = o.p[s].ws; o.p[s].ws = ws; o.p[s].gor = Date.now(); if (eski && eski !== ws) eski.close(4001); }
      else (o.izle ||= new Set()).add(ws);
      return yay(o);
    }

    const o = oda(); if (!o) return;
    if (m.t === 'katil') {
      const ad = temiz(m.ad, 14); if (!ad || yer() >= 0) return;
      const b = o.p.findIndex((x) => !x); if (b < 0) return yay(o);
      o.izle?.delete(ws); o.p[b] = { id, ad, yuz: yz(m.yuz), ws, gor: Date.now() }; return yay(o);
    }
    // Yer yalniz o tarayicinin gizli kimligiyle acilir; linki acan baska tarayici hep yeni kisidir
    const s = yer(); if (s < 0) return;
    if (m.t === 'kelime') {
      const w = temiz(m.w, 24);
      if (!w || !sade(w) || o.bitti || o.w[s] || m.r !== o.hist.length || !o.p[0] || !o.p[1]) return yay(o);
      if (o.hist.some((c) => c.some((x) => sade(x) === sade(w)))) return yolla(ws, { t: 'hata', m: 'Bu kelime oyunda geçti. Başka bir kelime dene.' });
      o.w[s] = w; degerlendir(o); return yay(o);
    }
    if (m.t === 'oy' && yakinMi(o) && m.r === o.hist.length && o.oy[s] === null) {
      o.oy[s] = !!m.v;
      if (o.oy.includes(false)) kapat(o, false); else if (o.oy[0] && o.oy[1]) kapat(o, true);
      return yay(o);
    }
    if (m.t === 'tekrar' && o.bitti && m.g === o.g) {
      o.tekrar[s] = m.v !== false;
      if (o.tekrar[0] && o.tekrar[1]) Object.assign(o, { g: o.g + 1, tema: { s: rast(STIL), c: rast(RENK, o.tema.c) }, hist: [], w: [null, null], oy: [null, null], bitti: false, tekrar: [false, false] });
      return yay(o);
    }
  };
  // Uyuyup uyanan sunucuda baglanti yeniden tanisma beklemez
  if (once) { kod = once.kod; id = once.id; const o = oda(), s = yer(); if (s >= 0) { o.p[s].ws = ws; o.p[s].gor = Date.now(); o.onlar = onlar(o); } else if (o) (o.izle ||= new Set()).add(ws); }
  ws.on('message', (x) => isle(x));
  ws.on('close', () => { const o = oda(); if (!o) return; o.izle?.delete(ws); const x = o.p.find((q) => q && q.ws === ws); if (x) { x.ws = null; yay(o); } });
}
