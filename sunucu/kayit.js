// Her oda kendi kalici deposunda durur; oda koduna gore depo burada bulunur
const GUN = 864e5, depolar = new Map();
export const HEP = true;
export const depoAc = (kod, d) => depolar.set(kod, d);
export const odaOku = async () => null; // oda, nesne uyanirken yuklenir
export function odaYaz(kod, veri) { const d = depolar.get(kod); if (d) { d.put('oda', veri); d.setAlarm(Date.now() + 45 * GUN); } }
