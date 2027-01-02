// Amapá em Pesquisa – leitor integrado (função serverless da Vercel)
// Criação do site: Luana Darby Nayrra da Silva Barbosa (Unifap)
//
// Mostra, dentro do site, o texto de uma página ou o resumo de um artigo.
// Segurança:
// - Só lê endereços https de uma lista fechada de sites (os mesmos que o portal cita).
//   Qualquer outro endereço é recusado: o leitor não serve de "proxy aberto" (sem SSRF).
// - Redirecionamentos só são seguidos se o destino também estiver na lista.
// - Não aceita IP, porta, usuário/senha no endereço.
// - Limita tamanho (1,5 MB), tempo (9 s) e pedidos por IP (20 por minuto).
// - Devolve só texto puro em JSON; o navegador mostra como texto, nunca como HTML.
// - A chave do OpenAlex (para resumos de artigos com DOI) fica só na variável OPENALEX_API_KEY.

'use strict';

const HOSTS = new Set(["acaciofavacho.blogspot.com", "acervo.socioambiental.org", "acervos.ims.com.br", "acta.inpa.gov.br", "adaptabrasil.mcti.gov.br", "agazetadoamapa.com.br", "ageconsearch.umn.edu", "agenciaamapa.com.br", "agenciabrasil.ebc.com.br", "agenciadenoticias.ibge.gov.br", "agenciagov.ebc.com.br", "agendapos.fclar.unesp.br", "alib.ufba.br", "aluno.com.br", "amapa-em-pesquisa.vercel.app", "amapa.ap.gov.br", "americanae.aecid.es", "andreymello.com", "anuario.todospelaeducacao.org.br", "apexbrasil.com.br", "app.dimensions.ai", "arca.fiocruz.br", "archive.org", "ares.unasus.gov.br", "arqcientificosimmes.emnuvens.com.br", "arquivohistorico.camara.leg.br", "artsandculture.google.com", "atlaspublico.com.br", "bancodeleis.unale.org.br", "bd.camara.leg.br", "bdh.bne.es", "bdmep.inmet.gov.br", "bdtd.ibict.br", "biblioteca-repositorio.clacso.edu.ar", "biblioteca.ibge.gov.br", "biblioteca.ifap.edu.br", "bndigital.bn.gov.br", "bndigital.bnportugal.gov.pt", "bnldata.com.br", "bonfa.wordpress.com", "books.openedition.org", "brasil.mapbiomas.org", "brasil.mongabay.com", "brasilianafotografica.bn.gov.br", "brasilinovador.com.br", "brasilmineral.com.br", "buscatextual.cnpq.br", "bvsalud.org", "cadernos.abralin.org", "cadernos.ensp.fiocruz.br", "canalsolar.com.br", "catalog.hathitrust.org", "catalogodeteses.capes.gov.br", "catalogue.bnf.fr", "cenarioenergia.com.br", "centrodametropole.fflch.usp.br", "checklist.pensoft.net", "cidades.ibge.gov.br", "cleberbarbosa.net", "clickpetroleoegas.com.br", "cnmp.mp.br", "commons.wikimedia.org", "conectamapa.com", "conexao-brasilia.blogspot.com", "congressoemfoco.com.br", "conversadebastidores.blog.br", "core.ac.uk", "cultura.santana.ap.gov.br", "dadosabertos.camara.leg.br", "dadosabertos.tse.jus.br", "datajud-wiki.cnj.jus.br", "datasus.saude.gov.br", "defensoria.ap.def.br", "descomplica.com.br", "dialnet.unirioja.es", "diariodopara.com.br", "diariodopoder.com.br", "dicionariompb.com.br", "digital.bbm.usp.br", "diofe.portal.ap.gov.br", "discovery.nationalarchives.gov.uk", "divulgacandcontas.tse.jus.br", "doaj.org", "docs.google.com", "doi.org", "edgar-rodrigues.blogspot.com", "edisciplinas.usp.br", "educapes.capes.gov.br", "eleicoes.correiobraziliense.com.br", "en.clickpetroleoegas.com.br", "en.wikipedia.org", "equinocioplay.com.br", "exame.com", "faolex.fao.org", "figshare.com", "flagspot.net", "forbes.com.br", "funag.gov.br", "gallica.bnf.fr", "github.com", "globalinitiative.net", "hal.science", "ihu.unisinos.br", "informandoeeducando.blogspot.com", "institutoiepe.org.br", "jornaldebrasilia.com.br", "jornalgrandebahia.com.br", "jornaloamapa.com", "jottanews.com", "journals.openedition.org", "jovempan.com.br", "justica-em-numeros.cnj.jus.br", "latindex.org", "leap.unep.org", "legal-amazonia.org", "legis.senado.leg.br", "macapa.wdsolucoes.com.br", "monitormercantil.com.br", "montorilaraujo.blogspot.com", "ncnews.com.br", "news.google.com", "neypantaleao.com", "oantagonico.net.br", "oasisbr.ibict.br", "oatd.org", "observador.pt", "ojs.revistadcs.com", "ojs.studiespublicacoes.com.br", "ojs.uc.cl", "ojs.veredasjournal.com", "old.scielo.br", "old.tjap.jus.br", "olhardigital.com.br", "ontl.infrasa.gov.br", "openalex.org", "opendatasus.saude.gov.br", "pcdob.org.br", "perfildaindustria.portaldaindustria.com.br", "periodicos.sbu.unicamp.br", "periodicos.uff.br", "periodicos.ufpa.br", "periodicos.ufpi.br", "periodicos.ufsc.br", "periodicos.unemat.br", "periodicos.unifap.br", "periodicoscientificos.ufmt.br", "pesquisa.bvsalud.org", "pimamazonia.balponte.com.br", "planalto.gov.br", "plataforma.brasil.mapbiomas.org", "plataforma.sacaca.ap.gov.br", "pontodapauta.com.br", "porta-retrato-ap.blogspot.com", "portal.inmet.gov.br", "portalamazonia.com", "portaldatransparencia.gov.br", "portaldeimigracao.mj.gov.br", "portaln10.com.br", "portalpolitica.com.br", "preprints.scielo.org", "progestao.ana.gov.br", "pt.wikipedia.org", "publicacoes.amigosdanatureza.org.br", "pubmed.ncbi.nlm.nih.gov", "racismoambiental.net.br", "rbg.ibge.gov.br", "remhu.csem.org.br", "repositorio.enap.gov.br", "repositorio.ifap.edu.br", "repositorio.ipea.gov.br", "repositorio.ufc.br", "repositorio.ufmg.br", "repositorio.ufpa.br", "repositorio.unb.br", "repositorio.unifap.br", "republicanos10.org.br", "resultados.tse.jus.br", "revistaamazonia.com.br", "revistas.uece.br", "revistas.ufpr.br", "revistas.usp.br", "rsdjournal.org", "salve.icmbio.gov.br", "sbgf.org.br", "sbtnews.sbt.com.br", "scholar.google.com", "scholar.google.com.br", "sdbnews.com.br", "seadantigo.portal.ap.gov.br", "search.openedition.org", "search.scielo.org", "search.worldcat.org", "seeg.eco.br", "seer.ufrgs.br", "selesnafes.com", "sian.an.gov.br", "siconfi.tesouro.gov.br", "siduece.uece.br", "specieslink.net", "tagteam.harvard.edu", "terrabrasilis.dpi.inpe.br", "terrasindigenas.org.br", "theses.fr", "tribunaamapaense.blogspot.com", "ufs.emnuvens.com.br", "webfs.oecd.org", "www.academia.edu", "www.agbbauru.org.br", "www.al.ap.gov.br", "www.al.ap.leg.br", "www.alice.cnptia.embrapa.br", "www.amapadigital.com.br", "www.anater.org", "www.arca.fiocruz.br", "www.archivesnationales.culture.gouv.fr", "www.band.com.br", "www.base-search.net", "www.biodiversitylibrary.org", "www.blogderocha.com.br", "www.bnews.com.br", "www.brasildefato.com.br", "www.cairn.info", "www.camara.leg.br", "www.cambridge.org", "www.cartacapital.com.br", "www.cnnbrasil.com.br", "www.congressoemfoco.com.br", "www.congressonacional.leg.br", "www.connectedpapers.com", "www.conpedi.org.br", "www.coreconpr.gov.br", "www.correiodamanha.com.br", "www.davidrumsey.com", "www.debubuia.com.br", "www.dgi.inpe.br", "www.diariodoamapa.com.br", "www.difusoramacapa.com.br", "www.dominiopublico.gov.br", "www.econodata.com.br", "www.editorarealize.com.br", "www.etnolinguistica.org", "www.europeana.eu", "www.fao.org", "www.flickr.com", "www.folhape.com.br", "www.folhavitoria.com.br", "www.gazetadopovo.com.br", "www.gbif.org", "www.globalforestwatch.org", "www.gov.br", "www.ibge.gov.br", "www.infomoney.com.br", "www.infoteca.cnptia.embrapa.br", "www.intercept.com.br", "www.ipea.gov.br", "www.ipeadata.gov.br", "www.itatiaia.com.br", "www.jb.com.br", "www.jornaldosmunicipiosap.com.br", "www.jornaloguarani.com", "www.jstor.org", "www.lareferencia.info", "www.loc.gov", "www.luizmelo.blog.br", "www.manioc.org", "www.mapress.com", "www.mixvale.com.br", "www.mpap.mp.br", "www.mpf.mp.br", "www.nationalgeographicbrasil.com", "www.noticiasdemineracao.com", "www.nucleodoconhecimento.com.br", "www.observatoriodasmetropoles.net.br", "www.oliberal.com", "www.openstreetmap.org", "www.opovo.com.br", "www.osul.com.br", "www.otempo.com.br", "www.periodicos.capes.gov.br", "www.persee.fr", "www.planalto.gov.br", "www.portaldoagronegocio.com.br", "www.proquest.com", "www.r4v.info", "www.rcaap.pt", "www.redalyc.org", "www.repositorio.unicamp.br", "www.researchgate.net", "www.retronews.fr", "www.revistas.udesc.br", "www.scielo.br", "www.scielosp.org", "www.sciencedirect.com", "www.scopus.com", "www.scribd.com", "www.sec.gov", "www.semanticscholar.org", "www.snirh.gov.br", "www.ssrn.com", "www.suno.com.br", "www.tce.ap.gov.br", "www.teses.usp.br", "www.tjap.jus.br", "www.transparencia.org.br", "www.tre-ap.jus.br", "www.tre-pa.jus.br", "www.tse.jus.br", "www.unifap.br", "www.webofscience.com", "www.wikidata.org", "www.wikipedia.org", "www12.senado.leg.br", "www18.fgv.br", "www2.senado.leg.br", "www2.unifap.br", "www25.senado.leg.br", "www4.planalto.gov.br", "zenodo.org"]);
const LIMITE = 20, JANELA = 60 * 1000, TEMPO = 9000, MAXB = 1_500_000;
const hits = new Map();

