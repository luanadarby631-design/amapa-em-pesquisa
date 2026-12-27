// Amapá em Pesquisa – caixa de comentários para melhorar o site (função serverless da Vercel)
// Criação do site: Luana Darby Nayrra da Silva Barbosa (Unifap)
//
// O que é guardado: o texto do comentário, o tipo escolhido, o idioma da página e a data (só o dia).
// O que NÃO é guardado: nome, e-mail, IP, localização, aparelho, navegador ou cookies.
// Segurança:
// - Só aceita pedidos do próprio site (mesma origem) e corpo JSON pequeno (até 4 KB).
// - Recusa textos com e-mail, telefone, CPF ou links, para não guardar dados pessoais nem spam.
// - Campo-armadilha para robôs, limite por pessoa (resumo do IP só na memória, por 10 minutos)
//   e limite de 300 comentários por dia no total.
// - Os comentários não são publicados no site: a autora lê no painel do Upstash (lista aep:c).
// Banco: Upstash Redis. Variáveis aceitas: KV_REST_API_URL + KV_REST_API_TOKEN
//   ou UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN. Sem elas, responde {ativo:false}.

'use strict';
const crypto = require('crypto');

const SAL = crypto.randomBytes(32);
const envios = new Map();
const JANELA = 10 * 60 * 1000, POR_PESSOA = 3, POR_DIA = 300, TEMPO = 5000, MAXB = 4096;
const TIPOS = new Set(['sugestao', 'erro', 'conteudo', 'acessibilidade', 'traducao', 'outro']);
const LINGUAS = new Set(['pt', 'en', 'es', 'fr']);

function cfg() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  if (!/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(url) || !tok) return null;
  return { url: url.replace(/\/$/, ''), tok };
}
function dia(d) { return new Date(d.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 10); }
function resumoIp(req) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || String(req.headers['x-real-ip'] || '') || 'x';
  return crypto.createHmac('sha256', SAL).update(ip).digest('base64url');
}
function mesmaOrigem(req) {
  const sfs = String(req.headers['sec-fetch-site'] || '');
  if (sfs) return sfs === 'same-origin';
  const o = String(req.headers.origin || ''), h = String(req.headers.host || '');
  if (!o) return false;
  try { return new URL(o).host === h; } catch (e) { return false; }
}
function responde(res, status, corpo, extra) {
  res.statusCode = status;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extra || {})) res.setHeader(k, v);
  if (corpo === null) return res.end();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(corpo));
}
function limpa(v, max) {
  return String(v == null ? '' : v).normalize('NFKC')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}
// Dados pessoais e links que não devem ser guardados.
function temDadoPessoal(t) {
  if (/[a-z0-9._%+-]+\s*(@|\(at\)|\[at\])\s*[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) return 'email';
  if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(t)) return 'cpf';
  if (/(\+?\d[\d\s().-]{8,}\d)/.test(t) && (t.match(/\d/g) || []).length >= 9) return 'telefone';
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|br|io|xyz|ru|info)\b)/i.test(t)) return 'link';
  return '';
}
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
async function lerCorpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  return await new Promise((ok, erro) => {
    let n = 0; const partes = [];
    req.on('data', b => { n += b.length; if (n > MAXB) { erro(new Error('grande')); try { req.destroy(); } catch (e) {} } else partes.push(b); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(partes).toString('utf8') || '{}')); } catch (e) { erro(e); } });
    req.on('error', erro);
  });
}

async function handler(req, res) {
  const c = cfg(), agora = Date.now();
  if (req.method === 'GET' || req.method === 'HEAD') return responde(res, 200, { ativo: !!c });
  if (req.method !== 'POST') return responde(res, 405, { erro: 'metodo' }, { Allow: 'GET, HEAD, POST' });
  if (!mesmaOrigem(req)) return responde(res, 403, { erro: 'origem' });
  if (!/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) return responde(res, 415, { erro: 'tipo' });
  const len = parseInt(req.headers['content-length'] || '0', 10);
  if (len > MAXB) return responde(res, 413, { erro: 'grande' });
  let b; try { b = await lerCorpo(req); } catch (e) { return responde(res, 400, { erro: 'corpo' }); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return responde(res, 400, { erro: 'corpo' });
  if (b.site) return responde(res, 204, null);                 // armadilha para robôs: finge que aceitou
  const texto = limpa(b.texto, 1000);
  if (texto.length < 5) return responde(res, 400, { erro: 'curto' });
  const pessoal = temDadoPessoal(texto);
  if (pessoal) return responde(res, 422, { erro: pessoal });
  const tipo = TIPOS.has(b.tipo) ? b.tipo : 'outro';
  const lang = LINGUAS.has(b.lang) ? b.lang : 'pt';
  const h = resumoIp(req);
  const lista = (envios.get(h) || []).filter(t => agora - t < JANELA);
  if (lista.length >= POR_PESSOA) { envios.set(h, lista); return responde(res, 429, { erro: 'limite' }, { 'Retry-After': '600' }); }
  if (!c) return responde(res, 503, { erro: 'inativo', ativo: false });
  lista.push(agora); envios.set(h, lista); if (envios.size > 20000) envios.clear();
  const d = dia(new Date(agora)), kd = 'aep:c:dia:' + d;
  try {
    const [n] = await redis(c, [['INCR', kd], ['EXPIRE', kd, '172800']]);
    if (+n > POR_DIA) return responde(res, 429, { erro: 'limite_dia' }, { 'Retry-After': '3600' });
    await redis(c, [['LPUSH', 'aep:c', JSON.stringify({ d, tipo, lang, texto })], ['LTRIM', 'aep:c', '0', '1999']]);
  } catch (e) { return responde(res, 502, { erro: 'banco' }); }
  return responde(res, 201, { ok: true });
}

module.exports = handler;
module.exports.default = handler;
module.exports._interno = { temDadoPessoal, limpa, mesmaOrigem };
