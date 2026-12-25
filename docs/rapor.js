// ---------- Rapor: iki oyuncunun kelimeleri fermuarin iki yani; birlesen karakter surgu gibi kapatir ----------
const dostAd = (x) => (x.adlar[1 - x.ben] || 'Arkadaşın').trim().toLocaleLowerCase('tr');
// Ayni odada ad degisse de ayni arkadas sayilir
function dostlar() {
  const G = new Map(), oda = {};
  denkler().forEach((x, i) => { const a = oda[x.k] || (oda[x.k] = dostAd(x)); if (!G.has(a)) G.set(a, { a, ad: x.adlar[1 - x.ben] || 'Arkadaşın', yuz: x.yuzler?.[1 - x.ben], L: [] }); G.get(a).L.push({ ...x, i }); });
  return [...G.values()];
}
const enAz = (L) => Math.min(...L.map((x) => x.hist.length));
function kacinci() {
  const k = arsiv ? arsiv.k : kod, d = dostlar().find((q) => q.L.some((x) => x.k === k && x.g === st.g)), n = st.hist.length;
  if (!d) return '';
  const L = d.L.slice(d.L.findIndex((x) => x.k === k && x.g === st.g));
  if (L.length < 2) return 'Bu ilk denk gelişimiz';
  const once = enAz(L.slice(1));
  return `Bu ${L.length}. denk gelişimiz, ${n < once ? 'hem de en hızlısı' : `en hızlısı ${once} tur`}`;
}
const resim = (ic, kutu2, w, h) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu2}" width="${w}" height="${h}">${ic}</svg>`); });
const boyali = (s, R) => s.replace(/var\(--(\w+)\)/g, (_, k) => R[k]);
let raporNo = 0, raporSon = '';
function rapor() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = 1080, HH = 1920; c.width = W; c.height = HH; c.setAttribute('role', 'img');
  const ben = st.ben, o = 1 - ben, kim = st.p, T = st.hist, N = T.length, soz = buyuk(T[N - 1][ben]), P = PROFIL[st.tema.s], R = palet(st.tema.c + (N - 1) * ADIM), alt2 = kacinci();
  c.setAttribute('aria-label', `${st.p[o].ad} ve ${st.p[ben].ad} ${N} turda ${soz} kelimesinde denk geldi. ` + T.map((q) => q[o] + ', ' + q[ben]).join('. '));
  const sat = T.slice(0, -1).map((q, j) => ({ w: [q[o], q[ben]], r: palet(st.tema.c + j * ADIM) }));
  if (!sat.length) sat.push({ w: ['ilk', 'seferde'], r: R });
  // Uzun oyunda ilk uc ve son dort tur okunur kalir, arasi tek satira iner
  if (sat.length > 8) { const m = sat.length - 7; sat.splice(3, m, { ara: `${m} tur daha`, r: sat[3 + (m >> 1)].r }); }
  const n = sat.length, bas = 420, J = [860, 980, 1050, 1110][Math.min(n, 4) - 1], ag = sat.map((q) => (q.ara ? 0.62 : 1)), birim = (J - bas) / ag.reduce((a, b) => a + b, 0);
  let y0 = bas; sat.forEach((q, i) => { q.y = y0; q.h = ag[i] * birim; y0 += q.h; });
  const r0 = sat[0].r, sr = sat[n - 1].r, ac2 = (y) => 400 * Math.pow(Math.max(0, 1 - y / J), 1.15), yari = (y) => ac2(y) / 2;
  const cik = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), ara = (t, a, s) => Math.min(1, Math.max(0, (t - a) / s));
  const boy = (t, en, b, kal) => { x.font = `${kal} 100px ${AILE}`; return Math.min(b, (en / x.measureText(t).width) * 100); };
  const yaz = (t, X, Y, en, b, renk, hiza, kal = 900) => { const f = boy(t, en, b, kal); x.font = `${kal} ${f}px ${AILE}`; x.fillStyle = renk; x.textAlign = hiza; x.textBaseline = 'alphabetic'; x.fillText(t, X, Y + f * 0.35); return f; };
  const kose = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fill(); };
  const T1 = 0.55 + n * 0.14, SON = T1 + 1.5;
  const kisiler = [st.p[o].yuz || 0, st.p[ben].yuz || 0];
  let G = [];
  const parca = (t, y, h, r, bitis, i) => { // bir turun iki yani, icerden disleriyle
    const s = (1 - cik(ara(t, 0.05 + i * 0.14, 0.5))) * 620;
    for (const yan of [0, 1]) {
      const e = yan ? 1 : -1; x.save(); x.translate(e * s, 0); x.fillStyle = yan ? r.b : r.a;
      x.beginPath(); x.moveTo(yan ? W : 0, y); for (let q = 0; q <= 8; q++) { const v = y + ((h + (bitis ? 0 : 1)) * q) / 8; x.lineTo(540 + e * yari(v), v); } x.lineTo(yan ? W : 0, y + h + (bitis ? 0 : 1)); x.closePath(); x.fill();
      x.restore();
    }
    return s;
  };
  const disler = (t, y, h, r, s) => { for (const yan of [0, 1]) { const e = yan ? 1 : -1; x.fillStyle = yan ? r.b : r.a; for (let v = 34 + yan * 46; v < J - 30; v += 92) if (v >= y && v < y + h) { const k = 540 + e * (yari(v) + s); kose(yan ? k - 40 : k - 24, v - 20, 64, 40, 13); } } };
  const ciz2 = (t) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = R.k; x.fillRect(0, 0, W, HH);
    const vur = T1 - 0.02, ya = ara(t, vur, 0.55), my = J + 84;
    // ortak renk surgunun degdigi yerden yayilir
    if (ya > 0) { x.save(); x.beginPath(); x.rect(0, J - 2, W, HH - J + 2); x.clip(); x.fillStyle = R.o; x.beginPath(); x.arc(540, my, 60 + cik(ya) * 1100, 0, 7); x.fill(); x.restore(); }
    const S = [parca(t, 0, bas, r0, 0, 0)]; sat.forEach((q, i) => S.push(parca(t, q.y, q.h, q.r, i === n - 1, i + 1)));
    // alt kenar oyunun o gunku ek yeri
    const ks = S[n]; for (const yan of [0, 1]) { x.save(); x.translate((yan ? 1 : -1) * ks, 0); x.beginPath(); x.rect(yan ? 540 : -700, J - 1, 1240, 400); x.clip(); x.translate(0, J); x.scale(W / 390, W / 390); x.fillStyle = yan ? sr.b : sr.a; x.fill(new Path2D(P.a.d)); x.restore(); }
    disler(t, 0, bas, r0, S[0]); sat.forEach((q, i) => disler(t, q.y, q.h, q.r, S[i + 1]));
    [0, 1].forEach((yan) => { const e = yan ? 1 : -1, X = yan ? W - 178 : 178; if (G[yan]) x.drawImage(G[yan], X - 130 + e * S[0], 84, 260, 190); yaz(kim[yan ? ben : o].ad, X + e * S[0], 326, 290, 58, yan ? r0.k : r0.ta, 'center', 700); });
    sat.forEach((q, i) => {
      const m = q.y + q.h / 2, s = S[i + 1], k = Math.max(yari(m) + 62, i === n - 1 && q.h < 150 ? 146 : 0), en = 540 - k - 48;
      if (q.ara) { const [a1, ...b1] = q.ara.split(' '); yaz(a1, 540 - k - s, m, en, 46, q.r.ta, 'right', 700); yaz(b1.join(' '), 540 + k + s, m, en, 46, q.r.k, 'left', 700); return; }
      const w = q.w.map(buyuk), f = Math.min(104, q.h * 0.6);
      yaz(w[0], 540 - k - s, m, en, f, q.r.ta, 'right'); yaz(w[1], 540 + k + s, m, en, f, q.r.k, 'left');
    });
    // surgu: birlesmis karakter
    if (G[2]) {
      const g = ara(t, 0.35, T1 - 0.35), e = g * g * (3 - 2 * g), b = t > vur ? Math.exp(-(t - vur) * 6) * Math.cos((t - vur) * 17) : 0, bw = 250 * (1 + 0.16 * b), bh = 243 * (1 - 0.18 * b), Y = t >= vur ? my : 190 + (my - 190) * e;
      if (t > 0.3) { x.save(); x.globalAlpha = ara(t, 0.3, 0.12); x.translate(540, Y + 121); x.drawImage(t >= vur + 0.06 ? G[2] : G[3] || G[2], -bw / 2, -bh, bw, bh); x.restore(); }
    }
    // ortak kelime ancak fermuar kapaninca gorunur
    const ust = /[ÖÜİĞÂÎÛ]/.test(soz) ? 0.2 : 0, alt = /[ÇŞ]/.test(soz) ? 0.17 : 0, u = J + 226, d = HH - 156, ek = 118 + (alt2 ? 74 : 0), f0 = boy(soz, 930, Math.min(440, (d - u - ek) / (0.72 + ust + alt)), 900), Y = u + (d - u - ek - f0 * (0.72 + ust + alt)) / 2 + f0 * (0.36 + ust), ka = cik(ara(t, T1 + 0.3, 0.5));
    if (ka > 0) { x.save(); x.beginPath(); x.rect(540 - 540 * ka, Y - f0 * 0.64, 1080 * ka, f0 * 1.3); x.clip(); yaz(soz, 540, Y, 930, f0, R.k, 'center'); x.restore(); }
    const yb = cik(ara(t, T1 + 0.65, 0.4)); if (yb > 0) { x.globalAlpha = yb; const Y2 = Y + f0 * (0.36 + alt) + 84; yaz(N === 1 ? 'İlk turda denk geldik' : N + ' turda denk geldik', 540, Y2, 940, 72, R.k, 'center', 700); if (alt2) yaz(alt2, 540, Y2 + 74, 940, 50, R.k, 'center', 600);
      yaz('DENK', 60, HH - 74, 300, 78, R.k, 'left'); yaz('umutfirtina.github.io/denk', W - 60, HH - 70, 600, 42, R.k, 'right', 600); x.globalAlpha = 1; }
  };
  const imza = (arsiv ? arsiv.k : kod) + '-' + st.g + (arsiv ? 'a' : ''), no = ++raporNo, hemen = az.matches || raporSon === imza; raporSon = imza;
  const yuzR = (i, dolgu, R2) => resim(boyali(beden(i, 'avg') + kisi(i)[3], R2) + `<style>.avg{fill:${dolgu};stroke:${R2.k};stroke-width:5;stroke-linejoin:round}</style>`, '68 4 184 134', 522, 380);
  const birlik = (goz) => resim(`<path d="M112 42H208Q240 42 240 74V166Q240 198 208 198H112Q80 198 80 166V74Q80 42 112 42Z" fill="${R.p}" stroke="${R.k}" stroke-width="6"/><g fill="none" stroke="${R.k}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${goz}</g>`, '76 38 168 164', 504, 492);
  Promise.all([yuzR(kisiler[0], r0.b, r0), yuzR(kisiler[1], r0.a, r0), birlik('<path d="M121 118Q133 100 145 118M175 118Q187 100 199 118M143 141Q160 158 177 141"/>'), birlik('<path d="M133 112V124M187 112V124"/>')]).then((r) => {
    G = r; c.son = () => { raporNo++; ciz2(99); }; if (no !== raporNo) return ciz2(99);
    if (hemen) return ciz2(99);
    let t0 = 0; const adim = (s) => { if (no !== raporNo || !c.isConnected) return; if (!t0) t0 = s; const t = (s - t0) / 1000; ciz2(t); if (t < SON) requestAnimationFrame(adim); }; requestAnimationFrame(adim);
  });
  ciz2(0); return c;
}
async function afisPaylas(c) {
  c.son?.(); const b = await new Promise((r) => c.toBlob(r, 'image/png')), f = new File([b], 'denk.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'denk.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// ---------- Arkadas sayfasi ----------
function dostCiz(H, sp, p) {
  const d = dostlar().find((q) => q.a === dost), M = menuYer(H, sp), L = d.L, en = enAz(L), hiz = L.length > 1 && L.filter((x) => x.hist.length === en).length === 1, kut = (a, b) => `<div><b>${a}</b><small>${b}</small></div>`;
  const yarim = yarimlar().find((x) => dostAd(x) === d.a), gun = (t) => new Date(t).toLocaleDateString('tr', { day: 'numeric', month: 'long' }), ort = (L.reduce((a, x) => a + x.hist.length, 0) / L.length).toLocaleString('tr', { maximumFractionDigits: 1 });
  return `<div class="bas"><button class="simge" id="geri" aria-label="Ana menüye dön">${SIMGE.geri}</button><span>${kacis(d.ad)}</span><span style="width:28px"></span></div>
    <div class="ikili">${ork('acilis', 68 + sp, M - 96 - sp, '', d.yuz, yuz)}</div>
    <div class="govde" style="top:${M + dis[p] - 4}px"><div class="sayilar">${kut(L.length, 'denk geliş')}${kut(en, 'tur, en hızlısı')}${kut(ort, 'tur, ortalama')}</div>
    ${yarim ? `<button data-oyun="${yarim.k}">${SIMGE.oynat}Yarım kalan oyuna dön</button>` : `<button id="davetet">${SIMGE.paylas}Yeni oyuna davet et</button>`}
    <div class="liste"><h2>Denk geldiğiniz kelimeler</h2>${L.map((x) => `<button class="satir" data-denk="${x.i}"><span><b class="soz2">${kacis(buyuk(x.hist[x.hist.length - 1][x.ben]))}</b><small>${x.hist.length} turda${x.t ? ', ' + gun(x.t) : ''}</small></span>${hiz && x.hist.length === en ? '<i class="sira">En hızlısı</i>' : ''}</button>`).join('')}</div></div>`;
}
