'use strict';
// ---------- Ortak ek yeri: uc profil, ayni yapi ----------
const PROFIL = [
  { ad: 'kenet', sure: '.4s', bosluk: 0, a: { y: -22, h: 44, d: 'M0 -1H390V0H330V44H250V0H170V44H90V0H0Z' }, b: { y: 22, h: 44, d: 'M0 45V0H90V44H170V0H250V44H330V0H390V45Z' }, iz: 'M0 13H90V57H170V13H250V57H330V13H390' },
  { ad: 'gelgit', sure: '.8s', bosluk: 0, a: { y: -28, h: 56, d: 'M0 -1V0C52 0 78 56 130 56C162 56 178 0 210 0C242 0 258 56 290 56C334 56 350 0 390 0V-1Z' }, b: { y: 28, h: 56, d: 'M0 57V0C52 0 78 56 130 56C162 56 178 0 210 0C242 0 258 56 290 56C334 56 350 0 390 0V57Z' }, iz: 'M0 13C52 13 78 57 130 57C162 57 178 13 210 13C242 13 258 57 290 57C334 57 350 13 390 13' },
  { ad: 'ustuste', sure: '.6s', bosluk: 20, a: { y: -20, h: 68, d: 'M0 -1H390V0H330V68H250V0H170V68H90V0H0Z' }, b: { y: 20, h: 68, d: 'M0 69V68H90V0H170V68H250V0H330V68H390V69Z' }, iz: 'M0 13H390M90 13V57H170V13M250 13V57H330V13' }
];
const $ = (q) => document.querySelector(q);
const kacis = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const buyuk = (t) => t.toLocaleUpperCase('tr');
const az = matchMedia('(prefers-reduced-motion: reduce)');
const uret = (n) => { const h = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(n)); return [...r].map((x) => h[x % h.length]).join(''); };

// Sayfa GitHub'da, oyun sunucusu Cloudflare'de
const YOL = location.pathname.replace(/[^/]*$/, ''), KOK = location.origin + YOL;
const SUNUCU = /^localhost$/.test(location.hostname) ? 'http://localhost:8787' : 'https://denk.umutfirtina.workers.dev', uc = (k = kod) => SUNUCU + '/api/ws?o=' + k;

// ---------- Durum ----------
let kod = (new URLSearchParams(location.search).get('o') || '').toLowerCase();
if (!/^[a-z0-9]{6,12}$/.test(kod)) kod = '';
let id = '', st = null, kur = false, gorulen = 0, yol = false, taslak = '', hata = '', ad = kutu.oku('ad') || '', oyunNo = 0, sonAnahtar = '';
const kimlik = () => { id = kutu.oku('id-' + kod); if (!id) { id = uret(24); kutu.yaz('id-' + kod, id); } };
const ozetOku = () => { try { return JSON.parse(kutu.oku('oz-' + kod)); } catch { return null; } };

