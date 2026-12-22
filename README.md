# Amapá em Pesquisa

Portal público de pesquisa sobre o estado do Amapá: obras científicas, mapas históricos, mapa atual com GPS, indicadores oficiais (IBGE, Inep, DIEESE), leis e decretos estaduais, rede de conexões entre artigos e dados para SPSS e MySQL. Em português, inglês, espanhol e francês, com recursos de acessibilidade e Libras (VLibras).

Criação do site: **Luana Darby Nayrra da Silva Barbosa**, professora e pesquisadora da Universidade Federal do Amapá (Unifap).

## Estrutura

- `index.html` – o site inteiro (uma página).
- `api/busca.js` – busca integrada (OpenAlex e Crossref), função serverless da Vercel.
- `api/leitor.js` – leitor integrado: abre as fontes dentro do site, só para a lista fechada de sites citados.
- `api/visitas.js` – histórico de visitas anônimo (só um número por dia; precisa do Upstash Redis da Vercel).
- `dados/` – tabelas em CSV, script MySQL (`.sql`) e sintaxe SPSS (`.sps`).
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – instalação como aplicativo (PWA).
- `vercel.json`, `_headers` – cabeçalhos de segurança.
- `LEIA-ME.txt` – passo a passo de publicação.

## Publicar na Vercel

1. Na Vercel: **Add New… > Project**, escolha este repositório e clique em **Deploy**. Não há etapa de build.
2. (Opcional) Em **Storage**, conecte o **Upstash for Redis** para ligar o histórico de visitas.
3. Em **Settings > Environment Variables**, crie `OPENALEX_API_KEY` (chave gratuita do OpenAlex) e, se quiser, `CONTACT_EMAIL`. Depois faça **Redeploy**.

A chave fica só no servidor e nunca aparece no navegador. Não coloque chaves ou senhas neste repositório.
