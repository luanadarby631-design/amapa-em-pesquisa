// Amapá em Pesquisa – verificação automática das bases (função serverless da Vercel)
// Criação do site: Luana Darby Nayrra da Silva Barbosa (Unifap)
//
// Confere, de tempos em tempos, se cada base de pesquisa responde.
// Segurança: só verifica a lista fixa abaixo (gerada a partir das bases do site);
// não recebe endereço do visitante (sem SSRF), não segue redirecionamentos,
// guarda o resultado 30 minutos e limita pedidos por IP. Não guarda nada do visitante.
'use strict';
const ALVOS = [["acervo.socioambiental.org", "https://acervo.socioambiental.org/"], ["anom.archivesnationales.culture.gouv.fr", "http://anom.archivesnationales.culture.gouv.fr/"], ["app.dimensions.ai", "https://app.dimensions.ai/"], ["archive.org", "https://archive.org/"], ["arqcientificosimmes.emnuvens.com.br", "https://arqcientificosimmes.emnuvens.com.br/"], ["bd.camara.leg.br", "https://bd.camara.leg.br/"], ["bdh.bne.es", "https://bdh.bne.es/"], ["bdtd.ibict.br", "https://bdtd.ibict.br/"], ["biblioteca-repositorio.clacso.edu.ar", "https://biblioteca-repositorio.clacso.edu.ar/"], ["biblioteca.ibge.gov.br", "https://biblioteca.ibge.gov.br/"], ["bndigital.bn.gov.br", "https://bndigital.bn.gov.br/"], ["bndigital.bnportugal.gov.pt", "https://bndigital.bnportugal.gov.pt/"], ["buscatextual.cnpq.br", "https://buscatextual.cnpq.br/"], ["catalog.hathitrust.org", "https://catalog.hathitrust.org/"], ["catalogodeteses.capes.gov.br", "https://catalogodeteses.capes.gov.br/"], ["commons.wikimedia.org", "https://commons.wikimedia.org/"], ["core.ac.uk", "https://core.ac.uk/"], ["dialnet.unirioja.es", "https://dialnet.unirioja.es/"], ["digital.bbm.usp.br", "https://digital.bbm.usp.br/"], ["discovery.nationalarchives.gov.uk", "https://discovery.nationalarchives.gov.uk/"], ["doaj.org", "https://doaj.org/"], ["educapes.capes.gov.br", "https://educapes.capes.gov.br/"], ["funag.gov.br", "https://funag.gov.br/"], ["gallica.bnf.fr", "https://gallica.bnf.fr/"], ["hal.science", "https://hal.science/"], ["latindex.org", "https://latindex.org/"], ["news.google.com", "https://news.google.com/"], ["oasisbr.ibict.br", "https://oasisbr.ibict.br/"], ["oatd.org", "https://oatd.org/"], ["periodicos.unifap.br", "https://periodicos.unifap.br/"], ["pesquisa.bvsalud.org", "https://pesquisa.bvsalud.org/"], ["plataforma.sacaca.ap.gov.br", "https://plataforma.sacaca.ap.gov.br/"], ["pubmed.ncbi.nlm.nih.gov", "https://pubmed.ncbi.nlm.nih.gov/"], ["repositorio.ifap.edu.br", "https://repositorio.ifap.edu.br/"], ["repositorio.ipea.gov.br", "https://repositorio.ipea.gov.br/"], ["repositorio.unifap.br", "https://repositorio.unifap.br/"], ["scholar.google.com", "https://scholar.google.com/"], ["search.openedition.org", "https://search.openedition.org/"], ["search.scielo.org", "https://search.scielo.org/"], ["search.worldcat.org", "https://search.worldcat.org/"], ["sian.an.gov.br", "https://sian.an.gov.br/"], ["specieslink.net", "https://specieslink.net/"], ["theses.fr", "https://theses.fr/"], ["www.academia.edu", "https://www.academia.edu/"], ["www.alice.cnptia.embrapa.br", "https://www.alice.cnptia.embrapa.br/"], ["www.base-search.net", "https://www.base-search.net/"], ["www.biodiversitylibrary.org", "https://www.biodiversitylibrary.org/"], ["www.cairn.info", "https://www.cairn.info/"], ["www.davidrumsey.com", "https://www.davidrumsey.com/"], ["www.dominiopublico.gov.br", "http://www.dominiopublico.gov.br/"], ["www.europeana.eu", "https://www.europeana.eu/"], ["www.gbif.org", "https://www.gbif.org/"], ["www.google.com", "https://www.google.com/"], ["www.jstor.org", "https://www.jstor.org/"], ["www.lareferencia.info", "https://www.lareferencia.info/"], ["www.loc.gov", "https://www.loc.gov/"], ["www.manioc.org", "https://www.manioc.org/"], ["www.periodicos.capes.gov.br", "https://www.periodicos.capes.gov.br/"], ["www.persee.fr", "https://www.persee.fr/"], ["www.proquest.com", "https://www.proquest.com/"], ["www.redalyc.org", "https://www.redalyc.org/"], ["www.retronews.fr", "https://www.retronews.fr/"], ["www.scopus.com", "https://www.scopus.com/"], ["www.scribd.com", "https://www.scribd.com/"], ["www.semanticscholar.org", "https://www.semanticscholar.org/"], ["www.webofscience.com", "https://www.webofscience.com/"], ["www2.senado.leg.br", "https://www2.senado.leg.br/"], ["zenodo.org", "https://zenodo.org/"]];
const TEMPO = 7000, CACHE = 30 * 60 * 1000;
let ultimo = null, emCurso = null;
const hits = new Map();