// ---------- Baglanti ----------
// WebSocket acilmazsa ayni konusma duz isteklerle surer
let duz = !window.WebSocket, acildi = false;
class Duz {
  constructor() { this.readyState = 0; this.u = uc(); this.s = uret(24); this.k = []; this.bos = true; setTimeout(() => { if (this.readyState) return; this.readyState = 1; this.onopen?.(); }, 0); }
  send(t) { this.k.push(JSON.parse(t)); this.tur(); }
  async tur() {
    if (!this.bos || this.readyState !== 1) return; this.bos = false; clearTimeout(this.z);
    const m = this.k.splice(0); let c = null;
    try { const r = await fetch(this.u, { method: 'POST', body: JSON.stringify({ s: this.s, m }) }); if (r.ok) c = await r.json(); } catch {}
    this.bos = true; if (this.readyState !== 1) return;
    if (!c) return this.bitir(1006);
    c.m.forEach((x) => this.onmessage?.({ data: JSON.stringify(x) })); if (this.readyState !== 1) return; if (c.k) return this.bitir(c.k);
    sonMesaj = Date.now(); if (this.k.length) this.tur(); else this.z = setTimeout(() => this.tur(), document.hidden ? 5000 : 1200);
  }
  bitir(code) { if (this.readyState === 3) return; this.readyState = 3; clearTimeout(this.z); this.onclose?.({ code }); }
  close() { if (this.readyState === 1) fetch(this.u, { method: 'POST', keepalive: true, body: JSON.stringify({ s: this.s, m: [], kapat: 1 }) }).catch(() => {}); this.bitir(1000); }
}
let ws = null, bekleme = 700, zaman = 0, sonMesaj = 0, karsiYok = 0, denendi = 0;
const yolla = (m) => { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; };
function baglan() {
  clearTimeout(zaman);
  if (!kod) return;
  let w; try { w = duz ? new Duz() : new WebSocket(uc().replace(/^http/, 'ws')); } catch { duz = true; w = new Duz(); }
  if (!duz) setTimeout(() => { if (ws === w && w.readyState === 0 && !acildi) { duz = true; baglan(); } }, 4500);
  const eski = ws; ws = w; if (eski) { eski.onclose = null; try { eski.close(); } catch {} }
  w.onopen = () => { bekleme = 700; sonMesaj = Date.now(); if (!duz) acildi = true; yolla({ t: 'merhaba', oda: kod, id, ad, yuz, kur, ozet: ozetOku() }); };
  w.onmessage = (e) => {
    sonMesaj = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.t === 'durum') { serit(''); al(m); }
    else if (m.t === 'hata') { hata = m.m; const h = $('.hata'); if (h) h.textContent = hata; const b = $('#gonder'); if (b) b.disabled = false; $('#w')?.focus(); }
  };
  w.onclose = (e) => {
    if (ws !== w) return;
    if (!acildi) { duz = !duz || !window.WebSocket; }
    if (e.code === 4001) return serit('Oyun başka bir sekmede açık.');
    if (Date.now() - sonMesaj > 1500) serit('Bağlantı kuruluyor');
    zaman = setTimeout(baglan, bekleme + Math.random() * 400); bekleme = Math.min(bekleme * 1.8, 12000);
  };
}
setInterval(() => {
  if (!ws || ws.readyState !== 1) return;
  if (Date.now() - sonMesaj > 45000) return baglan();
  if (!duz && Date.now() - sonP > 14000) { sonP = Date.now(); yolla(++pSay % 4 || document.hidden ? { t: 'p' } : { t: 'p', n: 1 }); }
}, 3000);
let sonP = 0, pSay = 0;
document.addEventListener('visibilitychange', () => {
  if (!kod) ciz();
  if (document.hidden || !kod) return;
  if (!ws || ws.readyState > 1) return baglan();
  const t = Date.now(); yolla({ t: 'p' }); setTimeout(() => { if (sonMesaj < t) baglan(); }, 2500);
});
addEventListener('pageshow', (e) => { if (e.persisted && kod) baglan(); });
addEventListener('online', () => kod && baglan());

function al(m) {
  const once = st;
  st = m; const ben = m.ben;
  if (ben >= 0) {
    if (m.g !== oyunNo) { if (oyunNo) { gorulen = 0; taslak = ''; } oyunNo = m.g; yol = false; hata = ''; if (!once) gorulen = m.gonderdi[ben] || !m.hist.length ? m.hist.length : m.hist.length - 1; }
    const o = m.p[1 - ben];
    if (o && !o.on) karsiYok ||= Date.now(); else { karsiYok = 0; denendi = 0; }
    kutu.yaz('oz-' + kod, JSON.stringify({ g: m.g, hist: m.hist, bitti: m.bitti, tema: m.tema, adlar: m.p.map((x) => (x ? x.ad : '')), yuzler: m.p.map((x) => x?.yuz || 0), ben, w: m.benim, o: !!m.gonderdi[1 - ben], t: Date.now() }));
    if (m.bitti) denkYaz(kod, ozetOku());
    if (once && once.hist && m.g === once.g && m.hist.length > once.hist.length && !az.matches) { if (m.bitti) denkT = Date.now(); else { arada = Date.now() + 1250; setTimeout(ciz, 1270); } }
    if (m.bitti && once && !once.bitti && navigator.vibrate) navigator.vibrate([30, 60, 90]);
    else if (once && once.hist && m.hist.length > once.hist.length && navigator.vibrate) navigator.vibrate(25);
  }
  ciz();
}
// Tur acilirken once parcalar denenir; eslesmede sozcuk karakterlerden sonra gelir
let arada = 0, denkT = 0;
let seritT = 0;
function serit(t) { clearTimeout(seritT); const e = $('#serit'); if (!t) return e.classList.remove('g'); seritT = setTimeout(() => { e.textContent = t; e.classList.add('g'); }, 900); }

