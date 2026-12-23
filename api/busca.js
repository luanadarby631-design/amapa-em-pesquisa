// Amapá em Pesquisa – busca integrada (função serverless da Vercel)
// Criação do site: Luana Darby Nayrra da Silva Barbosa (Unifap)
//
// Segurança:
// - A chave do OpenAlex fica só na variável de ambiente OPENALEX_API_KEY da Vercel.
//   Ela nunca é enviada ao navegador nem aparece nas respostas ou nos erros.
// - Só consulta dois endereços fixos (api.openalex.org e api.crossref.org): sem SSRF.
// - Valida e limita a busca, limita a taxa por IP, corta o tempo de espera
//   e devolve apenas texto puro e links https.

'use strict';

const OPENALEX = 'https://api.openalex.org/works';
const CROSSREF = 'https://api.crossref.org/works';
const LIMITE = 30;            // pedidos por IP
const JANELA = 60 * 1000;     // por minuto
const TEMPO = 8000;           // ms por fonte
const hits = new Map();

function limpa(v, max) {
  return String(v == null ? '' : v)
    .normalize('NFKC')
    .replace(/<[^>]*>/g, ' ')            // remove marcação (títulos do Crossref vêm com JATS)
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}
const https = u => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u.slice(0, 600) : null);
const doiUrl = d => {
  if (typeof d !== 'string') return null;
  const m = d.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').match(/^10\.\d{4,9}\/[^\s"'<>]+$/);
  return m ? 'https://doi.org/' + m[0] : null;
};

function ipDe(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || String(req.headers['x-real-ip'] || '') || (req.socket && req.socket.remoteAddress) || 'x';
}
function permitido(ip, agora) {
  const h = (hits.get(ip) || []).filter(t => agora - t < JANELA);
  if (h.length >= LIMITE) { hits.set(ip, h); return false; }
  h.push(agora); hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return true;
}

async function pega(url, headers) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TEMPO);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: Object.assign({ Accept: 'application/json' }, headers || {}), redirect: 'error' });
    if (!r.ok) throw new Error('http ' + r.status);
    const txt = await r.text();
    if (txt.length > 2_000_000) throw new Error('grande demais');
    return JSON.parse(txt);
  } finally { clearTimeout(t); }
}

const POR_PAGINA = 25;
async function openalex(q, key, pagina) {
  const p = new URLSearchParams({
    search: q, per_page: String(POR_PAGINA), page: String(pagina),
    select: 'id,doi,display_name,publication_year,authorships,primary_location,open_access,type'
  });
  p.set('api_key', key);
  const j = await pega(OPENALEX + '?' + p.toString());
  const total = j && j.meta && Number.isInteger(j.meta.count) ? j.meta.count : 0;
  const lista = (Array.isArray(j.results) ? j.results : []).map(w => ({
    fonte: 'OpenAlex',
    titulo: limpa(w.display_name, 300),
    autores: limpa((w.authorships || []).slice(0, 5).map(a => a && a.author && a.author.display_name).filter(Boolean).join(', '), 200),
    ano: Number.isInteger(w.publication_year) ? w.publication_year : null,
    revista: limpa(w.primary_location && w.primary_location.source && w.primary_location.source.display_name, 150),
    tipo: limpa(w.type, 40),
    acesso_aberto: !!(w.open_access && w.open_access.is_oa),
    doi: doiUrl(w.doi),
    link: doiUrl(w.doi) || https(w.open_access && w.open_access.oa_url) || https(w.primary_location && w.primary_location.landing_page_url)
  }));
  return { total, lista };
}

async function crossref(q, email, pagina) {
  const p = new URLSearchParams({ query: q, rows: String(POR_PAGINA), offset: String((pagina - 1) * POR_PAGINA), select: 'DOI,title,author,issued,container-title,type,URL' });
  if (email) p.set('mailto', email);
  const j = await pega(CROSSREF + '?' + p.toString());
  const items = (j && j.message && Array.isArray(j.message.items)) ? j.message.items : [];
  const total = j && j.message && Number.isInteger(j.message['total-results']) ? j.message['total-results'] : 0;
  const lista = items.map(w => {
    const y = w.issued && Array.isArray(w.issued['date-parts']) && w.issued['date-parts'][0] && w.issued['date-parts'][0][0];
    return {
      fonte: 'Crossref',
      titulo: limpa(Array.isArray(w.title) ? w.title[0] : w.title, 300),
      autores: limpa((w.author || []).slice(0, 5).map(a => [a.given, a.family].filter(Boolean).join(' ')).join(', '), 200),
      ano: Number.isInteger(y) ? y : null,
      revista: limpa(Array.isArray(w['container-title']) ? w['container-title'][0] : '', 150),
      tipo: limpa(w.type, 40),
      acesso_aberto: false,
      doi: doiUrl(w.DOI),
      link: doiUrl(w.DOI) || https(w.URL)
    };
  });
  return { total, lista };
}