async function checa(url) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), TEMPO);
  try {
    let r = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: ctl.signal, headers: { 'User-Agent': 'AmapaEmPesquisa-Verificador/1.0 (+portal academico publico)' } });
    if (r.status === 405 || r.status === 501) r = await fetch(url, { method: 'GET', redirect: 'manual', signal: ctl.signal, headers: { 'User-Agent': 'AmapaEmPesquisa-Verificador/1.0', Range: 'bytes=0-0' } });
    const s = r.status;
    if ((s >= 200 && s < 400) || s === 206) return 'ok';
    if (s === 401 || s === 403 || s === 406 || s === 429 || s === 451 || s === 999) return 'bloq';
    if (s === 404 || s === 410) return 'fora';
    return s >= 500 ? 'fora' : 'bloq';
  } catch (e) { return 'fora'; } finally { clearTimeout(t); }
}
async function rodada() {
  const sites = {}; let i = 0;
  const trab = async () => { while (i < ALVOS.length) { const [h, u] = ALVOS[i++]; sites[h] = await checa(u); } };
  await Promise.all(Array.from({ length: 10 }, trab));
  return { verificado: new Date().toISOString(), sites };
}
function ipDe(req) { return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x'; }

async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; res.setHeader('Allow', 'GET, HEAD'); return res.end(); }
  const agora = Date.now(), ip = ipDe(req);
  const h = (hits.get(ip) || []).filter(t => agora - t < 60000);
  if (h.length >= 10) { res.statusCode = 429; res.setHeader('Retry-After', '60'); return res.end(); }
  h.push(agora); hits.set(ip, h); if (hits.size > 5000) hits.clear();
  if (!ultimo || agora - Date.parse(ultimo.verificado) > CACHE) {
    if (!emCurso) emCurso = rodada().then(r => { ultimo = r; emCurso = null; return r; }, () => { emCurso = null; return ultimo; });
    await emCurso;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  res.end(JSON.stringify(ultimo || { verificado: new Date().toISOString(), sites: {} }));
}
module.exports = handler;
module.exports.default = handler;
module.exports._interno = { ALVOS, checa };