// ---------- Renk: her turda sonraki takima dogru kayar ----------
let z = Math.floor(Math.random() * RENK.length), kare = 0, renk = null;
function boya(x) { z = x; renk = palet(x); const s = $('#oyun').style; for (const k in renk) s.setProperty('--' + k, renk[k]); const arka = $('#oyun').classList; document.body.style.background = document.documentElement.style.background = arka.contains('son') ? renk.k : arka.contains('tek') ? renk.o : renk.b; document.querySelector('meta[name=theme-color]').content = renk[document.querySelector('.tek') ? 'o' : 'a']; }
function kay(h) {
  cancelAnimationFrame(kare); const b = z, f = h - b; if (Math.abs(f) < 0.001) return boya(h);
  if (az.matches || Math.abs(f) > 1.2) return boya(h);
  const t0 = performance.now(), adim = (n) => { const t = Math.min(1, (n - t0) / 1400); boya(b + f * t * t * (3 - 2 * t)); if (t < 1) kare = requestAnimationFrame(adim); }; kare = requestAnimationFrame(adim);
}

// ---------- Sahne ----------
let profil = null;
// Yukseklik: klavye yalniz ad ekranlarinda alani daraltir. Kelime ekrani ustten dizilir, klavye acilinca kipirdamaz.
const dokun = matchMedia('(pointer: coarse)').matches;
let Hs = 0, tamH = 0, tamG = 0, birak = 0, Ys = 0;
const yaziyor = () => /^(w|ad|ad2)$/.test(document.activeElement?.id || '');
const yuk = () => Hs;
function olcu(e) {
  const v = window.visualViewport, g = v ? v.height : innerHeight, klavye = yaziyor() || Date.now() - birak < 900;
  if (tamG !== innerWidth) { tamG = innerWidth; tamH = 0; Ys = +kutu.oku('klv' + tamG) || 0; }
  if (!klavye) tamH = innerHeight; else tamH = Math.max(tamH, innerHeight);
  const tam = dokun ? tamH : innerHeight;
  if (dokun && document.activeElement?.id === 'w' && g < tam - 120 && Math.abs(g - Ys) > 3) { Ys = Math.round(g); kutu.yaz('klv' + tamG, String(Ys)); }
  Hs = Math.round(e === 'ana' || e === 'davet' ? g : tam);
  const s = $('#oyun').style, Y = Math.min(Hs, dokun ? Ys || Math.min(430, Hs * 0.56) : 560);
  s.setProperty('--H', Hs + 'px'); s.setProperty('--Y', Math.round(Y) + 'px'); s.top = (v ? Math.round(v.offsetTop) : 0) + 'px';
  $('#oyun').classList.toggle('dar', Y < 385);
  return Y;
}
document.addEventListener('focusout', () => { birak = Date.now(); setTimeout(boyut, 950); });
const ustPay = () => parseFloat(getComputedStyle($('#ekran')).paddingTop) - 20;
function sahne(p, M, g, tek) {
  const P = PROFIL[p], u = $('#ust'), a = $('#alt');
  if (profil !== p) {
    profil = p;
    u.firstElementChild.style.cssText = `bottom:${-P.a.y}px`; a.firstElementChild.style.cssText = `top:${P.b.y}px`;
    const us = u.lastElementChild, as = a.lastElementChild;
    us.setAttribute('viewBox', `0 0 390 ${P.a.h}`); us.style.cssText = `top:${P.a.y}px;height:${P.a.h}px`; us.firstElementChild.setAttribute('d', P.a.d);
    as.setAttribute('viewBox', `0 0 390 ${P.b.h}`); as.style.cssText = `top:${P.b.y - P.b.h}px;height:${P.b.h}px`; as.firstElementChild.setAttribute('d', P.b.d);
  }
  const G = g === null ? -P.bosluk - (tek ? 1 : 0) : g;
  $('#oyun').classList.toggle('tek', !!tek);
  u.style.transform = `translateY(${M - G}px)`; a.style.transform = `translateY(${M + G}px)`;
  const bin = p === 2 && g !== null, h = Math.max(0, 96 - 2 * G);
  document.querySelectorAll('.bin').forEach((e) => { e.style.opacity = bin && h > 0 ? 1 : 0; e.style.transform = `translateY(${M - h / 2}px)`; e.style.height = h + 'px'; });
}
const olc = document.createElement('canvas').getContext('2d');
const AILE = "'Barlow Condensed','Arial Narrow',sans-serif";
const punto = (t, en, boy) => { olc.font = `900 100px ${AILE}`; return Math.floor(Math.min(boy, (en / Math.max(1, olc.measureText(buyuk(t)).width)) * 100)); };

