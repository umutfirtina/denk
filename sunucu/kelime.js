// Kelime karsilastirma: ayni / yakin / farkli
export const temiz = (t, n) => String(t ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
export const sade = (t) => t.toLocaleLowerCase('tr').normalize('NFD').replace(/\u0302/g, '').normalize('NFC').replace(/['\s-]/g, '');
const kat = (t) => sade(t).replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
const cogulsuz = (t) => (t.length > 5 ? t.replace(/l[ae]r$/, '') : t);
const fark = (a, b) => {
  let s = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const y = [i]; for (let j = 1; j <= b.length; j++) y[j] = Math.min(s[j] + 1, y[j - 1] + 1, s[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); s = y; }
  return s[b.length];
};
export const karsilastir = (a, b) => {
  if (sade(a) === sade(b)) return 'ayni';
  const x = kat(a), y = kat(b);
  if (x === y || cogulsuz(x) === cogulsuz(y)) return 'yakin';
  return Math.min(x.length, y.length) >= 5 && fark(x, y) === 1 ? 'yakin' : 'farkli';
};