const PII = [
  /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/,            // CPF
  /[^\s@]+@[^\s@]+\.[^\s@]{2,}/,                   // e-mail
  /\(?\b\d{2}\)?[\s.-]?9\d{4}[\s.-]?\d{4}\b/      // celular com DDD
];
function temDadoPessoal(s) { return PII.some(r => r.test(s)); }

function responde(res, status, corpo, extra) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  // O navegador não guarda a busca (privacidade em computadores compartilhados);
  // só o cache interno da Vercel reaproveita respostas, sem saber quem buscou.
  res.setHeader('Cache-Control', 'private, no-store');
  if (status === 200) res.setHeader('Vercel-CDN-Cache-Control', 'max-age=3600, stale-while-revalidate=86400');
  for (const [k, v] of Object.entries(extra || {})) res.setHeader(k, v);
  res.end(JSON.stringify(corpo));
}

async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return responde(res, 405, { erro: 'Método não permitido.' }, { Allow: 'GET, HEAD' });
  if (!permitido(ipDe(req), Date.now())) return responde(res, 429, { erro: 'Muitas buscas seguidas. Tente de novo em um minuto.' }, { 'Retry-After': '60' });

  let url;
  try { url = new URL(req.url, 'http://local'); } catch (e) { return responde(res, 400, { erro: 'Pedido inválido.' }); }
  const bruto = url.searchParams.getAll('q');
  if (bruto.length !== 1) return responde(res, 400, { erro: 'Informe um termo de busca.' });
  const q = limpa(bruto[0], 200);
  if (q.length < 2 || q.length > 160 || !/\p{L}/u.test(q)) return responde(res, 400, { erro: 'Termo de busca inválido.' });
  // LGPD: dados pessoais nunca seguem para as bases externas.
  if (temDadoPessoal(q)) return responde(res, 400, { erro: 'Por segurança, não envie CPF, e-mail ou telefone na busca.' });

  const pg = url.searchParams.getAll('pagina');
  if (pg.length > 1 || (pg.length === 1 && !/^(?:[1-9]|10)$/.test(pg[0]))) return responde(res, 400, { erro: 'Página inválida.' });
  const pagina = pg.length ? Number(pg[0]) : 1;

  const key = String(process.env.OPENALEX_API_KEY || '').trim();
  const emailEnv = String(process.env.CONTACT_EMAIL || '').trim();
  const email = /^[^@\s]{1,64}@[^@\s]{1,190}\.[a-z]{2,}$/i.test(emailEnv) ? emailEnv : '';

  const tarefas = [
    key ? openalex(q, key, pagina) : Promise.reject(new Error('sem chave')),
    crossref(q, email, pagina)
  ];
  const [oa, cr] = await Promise.allSettled(tarefas);
  const vistos = new Set();
  const resultados = [];
  for (const lote of [oa, cr]) {
    if (lote.status !== 'fulfilled') continue;
    for (const r of lote.value.lista) {
      if (!r.titulo || !r.link) continue;
      const chave = (r.doi || r.titulo.toLowerCase());
      if (vistos.has(chave)) continue;
      vistos.add(chave); resultados.push(r);
      if (resultados.length >= 50) break;
    }
  }
  if (oa.status !== 'fulfilled' || cr.status !== 'fulfilled') {
    // registra só o nome da fonte que falhou, nunca URLs (que poderiam conter a chave)
    console.error('busca: fonte indisponível', oa.status, cr.status);
  }
  return responde(res, 200, {
    consulta: q,
    pagina,
    total: { openalex: oa.status === 'fulfilled' ? oa.value.total : null, crossref: cr.status === 'fulfilled' ? cr.value.total : null },
    mais: pagina < 10 && [oa, cr].some(l => l.status === 'fulfilled' && l.value.lista.length === POR_PAGINA),
    fontes: { openalex: oa.status === 'fulfilled' ? 'ok' : 'indisponível', crossref: cr.status === 'fulfilled' ? 'ok' : 'indisponível' },
    resultados
  });
}

module.exports = handler;
module.exports._interno = { limpa, https, doiUrl, hits };