// ---------- Ekranlar ----------
let menuHazir = !!kutu.oku('ad');
function hangi() {
  if (arsiv) return 'yol';
  if (!kod) return !menuHazir ? 'ana' : profilde ? 'profil' : dost ? 'dost' : 'menu';
  if (!st) return 'yukle';
  if (st.ben < 0) return st.p[0] && st.p[1] ? 'dolu' : 'davet';
  if (!st.p[1]) return 'linki';
  if (st.bitti) return yol ? 'yol' : 'esles';
  if (st.yakin) return 'yakin';
  if (st.gonderdi[st.ben]) return 'bekle';
  return st.hist.length > gorulen ? (Date.now() < arada && yuk() >= 400 ? 'olmadi' : 'ac') : 'yaz';
}
const EV = `<button class="simge" id="ev" type="button" aria-label="Ana menü">${SIMGE.ev}</button>`;
const ustB = (sol) => `<div class="bas ustb"><span>${sol || '<b class="marka">DENK</b>'}</span>${EV}</div>`;
const adAlani = () => `<label>Adın<input id="ad" maxlength="14" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" value="\0"></label>`;
function ciz(zorla) {
  const e = hangi(), ben = st?.ben ?? -1, o = 1 - ben, n = st?.hist?.length || 0;
  const O = st?.p?.[o]?.ad || '', B = st?.p?.[ben]?.ad || '';
  const yok = karsiYok && Date.now() - karsiYok > 3500;
  if (karsiYok && !yok) setTimeout(ciz, 3600 - (Date.now() - karsiYok));
  const Y = olcu(e), H = yuk(), M0 = Y < 385 ? 82 : 92;
  const anahtar = JSON.stringify([e, n, st?.g, e === 'yaz' ? st.gonderdi[o] : 0, st?.p?.map?.((x) => x?.ad), yok && 1, e === 'yakin' ? st.yakin : 0, e === 'esles' || e === 'yol' ? st.tekrar : 0, innerWidth, e === 'yaz' || e === 'ana' || e === 'davet' ? 0 : yuk()]);
  const sp = ustPay(), tema = st?.tema, p = tema ? tema.s : Math.floor(z) % 3;
  const son = n ? st.hist[n - 1] : null, tur = e === 'yaz' || e === 'bekle' || e === 'yakin' ? n : Math.max(0, n - 1);
  const orta = Math.round(H * 0.465), g = Math.max(12, 58 - tur * 22);
  $('#oyun').classList.toggle('kisa', H < 520);
  // sahne her cizimde, icerik yalniz degisince
  if (tema) kay(tema.c + tur * ADIM);
  $('#oyun').style.setProperty('--sure', e === 'yaz' || e === 'olmadi' ? '.32s' : PROFIL[p].sure);
  if (e === 'yaz') sahne(p, M0 + sp, null); else if (e === 'olmadi') sahne(p, -90, null); else if (e === 'bekle' || e === 'ac' || e === 'yakin') sahne(p, orta, g);
  else if (e === 'esles') sahne(p, orta, null, 1); else if (e === 'yol') sahne(p, orta, null); else sahne(p, Math.round(H * (e === 'ana' || e === 'davet' ? 0.37 : 0.42)), null);
  if (e === 'menu' || e === 'profil' || e === 'dost') sahne(p, menuYer(H, sp), null);
  $('#oyun').classList.toggle('son', e === 'yol');
  boya(z);
  if (e === 'yaz' || e === 'ac') durumYaz(O, yok);
  menuIzle(e === 'menu' && !document.hidden);
  if (anahtar === sonAnahtar && !zorla) return;
  const ayni = JSON.parse(sonAnahtar || '[]')[0] === e; sonAnahtar = anahtar;
  const E = $('#ekran');
  if (e === 'yaz' && ayni && $('#w')) { yazSig?.(); return; }
  const en = Math.min(innerWidth, 480) - 48;
  const kelime = (t, sinif, y, bosluk) => { const boy = Math.min(180, bosluk * 0.8); return `<div class="kel ${sinif} ac" style="top:${y}px;font-size:${punto(t, en, boy)}px">${kacis(buyuk(t))}</div>`; };
  const ustO = (56 + sp + orta - g - 22) / 2 + 8, dip = 150, altO = (orta + g + 34 + H - dip) / 2, ub = orta - g - 80 - sp, ab = H - dip - orta - g - 34;
  const bas = (sol, sag) => `<div class="bas"><span>${kacis(sol)}</span><span class="sag">${sag}${EV}</span></div>`;
  const T = (tur + 1) + '. tur';
  const lk = Math.min(170, H * 0.58 - 62 - 210), by = orta - g - 86 - sp, bk = Math.min(130, by - 40), bu = 52 + sp + (by - bk - 36) / 2, canliDenk = Date.now() - denkT < 1800;
  const yO = st?.p?.[o]?.yuz, yB = st?.p?.[ben]?.yuz;
  let h = '';
  if (e === 'menu') h = menuCiz(H, sp, p);
  if (e === 'profil') h = profilCiz(H, sp, p); if (e === 'dost') h = dostCiz(H, sp, p);
  if (e === 'ana') h = `<h1 class="gizli">Denk</h1><p class="slogan">Denk gelene kadar.</p>${ork('acilis', 62 + sp, H * 0.37 - 134 - sp, '', 0, yuz)}${logo(p)}<p class="acik">İkiniz de birer kelime yazın, sonra bu iki kelimeyi bağlayan yeni bir kelime arayın. Aynı kelimeye denk gelince oyun biter.</p><form class="dip">${adAlani()}<button>Başla</button></form>`;
  if (e === 'davet') h = `${ustB(avatar(st.p[0]?.yuz))}<h1>${kacis(st.p[0]?.ad || 'Arkadaşın')} seninle denk gelmek istiyor</h1><p class="acik">İkiniz de birer kelime yazın, sonra bu iki kelimeyi bağlayan yeni bir kelime arayın. Aynı kelimeye denk gelince oyun biter.</p><form class="dip">${adAlani()}<button>Oyuna katıl</button></form>`;
  if (e === 'linki') h = `${ustB('')}<h1>Linki arkadaşına gönder</h1>${ork('davet', H * 0.42 + 62, lk, '', yuz)}<p style="position:absolute;left:26px;right:26px;top:${H * 0.42 + (lk < 64 ? 84 : 78 + lk)}px;text-align:${lk < 64 ? 'left' : 'center'}">O katılınca oyun kendiliğinden başlar.</p><div class="dip"><button id="paylas">${SIMGE.paylas}Linki paylaş</button><button class="cer" id="kopya">${SIMGE.kopya}<span>Linki kopyala</span></button></div>`;
  if (e === 'yukle') { h = ustB('') + '<h1>Bağlanıyor</h1><div id="uzun" hidden><p class="acik">Bu biraz uzun sürdü. İnternetini kontrol edip tekrar dene.</p><div class="dip"><button id="dene">Tekrar dene</button></div></div>'; setTimeout(() => { const u = $('#uzun'); if (u) u.hidden = false; }, 9000); }
  if (e === 'dolu') h = `${ustB('')}<h1>Bu oyunda iki kişi var</h1><p style="position:absolute;left:26px;right:26px;top:${H * 0.42 + 84}px">Oyunculardan biri sensen oyuna başladığın tarayıcıdan gir. Değilsen kendi oyununu kurabilirsin.</p><div class="dip"><button id="yeni">Ana menü</button></div>`;
  if (e === 'yaz') h = `${bas('', T).replace('<span></span>', '<span id="durum"></span>')}<form id="yazf" style="--t:${M0 + sp + (M0 < 90 ? 44 : 68)}px">
      <div class="soru">${n ? 'Bu iki kelimeyi ne bağlar?' : 'Aklına gelen ilk kelime ne?'}</div>${n ? `<div class="iki">${kacis(son[o])} + ${kacis(son[ben])}</div>` : ''}
      <div class="yer"><input id="w" aria-label="Kelimen" placeholder="Kelimen" maxlength="24" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" value="${kacis(taslak)}"></div>
      <div class="hata" role="alert">${kacis(hata)}</div><button id="gonder">Kelimeyi gönder</button></form>`;
  if (e === 'bekle') h = `${bas(O, T)}${ork(yok ? 'davet' : 'dusunuyor', bu, bk, '', yO)}<div class="kel a soz${bk < 64 ? '' : ' alt'}" style="top:${bk < 64 ? ustO : bu + bk + 20}px">${yok ? kacis(O) + ' bağlantıda değil' : kacis(O) + ' düşünüyor'}</div>${kelime(st.benim, '', altO, ab).replace(' ac"', '"')}<div class="dip"><div class="sat"><span>${kacis(B)}, sen</span><span>Gönderildi</span></div>${yok ? '<p>Dönünce oyun kaldığı yerden sürer.</p>' : ''}</div>`;
  if (e === 'olmadi') h = bas(O, T) + ork('olmadi', H * 0.5 - Math.min(230, H * 0.34) / 2, Math.min(230, H * 0.34), '', yO, yB);
  if (e === 'ac') h = `${bas('', T).replace('<span></span>', '<span id="durum"></span>')}${kelime(son[o], 'a', ustO, ub)}${kelime(son[ben], '', altO, ab)}<div class="dip"><div class="sat"><span>${kacis(B)}, sen</span></div><button id="devam">Yeni kelime yaz</button></div>`;
  if (e === 'yakin') { const c = st.yakin.cift, a2 = (orta + g + 34 + H - 226) / 2, b2 = H - 226 - orta - g - 34;
    h = `${bas(O, T)}${kelime(c[o], 'a', ustO, ub)}${kelime(c[ben], '', a2, b2)}<div class="dip">${st.yakin.oy === null ? '<p style="font-weight:700;text-align:center">Çok benziyorlar. Aynı kelime sayalım mı?</p><button id="evet">Aynı sayalım</button><button class="cer" id="hayir">Devam edelim</button>' : `<p style="font-weight:700;text-align:center">${kacis(O)} karar veriyor</p>`}</div>`; }
  if (e === 'esles') { const w = son[ben], iki = buyuk(son[0]) !== buyuk(son[1]), iy = Math.min(orta + 86, H - (iki ? 336 : 304)), kb = Math.min(180, punto(w, en, 160)), gc = canliDenk ? ' gec' : '', dk = Math.min(200, iy - 104 - kb * 0.42 - 72 - sp);
    h = `${bas(O, T)}${ork('denk', 52 + sp, dk, canliDenk ? '' : 'dur', yO, yB)}${kelime(w, gc, iy - 100, 200)}<svg id="iz" class="ac${gc}" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true" style="top:${iy}px"><path vector-effect="non-scaling-stroke" d="${PROFIL[p].iz}"/></svg><div class="dip"><p role="status" style="font-weight:700;text-align:center;font-size:24px;margin-bottom:${H > 700 ? 14 : 0}px">${iki ? kacis(buyuk(son[o])) + ' ve ' + kacis(buyuk(son[ben])) + ' aynı sayıldı.<br>' : ''}${n} turda denk geldiniz.</p>${tekrarD(O, 1)}<button id="yolgor">Kelime yolculuğunuzu gör</button></div>`; }
  if (e === 'yol') h = `<div id="afis"></div><div class="dip"><button id="afisp" style="background:var(--p);color:var(--k)">${SIMGE.paylas}Afişi paylaş</button><div class="yan">${arsiv ? `<button class="cer" id="geri2" style="color:var(--p);box-shadow:inset 0 0 0 3px var(--p)">${SIMGE.geri}Geri</button>` : tekrarD(O, 0)}<button class="cer" id="ev2" style="color:var(--p);box-shadow:inset 0 0 0 3px var(--p)">${SIMGE.ev}Ana menü</button></div></div>`;
  const adOdak = document.activeElement?.id === 'ad'; if ($('#ad')) ad = $('#ad').value;
  E.innerHTML = h.replace('value="\0"', `value="${kacis(ad)}"`); bagla(e, O, yok); if (adOdak && $('#ad')) { const a = $('#ad'); a.focus(); a.setSelectionRange(a.value.length, a.value.length); }
}
const durumu = (O, yok, g) => (g ? O + ' kelimesini yazdı, denk gelmeyi bekliyor' : yok ? O + ' bağlantıda değil' : O + ' düşünüyor');
// Karsi taraf yazdiysa ust satir koyu bir etikete doner
function durumYaz(O, yok) { const d = $('#durum'), g = st.gonderdi[1 - st.ben], t = durumu(O, yok, g); if (d && d.textContent !== t) { d.textContent = t; d.classList.toggle('bekler', !!g); } }
function tekrarD(O, acik) {
  const b = st.ben, c = acik ? 'cer' : 'cer" style="color:var(--p);box-shadow:inset 0 0 0 3px var(--p)';
  if (st.tekrar[b]) return `<button class="${c}" id="tekrar" disabled>${kacis(O)} bekleniyor</button>`;
  return `<button class="${c}" id="tekrar">${st.tekrar[1 - b] ? kacis(O) + ' tekrar oynamak istiyor. Oynayalım' : 'Tekrar oyna'}</button>`;
}
const adAl = () => { ad = ($('#ad')?.value || '').trim().slice(0, 14); if (!ad) { $('#ad').focus(); return false; } kutu.yaz('ad', ad); return menuHazir = true; };
const link = () => KOK + '?o=' + kod;
function bagla(e, O, yok) {
  const tik = (q, f) => { const x = $(q); if (x) x.onclick = f; }, form = $('form');
  if (form && e === 'ana') form.onsubmit = (v) => { v.preventDefault(); if (adAl()) ciz(1); };
  menuBagla(e, tik); if (e === 'yaz' || e === 'ac') durumYaz(O, yok);
  if (form && e === 'davet') form.onsubmit = (v) => { v.preventDefault(); if (adAl() && !yolla({ t: 'katil', ad, yuz })) serit('Bağlantı kuruluyor'); };
  tik('#yeni', menuye); tik('#dene', () => { duz = !duz || !window.WebSocket; baglan(); });
  tik('#kopya', async () => { try { await navigator.clipboard.writeText(link()); $('#kopya span').textContent = 'Kopyalandı'; } catch { prompt('Linki kopyala', link()); } });
  tik('#paylas', () => (navigator.share ? paylas() : $('#kopya').click()));
  tik('#devam', () => { gorulen = st.hist.length; taslak = ''; hata = ''; ciz(); $('#w')?.focus(); });
  tik('#evet', () => yolla({ t: 'oy', r: st.hist.length, v: true })); tik('#hayir', () => yolla({ t: 'oy', r: st.hist.length, v: false }));
  tik('#tekrar', () => yolla({ t: 'tekrar', g: st.g })); tik('#yolgor', () => { yol = true; ciz(); });
  if (e === 'yaz') {
    // punto sabit durur; yalniz satira sigmayan uzun kelimede kuculur
    const w = $('#w'); let son = 0; const sig = () => { const f = Math.max(28, punto(w.value || 'kelimen', w.clientWidth - 10, Math.min(80, (w.parentElement.clientHeight || 90) * 0.78))); if (f !== son) w.style.fontSize = (son = f) + 'px'; };
    w.oninput = () => { taslak = w.value; if (hata) { hata = ''; $('.hata').textContent = ''; } sig(); }; sig(); yazSig = sig;
    form.onsubmit = (v) => { v.preventDefault(); const t = w.value.trim(); if (!t) return w.focus(); gorulen = st.hist.length; if (yolla({ t: 'kelime', r: st.hist.length, w: t })) $('#gonder').disabled = true; else serit('Bağlantı kuruluyor'); };
  }
  if (e === 'yol') { const c = rapor(), y = yuk() - 176 - ustPay() - 20; c.style.height = Math.max(200, y) + 'px'; c.style.maxWidth = '100%'; c.style.objectFit = 'contain'; $('#afis').append(c); tik('#afisp', () => afisPaylas(c)); }
}
let yazSig = null;