function limpa(v, max) {
  return String(v == null ? '' : v).normalize('NFKC')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ')
    .replace(/[ \t\r\f\v]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, max);
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ordm: 'º', ordf: 'ª', deg: '°', middot: '·' };
function ent(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, c) => {
    if (c[0] === '#') { const n = c[1] === 'x' || c[1] === 'X' ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' '; }
    const k = c.toLowerCase(); return Object.prototype.hasOwnProperty.call(ENT, k) ? ENT[k] : m;
  });
}
const texto = h => limpa(ent(String(h).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, ' ')), 4000);

function hostOk(u) {
  let x; try { x = new URL(u); } catch (e) { return null; }
  if (x.protocol !== 'https:' || x.username || x.password || (x.port && x.port !== '443')) return null;
  const h = x.hostname.toLowerCase();
  if (/^[\d.]+$/.test(h) || h.includes(':')) return null;
  if (!HOSTS.has(h)) return null;
  return x;
}
const doiDe = u => { const m = String(u).match(/^https:\/\/(?:dx\.)?doi\.org\/(10\.\d{4,9}\/[^\s"'<>]+)$/i); return m ? m[1] : null; };

function ipDe(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || String(req.headers['x-real-ip'] || '') || (req.socket && req.socket.remoteAddress) || 'x';
}
function permitido(ip, agora) {
  const h = (hits.get(ip) || []).filter(t => agora - t < JANELA);
  if (h.length >= LIMITE) { hits.set(ip, h); return false; }
  h.push(agora); hits.set(ip, h); if (hits.size > 5000) hits.clear(); return true;
}

async function corpo(r) {
  const rd = r.body && r.body.getReader ? r.body.getReader() : null;
  if (!rd) { const b = Buffer.from(await r.arrayBuffer()); return b.subarray(0, MAXB); }
  const partes = []; let n = 0;
  while (true) { const { done, value } = await rd.read(); if (done) break; partes.push(Buffer.from(value)); n += value.length; if (n >= MAXB) { try { await rd.cancel(); } catch (e) {} break; } }
  return Buffer.concat(partes).subarray(0, MAXB);
}

async function busca(u0, aceita) {
  let u = u0;
  for (let i = 0; i < 4; i++) {
    const x = hostOk(u); if (!x) throw Object.assign(new Error('fora da lista'), { cod: 'fora' });
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), TEMPO);
    try {
      const r = await fetch(x.href, { redirect: 'manual', signal: ctl.signal, headers: { Accept: aceita, 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.7,es;q=0.6,fr;q=0.5', 'User-Agent': 'AmapaEmPesquisa-Leitor/1.0 (+portal academico publico)' } });
      if (r.status >= 300 && r.status < 400) { const loc = r.headers.get('location'); if (!loc) throw new Error('redirect'); u = new URL(loc, x.href).href; continue; }
      if (!r.ok) throw Object.assign(new Error('http'), { cod: 'http' });
      return { r, b: await corpo(r), url: x.href };
    } finally { clearTimeout(t); }
  }
  throw new Error('redirects');
}

function decodifica(buf, ct) {
  let cs = (String(ct).match(/charset=([\w-]+)/i) || [])[1];
  if (!cs) { const head = buf.subarray(0, 4000).toString('latin1'); cs = (head.match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1]; }
  cs = String(cs || 'utf-8').toLowerCase();
  try { return new TextDecoder(cs === 'iso-8859-1' || cs === 'latin1' ? 'windows-1252' : cs).decode(buf); } catch (e) { return new TextDecoder('utf-8').decode(buf); }
}

function meta(html, nome) {
  const out = [];
  const re = /<meta\b[^>]*>/gi; let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    const n = (tag.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!n || n.toLowerCase() !== nome) continue;
    const c = (tag.match(/\bcontent\s*=\s*"([^"]*)"/i) || tag.match(/\bcontent\s*=\s*'([^']*)'/i) || [])[1];
    if (c) out.push(texto(c));
  }
  return out;
}

function extrai(html) {
  const titulo = (meta(html, 'citation_title')[0] || meta(html, 'og:title')[0] || texto((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '')).slice(0, 300);
  const resumo = (meta(html, 'citation_abstract')[0] || meta(html, 'dc.description')[0] || meta(html, 'description')[0] || meta(html, 'og:description')[0] || '').slice(0, 3000);
  const autores = meta(html, 'citation_author').slice(0, 8).join('; ').slice(0, 300);
  const ano = (meta(html, 'citation_publication_date')[0] || meta(html, 'citation_date')[0] || '').slice(0, 10);
  const revista = (meta(html, 'citation_journal_title')[0] || meta(html, 'og:site_name')[0] || '').slice(0, 150);
  const pdf = meta(html, 'citation_pdf_url')[0] || '';
  const limpo = html.replace(/<(script|style|noscript|svg|nav|header|footer|form|aside|template|iframe)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const paras = []; let total = 0;
  const re = /<(h[1-4]|p|li|blockquote|dd)\b[^>]*>([\s\S]*?)<\/\1>/gi; let m;
  while ((m = re.exec(limpo)) && paras.length < 60 && total < 16000) {
    const t = texto(m[2]); const tit = /^h/i.test(m[1]);
    if ((tit && t.length >= 4 && t.length < 200) || t.length >= 60) {
      if (paras.length && paras[paras.length - 1].t === t) continue;
      paras.push({ t: t.slice(0, 2000), h: tit }); total += t.length;
    }
  }
  return { titulo, resumo, autores, ano, revista, pdf: /^https:\/\//.test(pdf) ? pdf.slice(0, 600) : '', paragrafos: paras };
}

async function porDoi(doi) {
  const key = process.env.OPENALEX_API_KEY;
  if (key) {
    try {
      const p = new URLSearchParams({ api_key: key, select: 'display_name,publication_year,authorships,primary_location,open_access,abstract_inverted_index' });
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), TEMPO);
      const r = await fetch('https://api.openalex.org/works/https://doi.org/' + encodeURI(doi) + '?' + p, { signal: ctl.signal, redirect: 'error', headers: { Accept: 'application/json' } });
      clearTimeout(t);
      if (r.ok) {
        const w = JSON.parse((await corpo(r)).toString('utf-8'));
        let resumo = '';
        const inv = w.abstract_inverted_index;
        if (inv && typeof inv === 'object') { const pos = []; for (const [pal, is] of Object.entries(inv)) if (Array.isArray(is)) for (const i of is) if (Number.isInteger(i) && i >= 0 && i < 5000) pos[i] = pal; resumo = pos.filter(Boolean).join(' '); }
        const oa = w.open_access && w.open_access.oa_url;
        return { titulo: limpa(w.display_name, 300), resumo: limpa(resumo, 4000), autores: limpa((w.authorships || []).slice(0, 8).map(a => a && a.author && a.author.display_name).filter(Boolean).join('; '), 300), ano: Number.isInteger(w.publication_year) ? String(w.publication_year) : '', revista: limpa(w.primary_location && w.primary_location.source && w.primary_location.source.display_name, 150), pdf: typeof oa === 'string' && /^https:\/\/[^\s"'<>]+$/.test(oa) ? oa.slice(0, 600) : '', paragrafos: [], fonte: 'OpenAlex' };
      }
    } catch (e) { /* tenta o Crossref */ }
  }
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), TEMPO);
  try {
    const r = await fetch('https://api.crossref.org/works/' + encodeURIComponent(doi), { signal: ctl.signal, redirect: 'error', headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('http');
    const m = (JSON.parse((await corpo(r)).toString('utf-8')) || {}).message || {};
    const y = m.issued && m.issued['date-parts'] && m.issued['date-parts'][0] && m.issued['date-parts'][0][0];
    return { titulo: texto(Array.isArray(m.title) ? m.title[0] || '' : ''), resumo: texto(m.abstract || ''), autores: limpa((m.author || []).slice(0, 8).map(a => [a.given, a.family].filter(Boolean).join(' ')).join('; '), 300), ano: Number.isInteger(y) ? String(y) : '', revista: texto(Array.isArray(m['container-title']) ? m['container-title'][0] || '' : ''), pdf: '', paragrafos: [], fonte: 'Crossref' };
  } finally { clearTimeout(t); }
}

function responde(res, status, corpo, extra) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', status === 200 ? 'public, s-maxage=21600, stale-while-revalidate=86400' : 'no-store');
  for (const [k, v] of Object.entries(extra || {})) res.setHeader(k, v);
  res.end(JSON.stringify(corpo));
}

async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return responde(res, 405, { erro: 'Método não permitido.' }, { Allow: 'GET, HEAD' });
  if (!permitido(ipDe(req), Date.now())) return responde(res, 429, { erro: 'Muitos pedidos seguidos. Tente de novo em um minuto.' }, { 'Retry-After': '60' });
  let url; try { url = new URL(req.url, 'http://local'); } catch (e) { return responde(res, 400, { erro: 'Pedido inválido.' }); }
  const us = url.searchParams.getAll('u');
  if (us.length !== 1 || us[0].length > 800) return responde(res, 400, { erro: 'Endereço inválido.' });
  const alvo = us[0];
  try {
    const doi = doiDe(alvo);
    if (doi) { const d = await porDoi(doi); return responde(res, 200, Object.assign({ url: 'https://doi.org/' + doi, tipo: 'artigo' }, d)); }
    if (!hostOk(alvo)) return responde(res, 403, { erro: 'Esta fonte não está na lista de leitura do portal.', cod: 'fora' });
    const { r, b, url: final } = await busca(alvo, 'text/html,application/xhtml+xml,text/plain;q=0.8,application/pdf;q=0.5');
    const ct = String(r.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('application/pdf')) return responde(res, 200, { url: final, tipo: 'pdf', titulo: '', resumo: '', paragrafos: [] });
    if (!/text\/html|application\/xhtml|text\/plain/.test(ct)) return responde(res, 415, { erro: 'Formato que o leitor não mostra.', cod: 'formato' });
    const html = decodifica(b, ct);
    const d = ct.includes('text/plain') ? { titulo: '', resumo: '', paragrafos: html.split(/\n{2,}/).map(t => ({ t: limpa(t, 2000), h: false })).filter(p => p.t.length > 0).slice(0, 60) } : extrai(html);
    return responde(res, 200, Object.assign({ url: final, tipo: 'pagina' }, d));
  } catch (e) {
    if (e && e.cod === 'fora') return responde(res, 403, { erro: 'Esta fonte não está na lista de leitura do portal.', cod: 'fora' });
    return responde(res, 502, { erro: 'A fonte não respondeu ou não permite leitura por outros sites.', cod: 'fonte' });
  }
}

module.exports = handler;
module.exports.default = handler;
module.exports._interno = { hostOk, extrai, doiDe, texto, HOSTS };
