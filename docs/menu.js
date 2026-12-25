const bellek = {}; // depolama kapaliysa en azindan bu sayfa boyunca hatirla
const kutu = { oku(k) { try { return localStorage.getItem(k) ?? bellek[k] ?? null; } catch { return bellek[k] ?? null; } }, yaz(k, v) { bellek[k] = v; try { localStorage.setItem(k, v); } catch {} } };
// ---------- Ana menu, profil ve bu tarayicida saklanan oyunlar ----------
let yuz = +(kutu.oku('yuz') ?? -1), profilde = false, arsiv = null, dost = null;
if (!(yuz >= 0 && yuz < KADRO.length)) kutu.yaz('yuz', String(yuz = Math.floor(Math.random() * KADRO.length)));
const avatar = (y, sinif = '') => `<svg class="av ${sinif}" viewBox="68 4 184 134" aria-hidden="true">${beden(y, 'avg')}${kisi(y)[3]}</svg>`;
const jsonOku = (k, v) => { try { return JSON.parse(kutu.oku(k)) || v; } catch { return v; } };
const anahtarlar = () => { try { return Object.keys(localStorage); } catch { return Object.keys(bellek); } };
const kutuSil = (k) => { delete bellek[k]; try { localStorage.removeItem(k); } catch {} };
const denkler = () => jsonOku('denkler', []);
function denkYaz(k, m) {
  const L = denkler(); if (!m.bitti || !m.hist.length || L.some((x) => x.k === k && x.g === m.g)) return;
  L.unshift({ k, g: m.g, t: m.t || Date.now(), hist: m.hist, tema: m.tema, adlar: m.adlar, yuzler: m.yuzler, ben: m.ben });
  kutu.yaz('denkler', JSON.stringify(L.slice(0, 200)));
}
function yarimlar() {
  const G = 864e5, L = [];
  for (const a of anahtarlar()) {
    if (!a.startsWith('oz-')) continue;
    const k = a.slice(3), m = jsonOku(a, null), yas = Date.now() - (m?.t || 0);
    if (!m || !Array.isArray(m.hist)) continue;
    const es = m.adlar?.[1 - m.ben];
    if (m.t && yas > (es ? 30 * G : G)) { kutuSil(a); kutuSil('id-' + k); continue; }
    if (m.bitti) denkYaz(k, m); else if (es) L.push({ k, ...m });
  }
  return L.sort((x, y) => (y.t || 0) - (x.t || 0)).slice(0, 8);
}
const menuYer = (H, sp) => Math.max(200 + sp, Math.round(H * 0.35));
const dis = [52, 60, 84];
function menuCiz(H, sp, p) {
  const M = menuYer(H, sp), cb = Math.min(132, M - 128 - sp), Y = yarimlar(), D = dostlar();
  const satir = (x) => `<button class="satir" data-oyun="${x.k}">${avatar(x.yuzler?.[1 - x.ben])}<span><b>${kacis(x.adlar[1 - x.ben] || 'Arkadaşın')}</b><small>${x.o && !x.w ? 'Kelimesini yazdı, denk gelmeyi bekliyor' : x.hist.length + 1 + '. tur'}</small></span><i class="${x.w ? '' : 'sira'}">${x.w ? 'Cevap bekliyor' : 'Sıra sende'}</i></button>`;
  const kisiS = (d, i) => `<button class="satir" data-dost="${i}">${avatar(d.yuz)}<span><b>${kacis(d.ad)}</b><small>${d.L.length} kez, ${d.L.length > 1 ? 'en hızlısı ' : ''}${enAz(d.L)} turda</small></span><i class="ok">${SIMGE.geri}</i></button>`;
  return `<div class="bas"><span class="marka">DENK</span></div>
    <button id="profilim" style="top:${50 + sp}px" aria-label="Profilim: ${kacis(kutu.oku('ad'))}"><span class="anim2" style="height:${cb}px">${avatar(yuz)}</span><span class="adim">${kacis(kutu.oku('ad'))} ${SIMGE.kalem}</span></button>
    <div class="govde" style="top:${M + dis[p]}px"><button id="baslat">${SIMGE.oynat}Oyun başlat</button><button class="cer" id="davetet">${SIMGE.paylas}Arkadaşını davet et</button>
    <div class="liste">${Y.length ? `<h2>Yarım kalan oyunlar</h2>${Y.map((x) => satir(x)).join('')}` : ''}${D.length ? `<h2>Denk geldiklerimiz</h2>${D.map(kisiS).join('')}` : ''}${Y.length || D.length ? '' : '<p>İkiniz de birer kelime yazın, sonra bu iki kelimeyi bağlayan yeni bir kelime arayın. Aynı kelimeye denk gelince oyun biter.</p>'}</div></div>`;
}
function profilCiz(H, sp, p) {
  const M = menuYer(H, sp), D = denkler(), say = {}; D.forEach((x) => { const a = x.adlar[1 - x.ben]; say[a] = (say[a] || 0) + 1; });
  const sik = Object.keys(say).sort((a, b) => say[b] - say[a])[0], kut = (a, b) => `<div><b>${a}</b><small>${b}</small></div>`;
  return `<div class="bas"><button class="simge" id="geri" aria-label="Ana menüye dön">${SIMGE.geri}</button><span>Profilim</span><span style="width:28px"></span></div>
    <div id="onizle" style="top:${56 + sp}px;height:${M - 96 - sp}px">${avatar(yuz)}</div>
    <div class="govde kaydir" style="top:${M + dis[p] - 8}px"><label>Adın<input id="ad2" maxlength="14" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" value="${kacis(kutu.oku('ad'))}"></label>
    <h2 id="yb">Karakterin: <span id="kad">${kisi(yuz)[0]}</span></h2><div class="yuzler" role="radiogroup" aria-labelledby="yb">${KADRO.map((q, i) => `<button role="radio" aria-checked="${i === yuz}" data-yuz="${i}" aria-label="${q[0]}">${avatar(i)}</button>`).join('')}</div>
    ${D.length ? `<div class="sayilar">${kut(D.length, 'kez denk geldin')}${kut(Math.min(...D.map((x) => x.hist.length)), 'turda, en hızlısı')}${kut(kacis(sik), 'en çok onunla')}</div>` : ''}
    <p class="not">Adın, karakterin ve oyunların bu tarayıcıda saklanır.</p>${D.length || yarimlar().length ? '<button class="ince" id="sil">Oyun geçmişini sil</button>' : ''}</div>`;
}
// Menu acikken yarim oyunlar sunucudan izlenir: arkadas yazinca satir kendiliginden degisir
let izlenen = new Map();
function menuIzle(acik) {
  if (!acik) { izlenen.forEach((w) => { w.onmessage = null; try { w.close(); } catch {} }); return izlenen.clear(); }
  if (!window.WebSocket) return;
  yarimlar().slice(0, 6).forEach(({ k }) => {
    if (izlenen.has(k)) return;
    let w; try { w = new WebSocket(uc(k).replace(/^http/, 'ws')); } catch { return; } izlenen.set(k, w);
    w.onopen = () => w.send(JSON.stringify({ t: 'merhaba', oda: k, id: uret(24) }));
    w.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; } const z = jsonOku('oz-' + k, null);
      if (m.t !== 'durum' || !z || !m.p[0] || !m.p[1] || m.g < z.g || (m.g === z.g && m.hist.length < z.hist.length)) return;
      const y = { ...z, g: m.g, hist: m.hist, bitti: m.bitti, tema: m.tema, adlar: m.p.map((x) => x.ad), yuzler: m.p.map((x) => x.yuz || 0), w: m.gonderdi[z.ben] ? z.w || '…' : null, o: m.gonderdi[1 - z.ben] };
      if (JSON.stringify(y) === JSON.stringify(z)) return;
      kutu.yaz('oz-' + k, JSON.stringify({ ...y, t: Date.now() })); if (!kod && hangi() === 'menu') ciz(1);
    };
  });
}
function sifirla() {
  menuIzle(false);
  if (ws) { ws.onclose = ws.onmessage = null; try { ws.close(); } catch {} ws = null; } clearTimeout(zaman); serit('');
  kod = ''; st = null; kur = false; gorulen = 0; oyunNo = 0; yol = false; taslak = ''; hata = ''; karsiYok = 0; denendi = 0; profilde = false; arsiv = dost = null; arada = denkT = 0;
}
function menuye() { sifirla(); history.pushState(null, '', YOL); ciz(1); }
function oyunAc(k, yeni) { sifirla(); kod = k; kur = !!yeni; kimlik(); history.pushState(null, '', YOL + '?o=' + kod); ciz(1); baglan(); }
addEventListener('popstate', () => location.reload());
async function paylas() {
  if (navigator.share) { try { await navigator.share({ title: 'Denk', text: 'Bakalım denk gelecek miyiz?', url: link() }); } catch {} return; }
  let ok = true; try { await navigator.clipboard.writeText(link()); } catch { ok = false; prompt('Linki kopyala', link()); }
  if (ok) { serit('Link kopyalandı'); setTimeout(() => serit(''), 3000); }
}
function menuBagla(e, tik) {
  tik('#ev', menuye); tik('#ev2', menuye);
  tik('#baslat', () => oyunAc(uret(8), 1)); tik('#davetet', () => { oyunAc(uret(8), 1); paylas(); });
  tik('#profilim', () => { profilde = true; ciz(1); }); tik('#geri', () => { profilde = false; dost = null; ciz(1); });
  tik('#geri2', () => { arsiv = st = null; yol = false; raporSon = ''; ciz(1); });
  document.querySelectorAll('[data-dost]').forEach((b) => (b.onclick = () => { dost = dostlar()[b.dataset.dost].a; ciz(1); }));
  document.querySelectorAll('[data-oyun]').forEach((b) => (b.onclick = () => oyunAc(b.dataset.oyun)));
  document.querySelectorAll('[data-denk]').forEach((b) => (b.onclick = () => { const x = denkler()[b.dataset.denk]; arsiv = x; st = { ben: x.ben, p: x.adlar.map((ad, i) => ({ ad, yuz: x.yuzler?.[i], on: true })), g: x.g, tema: x.tema, hist: x.hist, gonderdi: [], tekrar: [], bitti: true }; yol = true; ciz(1); }));
  if (e !== 'profil') return;
  const a = $('#ad2'); a.oninput = () => { const v = a.value.trim().slice(0, 14); if (v) { ad = v; kutu.yaz('ad', v); } }; a.onkeydown = (v) => { if (v.key === 'Enter') a.blur(); }; a.onblur = () => { if (!a.value.trim()) a.value = kutu.oku('ad'); };
  document.querySelectorAll('[data-yuz]').forEach((b) => (b.onclick = () => { yuz = +b.dataset.yuz; kutu.yaz('yuz', String(yuz)); $('#onizle').innerHTML = avatar(yuz, 'zipla'); $('#kad').textContent = kisi(yuz)[0]; document.querySelectorAll('[data-yuz]').forEach((x) => x.setAttribute('aria-checked', x === b)); }));
  tik('#sil', (v) => { const b = v.currentTarget; if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Silmek için tekrar dokun'; return; } anahtarlar().filter((k) => /^(oz|id)-/.test(k) || k === 'denkler').forEach(kutuSil); ciz(1); });
}