// ---------- Logo: DENK sozcugu ek yerinden ikiye ayrilir, iki yari denk gelir ----------
function logo(p) {
  const w = Math.min(innerWidth, 480), P = PROFIL[p], k = w / 390, f = punto('DENK', w - 44, 230), G = P.bosluk, yol = `<path transform="translate(0 ${P.a.y + G}) scale(${k} 1)" d="${P.a.d}"/><rect x="-99" y="-300" width="900" height="${300 + P.a.y + G + .5}"/>`;
  const ya = (s) => `<text class="${s}" x="${w / 2}" y="${f * 0.35}" text-anchor="middle" font-size="${f}">DENK</text>`;
  return `<svg class="logo" viewBox="0 -150 ${w} 300" width="${w}" height="300" aria-hidden="true"><clipPath id="ka">${yol}</clipPath><mask id="kb" maskUnits="userSpaceOnUse" x="-99" y="-300" width="900" height="600"><rect x="-99" y="-300" width="900" height="600" fill="#fff"/><g fill="#000" stroke="#fff" stroke-width="2">${yol}</g></mask><g mask="url(#kb)">${ya('lb')}</g><g clip-path="url(#ka)">${ya('la')}</g></svg>`;
}

// ---------- Klavye acikken gorunen yukseklik ----------
let kareB = 0;
function boyut() { cancelAnimationFrame(kareB); kareB = requestAnimationFrame(() => ciz()); }
(window.visualViewport || window).addEventListener('resize', boyut); window.visualViewport?.addEventListener('scroll', boyut);
boya(z); if (kod) kimlik(); ciz(); if (kod) baglan();
Promise.all([600, 700, 900].map((k) => document.fonts?.load(`${k} 100px ${AILE}`, 'AİĞŞÇ'))).then(() => ciz(1)).catch(() => {});
