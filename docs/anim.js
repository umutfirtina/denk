// ---------- Iki karakter: cizim ve hareket ChatGPT, renkler oyunun degiskenlerinden ----------
const ORK = (u = 0, a = 0) => {
  const g = (c, x) => `<g class="${c}">${x}</g>`, r = (x, y, w, h) => `<rect class="goz" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}"/>`, yu = kisi(u)[3], ya = `<g transform="translate(0 77)">${kisi(a)[3]}</g>`;
  const ug = beden(u, 'ug'), ag = `<path class="ag" d="${DIS}V166Q240 198 208 198H112Q80 198 80 166Z"/>`;
  const cift = (i) => g(i + '-alt', ag + g(i + '-alt-bakis', ya)) + g(i + '-ust', ug + g(i + '-ust-bakis', yu));
  const tek = (i) => g(i + '-karakter', ug + g(i + '-bakis', g(i + '-kirpma', yu)));
  return {
    acilis: [-4, 216, g('acilis-ikili', cift('acilis'))], olmadi: [-20, 246, cift('olmadi')], davet: [-2, 146, tek('davet')], dusunuyor: [-2, 146, tek('dusunuyor')],
    denk: [-16, 238, g('denk-tum', g('denk-ayri', cift('denk')) + g('denk-ortak', '<path class="og" d="M112 42H208Q240 42 240 74V166Q240 198 208 198H112Q80 198 80 166V74Q80 42 112 42Z"/>' + g('denk-ortak-bakis', g('denk-ortak-gozler', r(142, 109, 10, 19) + r(168, 109, 10, 19)))))]
  };
};
// ust: ekrandaki yeri, boy: ayrilan yukseklik; yer darsa hic cizilmez
const ork = (i, ust, boy, sinif = '', u, a) => { if (boy < 64) return ''; const c = ORK(u, a)[i]; return `<div class="ork ${sinif}" style="top:${Math.round(ust)}px;height:${Math.round(boy)}px" aria-hidden="true"><svg class="anim" viewBox="40 ${c[0]} 240 ${c[1]}">${c[2]}</svg></div>`; };
