// Amapá em Pesquisa – histórico de visitas anônimo (função serverless da Vercel)
// Criação do site: Luana Darby Nayrra da Silva Barbosa (Unifap)
//
// O que é guardado: só um número por dia (aep:v:AAAA-MM-DD) e o total (aep:v:total).
// O que NÃO é guardado: IP, nome, localização, aparelho, navegador, página, horário, cookies.
// Para barrar contagem repetida, o IP vira um resumo (SHA-256 com sal aleatório) que fica
// só na memória desta função por 30 minutos e nunca é gravado nem devolvido.
//
// Banco: Upstash Redis (pela integração da Vercel). Variáveis de ambiente aceitas:
//   KV_REST_API_URL + KV_REST_API_TOKEN   ou   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
// Sem essas variáveis, a função responde {ativo:false} e o site esconde o painel.

'use strict';
const crypto = require('crypto');

const SAL = crypto.randomBytes(32);
const vistos = new Map();           // resumo do IP -> momento (só memória)
const JANELA_VISITA = 30 * 60 * 1000;
const leituras = new Map();         // limite de leituras por resumo
const TEMPO = 5000;

function cfg() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  if (!/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(url) || !tok) return null;
  return { url: url.replace(/\/$/, ''), tok };
}
function dia(d) { // data no fuso de Belém (UTC-3, sem horário de verão)
  const x = new Date(d.getTime() - 3 * 3600 * 1000);
  return x.toISOString().slice(0, 10);
}
function resumoIp(req) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || String(req.headers['x-real-ip'] || '') || 'x';
  return crypto.createHmac('sha256', SAL).update(ip).digest('base64url');
}
function limpaMapa(m, max, agora, jan) { if (m.size > max) for (const [k, t] of m) if (agora - (Array.isArray(t) ? t[t.length - 1] : t) > jan) m.delete(k); if (m.size > max) m.clear(); }

async function redis(c, comandos) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), TEMPO);
  try {
    const r = await fetch(c.url + '/pipeline', { method: 'POST', redirect: 'error', signal: ctl.signal, headers: { Authorization: 'Bearer ' + c.tok, 'Content-Type': 'application/json' }, body: JSON.stringify(comandos) });
    if (!r.ok) throw new Error('redis');
    const j = await r.json();
    if (!Array.isArray(j)) throw new Error('redis');
    return j.map(x => (x && 'result' in x ? x.result : null));
  } finally { clearTimeout(t); }
}

function responde(res, status, corpo, extra) {
  res.statusCode = status;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  for (const [k, v] of Object.entries(extra || {})) res.setHeader(k, v);
  if (corpo === null) return res.end();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(corpo));
}

function mesmaOrigem(req) {
  const sfs = String(req.headers['sec-fetch-site'] || '');
  if (sfs) return sfs === 'same-origin';
  const o = String(req.headers.origin || ''), h = String(req.headers.host || '');
  if (!o) return false;
  try { return new URL(o).host === h; } catch (e) { return false; }
}

async function handler(req, res) {
  const c = cfg();
  const agora = Date.now();
  if (req.method === 'POST') {
    if (!mesmaOrigem(req)) return responde(res, 403, { erro: 'Origem não permitida.' });
    const len = parseInt(req.headers['content-length'] || '0', 10);
    if (len > 64) return responde(res, 413, { erro: 'Pedido grande demais.' });
    if (!c) return responde(res, 204, null, { 'Cache-Control': 'no-store' });
    const h = resumoIp(req);
    const ult = vistos.get(h);
    if (ult && agora - ult < JANELA_VISITA) return responde(res, 204, null, { 'Cache-Control': 'no-store' });
    vistos.set(h, agora); limpaMapa(vistos, 20000, agora, JANELA_VISITA);
    const k = 'aep:v:' + dia(new Date(agora));
    try { await redis(c, [['INCR', k], ['EXPIRE', k, String(400 * 86400)], ['INCR', 'aep:v:total']]); } catch (e) { /* não bloqueia o leitor */ }
    return responde(res, 204, null, { 'Cache-Control': 'no-store' });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return responde(res, 405, { erro: 'Método não permitido.' }, { Allow: 'GET, HEAD, POST' });
  // leitura pública do histórico (só números agregados)
  const h = resumoIp(req);
  const ls = (leituras.get(h) || []).filter(t => agora - t < 60000);
  if (ls.length >= 30) { leituras.set(h, ls); return responde(res, 429, { erro: 'Muitos pedidos seguidos.' }, { 'Retry-After': '60' }); }
  ls.push(agora); leituras.set(h, ls); limpaMapa(leituras, 20000, agora, 60000);
  if (!c) return responde(res, 200, { ativo: false }, { 'Cache-Control': 'public, s-maxage=300' });
  const dias = []; for (let i = 29; i >= 0; i--) dias.push(dia(new Date(agora - i * 86400000)));
  try {
    const [vals, tot] = await redis(c, [['MGET', ...dias.map(d => 'aep:v:' + d)], ['GET', 'aep:v:total']]);
    const n = v => { const x = parseInt(v, 10); return Number.isInteger(x) && x >= 0 ? x : 0; };
    return responde(res, 200, { ativo: true, total: n(tot), dias: dias.map((d, i) => ({ d, n: n(Array.isArray(vals) ? vals[i] : 0) })) }, { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600' });
  } catch (e) {
    return responde(res, 200, { ativo: false }, { 'Cache-Control': 'no-store' });
  }
}

module.exports = handler;
module.exports.default = handler;
module.exports._interno = { dia, cfg, mesmaOrigem };
