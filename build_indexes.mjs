#!/usr/bin/env node
/**
 * MIA FUTURE — índices de secção: /pt/ , /pt/guias/ , /en/guides/  (t631u, 11/12/2026)
 * Lê academy-data.js e escreve 3 páginas de índice (com pesquisa) + acrescenta as 3 URLs ao sitemap.xml (idempotente).
 * Não toca em nenhuma outra página. Correr depois de build_guides.mjs: `node build_indexes.mjs`.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ORIGIN = 'https://miafuture.com';
const YT = 'https://www.youtube.com/@MiaFuture';
const TT = 'https://www.tiktok.com/@mia.ai.virtual';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function load() {
  const sb = {}; sb.window = sb; sb.globalThis = sb;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'academy-data.js'), 'utf8'), sb);
  return { cats: sb.ACADEMY_CATEGORIES || [], tut: sb.ACADEMY_TUTORIALS || [] };
}

const CSS = `
    .ix-card{background:rgba(15,19,32,.88);border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:20px}
    .sc-search{width:100%;max-width:520px;padding:12px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(5,8,20,.85);color:inherit;font:inherit;font-size:15px}
    .sc-note{font-size:12.5px;color:rgba(148,163,184,.9);line-height:1.5;margin-top:12px}
    .lang-pill-nav{display:inline-flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:rgba(5,8,20,.85);border:1px solid rgba(255,255,255,.14);margin-left:auto}
    .lang-pill-current{padding:5px 11px;border-radius:999px;font-size:12px;font-weight:800;background:#22d3ee;color:#030612}
    .lang-pill-link{padding:5px 11px;border-radius:999px;font-size:12px;font-weight:700;color:inherit;text-decoration:none}
    .lang-pill-link:hover{background:rgba(34,211,238,.18)}`;

const SEARCH_JS = `  <script>
  (function(){var i=document.getElementById('ix-q'),n=document.getElementById('ix-none');if(!i)return;
    function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');}
    i.addEventListener('input',function(){var q=norm(i.value).trim(),c=document.querySelectorAll('.v3-card[data-q]'),v=0;
      c.forEach(function(a){var ok=!q||q.split(/\\s+/).every(function(w){return a.getAttribute('data-q').indexOf(w)>-1;});a.style.display=ok?'':'none';if(ok)v++;});
      if(n)n.style.display=v?'none':'block';});})();
  </script>
`;

function page({ lang, title, desc, canon, altEn, altPt, rel, hrefOther, labelOther, heading, grad, sub, cardsHtml, search, none, nav, actions }) {
  const pt = lang === 'pt';
  return `<!DOCTYPE html>
<html lang="${pt ? 'pt-PT' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)} · MIA FUTURE</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${canon}" />
  <link rel="alternate" hreflang="en" href="${altEn}" />
  <link rel="alternate" hreflang="pt-PT" href="${altPt}" />
  <link rel="alternate" hreflang="x-default" href="${altEn}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="MIA FUTURE" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${canon}" />
  <meta property="og:image" content="${ORIGIN}/assets/mia-hero.jpg" />
  <link rel="icon" type="image/jpeg" href="${rel}assets/mia-avatar.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=Bricolage+Grotesque:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${rel}v3-store.css?v=20261210e" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0441684522112180" crossorigin="anonymous"></script>
  <style>${CSS}
  </style>
  <link rel="stylesheet" href="${rel}mia-theme.css?v=20261210f" />
</head>
<body>
  <header class="v3-nav">
    <div class="v3-nav-inner">
      <a class="v3-brand" href="${rel}index.html">
        <img src="${rel}assets/mia-avatar.jpg" alt="MIA FUTURE" />
        <span>MIA FUTURE</span>
      </a>
      <nav class="v3-links" aria-label="Primary Navigation">
        <a href="${rel}index.html">${pt ? 'Início' : 'Home'}</a>
        <a href="${rel}scam-shield.html">${pt ? 'Escudo' : 'Scam Shield'}</a>
        <a class="active" href="${rel}academy.html">${pt ? 'Academia' : 'Academy'}</a>
        <a href="${rel}apps.html">Apps</a>
        <a href="${rel}community.html">${pt ? 'Comunidade' : 'Community'}</a>
      </nav>
      <div class="lang-pill-nav" role="navigation" aria-label="Language switch">
        <span class="lang-pill-current" aria-current="page">${pt ? '🇵🇹 PT-PT' : '🇬🇧 EN'}</span>
        <a class="lang-pill-link" href="${hrefOther}" hreflang="${pt ? 'en' : 'pt-PT'}">${labelOther}</a>
      </div>
    </div>
  </header>

  <main class="v3-wrap">
    <section class="v3-banner">
      <div>
        <div class="v3-kicker">MIA FUTURE</div>
        <h1 class="v3-h1" style="font-size:clamp(28px,3.8vw,44px);">${heading} <span class="v3-grad">${grad}</span></h1>
        <p class="v3-sub" style="margin-top:10px;">${sub}</p>
        <div class="v3-actions">${actions}</div>
      </div>
      <div class="v3-banner-media">
        <img src="${rel}assets/mia-hero.jpg" alt="MIA FUTURE" />
      </div>
    </section>

    <section class="v3-sec" style="margin-top:28px;">
${search ? `      <input id="ix-q" class="sc-search" type="search" placeholder="${esc(search)}" aria-label="${esc(search)}" autocomplete="off" />
      <p id="ix-none" class="sc-note" style="display:none;">${esc(none)}</p>` : ''}
      <div class="v3-grid-3" style="margin-top:18px;">
${cardsHtml}
      </div>
    </section>
  </main>
${search ? SEARCH_JS : ''}
  <footer class="v3-footer">
    <div class="v3-footer-links">
      <a href="${rel}scam-shield.html">${pt ? 'Escudo' : 'Scam Shield'}</a>
      <a href="${rel}academy.html">${pt ? 'Academia' : 'Academy'}</a>
      <a href="${rel}calculators.html">${pt ? 'Calculadoras' : 'Calculators'}</a>
      <a href="${rel}pulse.html">${pt ? 'Pulse IA' : 'AI Pulse'}</a>
      <a href="${rel}privacy.html">${pt ? 'Privacidade' : 'Privacy Policy'}</a>
    </div>
    <p>&copy; 2026 MIA FUTURE &middot; miafuture.com</p>
  </footer>
  <script src="${rel}mia-future-fx.js?v=20261210e" defer></script>
  <script src="${rel}mia-follow.js?v=20261211a" defer></script>
</body>
</html>
`;
}

function guideCards(tut, cats, lang) {
  const pt = lang === 'pt';
  const cname = Object.fromEntries(cats.map((c) => [c.id, `${c.icon} ${c.name[lang]}`]));
  return tut.map((g) => {
    const href = pt ? `${g.id}/` : `${g.id}/`;
    const q = norm([g.title[lang], g.summary[lang], cname[g.cat] || ''].join(' '));
    return `        <a class="v3-card" href="${href}" data-q="${esc(q)}">
          <div class="v3-card-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:12px;color:#93c5fd;font-weight:700;">${esc(cname[g.cat] || '')}</span><span style="font-size:12px;color:rgba(148,163,184,.85);">⏱ ${g.readMin || 5} min</span></div>
            <h3>${esc(g.title[lang])}</h3>
            <p>${esc(g.summary[lang])}</p>
            <div class="v3-card-foot"><span></span><span class="v3-link-arrow">${pt ? 'Ler guia' : 'Read guide'} &rarr;</span></div>
          </div>
        </a>`;
  }).join('\n');
}

function main() {
  const { cats, tut } = load();
  const out = [];
  // /en/guides/
  out.push(['en/guides/index.html', page({
    lang: 'en', title: 'Free AI & Digital Safety Guides', desc: `${tut.length} free step-by-step guides on scams, everyday tech, AI tools and creator workflows, by MIA FUTURE.`,
    canon: `${ORIGIN}/en/guides/`, altEn: `${ORIGIN}/en/guides/`, altPt: `${ORIGIN}/pt/guias/`, rel: '../../', hrefOther: '../../pt/guias/', labelOther: '🇵🇹 PT-PT',
    heading: 'Free', grad: 'Guides', sub: `${tut.length} practical, step-by-step guides on scam protection, everyday tech, AI tools and creator workflows. Free, no sign-up.`,
    cardsHtml: guideCards(tut, cats, 'en'), search: 'Search guides (e.g. scam, WhatsApp, Claude, backup)…', none: 'No guide matches your search.',
    actions: `<a class="v3-btn v3-btn-primary" href="../../academy.html">Open the interactive Academy &rarr;</a><a class="v3-btn v3-btn-ghost" href="../../scams/index.html">Scam Alerts</a>`,
  })]);
  // /pt/guias/
  out.push(['pt/guias/index.html', page({
    lang: 'pt', title: 'Guias grátis de IA e Segurança Digital', desc: `${tut.length} guias grátis, passo a passo, sobre burlas, tecnologia do dia a dia, ferramentas de IA e criação de conteúdo, da MIA FUTURE.`,
    canon: `${ORIGIN}/pt/guias/`, altEn: `${ORIGIN}/en/guides/`, altPt: `${ORIGIN}/pt/guias/`, rel: '../../', hrefOther: '../../en/guides/', labelOther: '🇬🇧 EN',
    heading: 'Guias', grad: 'grátis', sub: `${tut.length} guias práticos, passo a passo, sobre proteção contra burlas, tecnologia do dia a dia, ferramentas de IA e criação de conteúdo. Grátis e sem registo.`,
    cardsHtml: guideCards(tut, cats, 'pt'), search: 'Pesquisar guias (ex.: burla, WhatsApp, Claude, cópia de segurança)…', none: 'Nenhum guia corresponde à pesquisa.',
    actions: `<a class="v3-btn v3-btn-primary" href="../../academy.html">Abrir a Academia interativa &rarr;</a><a class="v3-btn v3-btn-ghost" href="../burlas/">Alertas de burlas</a>`,
  })]);
  // /pt/
  const hub = [
    ['🛡️', 'Guias', 'Todos os guias passo a passo, em português de Portugal.', 'guias/', 'guias guias passo a passo seguranca burlas tecnologia ia'],
    ['🚨', 'Alertas de burlas', 'A burla do dia, com sinais de alarme e onde denunciar.', 'burlas/', 'burlas alertas burla do dia sms mb way banco'],
    ['🔎', 'Escudo Anti-Burlas', 'Cole uma mensagem suspeita e veja os sinais de alarme.', '../scam-shield.html', 'escudo anti burlas analisar mensagem sms'],
    ['🎓', 'Academia', 'A biblioteca interativa de guias, com filtros e pesquisa.', '../academy.html', 'academia guias biblioteca'],
    ['🧮', 'Calculadoras', 'Ferramentas grátis para decidir com números.', '../calculators.html', 'calculadoras ferramentas'],
    ['📡', 'Pulse de IA e Tecnologia', 'O que está a mexer no mundo da IA e da tecnologia.', '../pulse.html', 'pulse ia tecnologia noticias'],
  ];
  const hubCards = hub.map(([ic, t, d, h, q]) => `        <a class="v3-card" href="${h}" data-q="${esc(norm(q))}">
          <div class="v3-card-body">
            <div style="font-size:26px;">${ic}</div>
            <h3>${esc(t)}</h3>
            <p>${esc(d)}</p>
            <div class="v3-card-foot"><span></span><span class="v3-link-arrow">Abrir &rarr;</span></div>
          </div>
        </a>`).join('\n');
  out.push(['pt/index.html', page({
    lang: 'pt', title: 'MIA FUTURE em português', desc: 'Guias grátis, alertas de burlas e ferramentas de IA em português de Portugal, pela MIA FUTURE.',
    canon: `${ORIGIN}/pt/`, altEn: `${ORIGIN}/`, altPt: `${ORIGIN}/pt/`, rel: '../', hrefOther: '../index.html', labelOther: '🇬🇧 EN',
    heading: 'MIA FUTURE', grad: 'em português', sub: 'Guias grátis, alertas de burlas e ferramentas de IA em português de Portugal. Sem registo, sem enganos.',
    cardsHtml: hubCards, search: '', none: '',
    actions: `<a class="v3-btn v3-btn-primary" href="guias/">Ver os guias &rarr;</a><a class="v3-btn v3-btn-ghost" href="burlas/">Alertas de burlas</a>`,
  })]);

  for (const [rel, html] of out) {
    const p = path.join(__dirname, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, html, 'utf8');
  }
  // sitemap (idempotente; preserva o fim de linha do ficheiro)
  const sp = path.join(__dirname, 'sitemap.xml');
  const raw = fs.readFileSync(sp, 'utf8');
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  let txt = raw.replace(/\r\n/g, '\n');
  let add = '';
  for (const u of [`${ORIGIN}/pt/`, `${ORIGIN}/pt/guias/`, `${ORIGIN}/en/guides/`]) {
    if (!txt.includes(`<loc>${u}</loc>`)) add += `  <url>\n    <loc>${u}</loc>\n    <lastmod>2026-12-11</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  }
  if (add) { txt = txt.replace('</urlset>', add + '</urlset>'); fs.writeFileSync(sp, txt.replace(/\n/g, nl), 'utf8'); }
  console.log(`Escritos ${out.length} índices; sitemap +${add ? add.split('<url>').length - 1 : 0} URLs.`);
}
main();
