// Denk sunucusu: her oyun odasi bir Durable Object. Bos duran oda uyur, baglantilar acik kalir.
import { DurableObject } from 'cloudflare:workers';
import { EventEmitter } from 'node:events';
import { bagla, odalar, kayittan } from './oda.js';
import { depoAc } from './kayit.js';
const IZIN = /^(https:\/\/umutfirtina\.github\.io|http:\/\/localhost:\d+)$/;
const KOD = /^[a-z0-9]{6,12}$/;

// oda.js'in bekledigi baglanti bicimi
class Tel extends EventEmitter {
  constructor(ws, ctx) { super(); this.ws = ws; this.ctx = ctx; this.kapali = false; }
  get readyState() { return this.kapali ? 3 : this.ws.readyState; }
  sonPing() { return this.ctx.getWebSocketAutoResponseTimestamp(this.ws)?.getTime() || 0; }
  kimlik(id) { this.ws.serializeAttachment({ id }); }
  send(t) { try { this.ws.send(t); } catch {} }
  close(k) { this.kapali = true; try { this.ws.close(k || 1000); } catch {} }
}
// WebSocket acilamayan aglar icin ayni oyun duz isteklerle yurur
class Hat extends EventEmitter {
  constructor(s, acik) { super(); this.s = s; this.acik = acik; this.readyState = 1; this.kuyruk = []; this.kodu = 0; acik.set(s, this); this.canlan(); }
  canlan() { clearTimeout(this.z); this.z = setTimeout(() => this.close(1001), 25e3); }
  send(t) { this.kuyruk.push(t); if (this.kuyruk.length > 50) this.kuyruk.shift(); }
  close(k) { if (this.readyState === 3) return; this.readyState = 3; this.kodu = k || 1000; clearTimeout(this.z); setTimeout(() => this.acik.delete(this.s), 10e3); this.emit('close'); }
}

export class Oda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.teller = new Map(); this.acik = new Map(); this.kod = null;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"p"}', '{"t":"p"}'));
    ctx.blockConcurrencyWhile(async () => { this.kod = await ctx.storage.get('kod') || null; if (this.kod) await this.kur(); });
  }
  async kur() {
    depoAc(this.kod, this.ctx.storage); odalar.delete(this.kod);
    const v = await this.ctx.storage.get('oda'); if (v) odalar.set(this.kod, Object.assign(kayittan(v), { kod: this.kod }));
    // Uykudan uyaninca acik baglantilar yerlerine oturur
    for (const ws of this.ctx.getWebSockets()) { const id = ws.deserializeAttachment()?.id; this.tel(ws, id && v ? { kod: this.kod, id } : null); }
  }
  tel(ws, once) { const t = new Tel(ws, this.ctx); this.teller.set(ws, t); bagla(t, once); return t; }
  bizim(m) { return m && typeof m === 'object' && (m.t !== 'merhaba' || m.oda === this.kod); }
  async fetch(req) {
    const kod = new URL(req.url).searchParams.get('o');
    if (!this.kod) { this.kod = kod; await this.ctx.storage.put('kod', kod); await this.ctx.storage.setAlarm(Date.now() + 864e5); await this.kur(); }
    if (req.headers.get('upgrade') === 'websocket') {
      if (this.ctx.getWebSockets().length > 30) return new Response(null, { status: 503 });
      const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); this.tel(b, null);
      return new Response(null, { status: 101, webSocket: a });
    }
    const ham = await req.text(); let g; try { g = ham.length < 32768 && JSON.parse(ham); } catch {}
    if (!g || !/^[a-z0-9]{16,40}$/.test(g.s || '') || !Array.isArray(g.m) || g.m.length > 20) return Response.json({}, { status: 400 });
    let h = this.acik.get(g.s);
    if (!h) {
      if (g.m[0]?.t !== 'merhaba') return Response.json({ k: 1001, m: [] });
      if (this.acik.size > 30) return Response.json({}, { status: 503 });
      h = new Hat(g.s, this.acik); bagla(h);
    }
    if (h.readyState === 1) { h.canlan(); if (g.kapat) h.close(1000); else (g.m.length ? g.m : [{ t: 'p' }]).filter((m) => this.bizim(m)).forEach((m) => h.emit('message', JSON.stringify(m))); await Promise.resolve(); await Promise.resolve(); }
    return Response.json({ k: h.kodu, m: h.kuyruk.splice(0).map((t) => JSON.parse(t)) });
  }
  webSocketMessage(ws, ham) {
    if (typeof ham !== 'string' || ham.length > 16384) return ws.close(1009);
    let m; try { m = JSON.parse(ham); } catch { return; }
    if (this.bizim(m)) this.teller.get(ws)?.emit('message', ham);
  }
  webSocketClose(ws, k) { const t = this.teller.get(ws); this.teller.delete(ws); if (t) { t.kapali = true; t.emit('close'); } try { ws.close(k === 1006 || k === 1005 ? 1000 : k); } catch {} }
  webSocketError(ws) { this.webSocketClose(ws, 1000); }
  // Uzun sure dokunulmayan oda silinir
  async alarm() { if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + 864e5); await this.ctx.storage.deleteAll(); odalar.delete(this.kod); this.kod = null; }
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), k = req.headers.get('origin') || '', ek = { 'access-control-allow-origin': IZIN.test(k) ? k : 'null', vary: 'origin', 'cache-control': 'no-store' };
    if (u.pathname !== '/api/ws') return new Response('Denk sunucusu', { headers: ek });
    if (!IZIN.test(k) || !KOD.test(u.searchParams.get('o') || '')) return new Response(null, { status: 403, headers: ek });
    const s = req.headers.get('upgrade') === 'websocket'; if (!s && req.method !== 'POST') return new Response(null, { status: 426, headers: ek });
    const r = await env.ODA.get(env.ODA.idFromName(u.searchParams.get('o'))).fetch(req); if (s) return r;
    const y = new Response(r.body, r); for (const a in ek) y.headers.set(a, ek[a]); return y;
  }
};
