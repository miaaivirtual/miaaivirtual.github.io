#!/usr/bin/env node
/**
 * MIA FUTURE — Static SEO Guide Generator
 * Reads academy-data.js (45 bilingual tutorials) and generates:
 *   - 45 PT-PT static pages: pt/guias/<slug>/index.html
 *   - 45 EN static pages:    en/guides/<slug>/index.html
 *   - Updates sitemap.xml with lens.html + all 90 static guide URLs (idempotent)
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_ORIGIN = 'https://miafuture.com';
const UPDATED_ISO = '2026-12-08';
const UPDATED_PT = '08/12/2026';
const OG_IMAGE = `${SITE_ORIGIN}/assets/mia-hero.jpg`;
const ADSENSE_CLIENT = 'ca-pub-0441684522112180';

function loadAcademyData() {
  const dataPath = path.join(__dirname, 'academy-data.js');
  const code = fs.readFileSync(dataPath, 'utf8');
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'academy-data.js' });
  const categories = sandbox.ACADEMY_CATEGORIES || [];
  const tutorials = sandbox.ACADEMY_TUTORIALS || [];
  if (!tutorials.length) {
    throw new Error('No tutorials found in academy-data.js');
  }
  return { categories, tutorials };
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineCode(str) {
  return escHtml(str).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function badgeClass(badge) {
  if (badge === '50+ Friendly') return 'friendly';
  if (badge === 'Creator') return 'creator';
  return 'beginner';
}

function localizeBadge(badge, lang) {
  if (lang === 'pt') {
    if (badge === '50+ Friendly') return 'Amigo 50+';
    if (badge === 'Beginner') return 'Iniciante';
    if (badge === 'Creator') return 'Criador';
  }
  return badge;
}

/**
 * Produces a concise SEO meta description targeting 140–160 characters.
 */
function makeMetaDescription(summary, miaRule) {
  let text = String(summary || '').replace(/\s+/g, ' ').trim();
  if (text.length < 140 && miaRule) {
    const extra = String(miaRule).replace(/\s+/g, ' ').trim();
    text = `${text} ${extra}`;
  }
  if (text.length <= 160) return text;
  const cut = text.slice(0, 157);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = lastSpace > 120 ? cut.slice(0, lastSpace) : cut;
  return `${trimmed.replace(/[,:;—–-]+$/, '')}...`;
}

function safeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/');
}

function getRelatedGuides(guide, allTutorials) {
  const sameCat = allTutorials.filter((t) => t.cat === guide.cat && t.id !== guide.id);
  const idx = allTutorials.findIndex((t) => t.id === guide.id);
  if (sameCat.length <= 3) return sameCat;
  const picked = [];
  const start = idx % sameCat.length;
  for (let i = 0; i < 3; i++) {
    picked.push(sameCat[(start + i) % sameCat.length]);
  }
  return picked;
}

function renderScamShieldBlock(guide, lang, canonicalUrl) {
  if (guide.cat !== 'scam_shield') return '';
  const title = guide.title[lang];
  const shareText =
    lang === 'pt'
      ? `🛡️ Alerta útil para a família: ${title} — Leia este guia gratuito na MIA FUTURE: ${canonicalUrl}`
      : `🛡️ Helpful family safety guide: ${title} — Read this free guide on MIA FUTURE: ${canonicalUrl}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  if (lang === 'pt') {
    return `
      <section class="scam-cta-card" aria-labelledby="scam-cta-heading">
        <div class="scam-cta-top">
          <div>
            <span class="scam-kicker">🛡️ Escudo Anti-Burlas · 100% Privado</span>
            <h2 id="scam-cta-heading">Recebeu uma mensagem, SMS ou link suspeito?</h2>
            <p>Cole o texto no nosso Analisador Escudo Anti-Burlas gratuito. A análise corre localmente no seu navegador — nenhum dado pessoal sai do seu dispositivo.</p>
          </div>
          <div class="scam-cta-actions">
            <a class="v3-btn v3-btn-amber" href="../../../scam-shield.html">Abrir Escudo Anti-Burlas →</a>
            <a class="v3-btn btn-whatsapp" href="${escHtml(waHref)}" target="_blank" rel="noopener noreferrer">📲 Partilhar com a Família no WhatsApp</a>
          </div>
        </div>
        <div class="official-resources">
          <h3>🏛️ Recursos Oficiais de Confiança (Portugal)</h3>
          <ul>
            <li><a href="https://www.cncs.gov.pt/" target="_blank" rel="noopener noreferrer"><strong>CNCS — Centro Nacional de Cibersegurança</strong></a> (alertas e boas práticas em <code>cncs.gov.pt</code>)</li>
            <li><a href="https://www.policiajudiciaria.pt/" target="_blank" rel="noopener noreferrer"><strong>Polícia Judiciária (UNC3T)</strong></a> (combate ao cibercrime em <code>policiajudiciaria.pt</code>)</li>
            <li><a href="https://queixaselectronicas.mai.gov.pt/" target="_blank" rel="noopener noreferrer"><strong>Sistema de Queixas Eletrónicas (MAI)</strong></a> (registar denúncia online em <code>queixaselectronicas.mai.gov.pt</code>)</li>
          </ul>
        </div>
      </section>`;
  }

  return `
    <section class="scam-cta-card" aria-labelledby="scam-cta-heading">
      <div class="scam-cta-top">
        <div>
          <span class="scam-kicker">🛡️ Free Scam Shield · 100% Private</span>
          <h2 id="scam-cta-heading">Received a Suspicious SMS, Email, or Link?</h2>
          <p>Paste it into our free Scam Shield Analyzer. Everything runs locally in your browser — zero personal data ever leaves your device.</p>
        </div>
        <div class="scam-cta-actions">
          <a class="v3-btn v3-btn-amber" href="../../../scam-shield.html">Open Free Scam Shield →</a>
          <a class="v3-btn btn-whatsapp" href="${escHtml(waHref)}" target="_blank" rel="noopener noreferrer">📲 Share with Family on WhatsApp</a>
        </div>
      </div>
      <div class="official-resources">
        <h3>🏛️ Official Trusted Reporting Resources</h3>
        <ul>
          <li><a href="https://reportfraud.ftc.gov/" target="_blank" rel="noopener noreferrer"><strong>U.S. Federal Trade Commission (FTC)</strong></a> (report scams at <code>reportfraud.ftc.gov</code>)</li>
          <li><a href="https://www.ncsc.gov.uk/collection/phishing-scams" target="_blank" rel="noopener noreferrer"><strong>UK National Cyber Security Centre (NCSC)</strong></a> (phishing &amp; scam guidance at <code>ncsc.gov.uk</code>)</li>
        </ul>
      </div>
    </section>`;
}

function renderGuidePage(guide, lang, categories, allTutorials) {
  const isPt = lang === 'pt';
  const htmlLang = isPt ? 'pt-PT' : 'en';
  const slug = guide.id;
  const title = guide.title[lang];
  const summary = guide.summary[lang];
  const devilTrap = guide.devilTrap[lang];
  const angelTruth = guide.angelTruth[lang];
  const miaRule = guide.miaRule[lang];
  const catObj = categories.find((c) => c.id === guide.cat);
  const catName = catObj ? catObj.name[lang] : guide.cat;
  const catIcon = catObj ? catObj.icon : '✨';

  const ptUrl = `${SITE_ORIGIN}/pt/guias/${slug}/`;
  const enUrl = `${SITE_ORIGIN}/en/guides/${slug}/`;
  const canonicalUrl = isPt ? ptUrl : enUrl;
  const altRelUrl = isPt ? `../../../en/guides/${slug}/` : `../../../pt/guias/${slug}/`;

  const siteBrand = 'MIA FUTURE';
  const pageTitle = `${title} · ${siteBrand}`;
  const metaDesc = makeMetaDescription(summary, miaRule);
  const related = getRelatedGuides(guide, allTutorials);

  const labels = isPt
    ? {
        navHome: 'Início',
        navLens: 'A Lente',
        navScam: 'Escudo',
        navAcademy: 'Academia',
        navPrompts: 'Prompts',
        navApps: 'Apps',
        navCommunity: 'Comunidade',
        langSwitchTitle: 'Ler este guia em Inglês',
        langSwitchLabel: '🇬🇧 EN',
        langCurrentLabel: '🇵🇹 PT-PT',
        breadcrumbHome: 'MIA FUTURE',
        readTime: `${guide.readMin} min de leitura`,
        updated: `Atualizado em ${UPDATED_PT}`,
        devilHeading: '😈 Diabo Mia — A Armadilha',
        angelHeading: '😇 Anjo Mia — A Realidade Calma',
        miaRuleHeading: '✨ Regra de Ouro da Mia',
        stepsHeading: 'Guia Passo a Passo',
        checklistHeading: '✅ Checklist Prática',
        checklistSub: 'Marque cada ponto à medida que conclui os passos:',
        relatedHeading: 'Guias Relacionados nesta Categoria',
        readFull: 'Ler guia →',
        backToAcademy: '← Voltar a todos os 45 guias na MIA FUTURE',
        footerAbout: 'Sobre',
        footerPrivacy: 'Privacidade',
        footerTerms: 'Termos',
        footerContact: 'Contacto',
        footerSponsor: 'Patrocinar',
        footerCopy: '© 2026 MIA FUTURE · miafuture.com · Educação Digital Prática 100% Gratuita'
      }
    : {
        navHome: 'Home',
        navLens: 'Optical Lens',
        navScam: 'Scam Shield',
        navAcademy: 'Academy',
        navPrompts: 'Prompts',
        navApps: 'Apps',
        navCommunity: 'Community',
        langSwitchTitle: 'Read this guide in European Portuguese',
        langSwitchLabel: '🇵🇹 PT-PT',
        langCurrentLabel: '🇬🇧 EN',
        breadcrumbHome: 'MIA FUTURE',
        readTime: `${guide.readMin} min read`,
        updated: `Updated: ${UPDATED_ISO}`,
        devilHeading: '😈 Devil Mia — The Trap',
        angelHeading: '😇 Angel Mia — The Calm Truth',
        miaRuleHeading: '✨ Mia’s Golden Rule',
        stepsHeading: 'Step-by-Step Guide',
        checklistHeading: '✅ Action Checklist',
        checklistSub: 'Tick off each item as you complete the steps:',
        relatedHeading: 'Related Guides in This Category',
        readFull: 'Read guide →',
        backToAcademy: '← Back to all 45 guides on MIA FUTURE',
        footerAbout: 'About',
        footerPrivacy: 'Privacy',
        footerTerms: 'Terms',
        footerContact: 'Contact',
        footerSponsor: 'Sponsor',
        footerCopy: '© 2026 MIA FUTURE · miafuture.com · 100% Free Practical Tech, AI & Digital Safety Education'
      };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: title,
        description: metaDesc,
        inLanguage: htmlLang,
        articleSection: catName,
        datePublished: UPDATED_ISO,
        dateModified: UPDATED_ISO,
        image: [OG_IMAGE],
        author: {
          '@type': 'Organization',
          name: 'MIA FUTURE',
          url: `${SITE_ORIGIN}/`
        },
        publisher: {
          '@type': 'Organization',
          name: 'MIA FUTURE',
          url: `${SITE_ORIGIN}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_ORIGIN}/assets/mia-avatar.jpg`
          }
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: labels.breadcrumbHome,
            item: `${SITE_ORIGIN}/academy.html`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: catName,
            item: `${SITE_ORIGIN}/academy.html`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: title,
            item: canonicalUrl
          }
        ]
      }
    ]
  };

  const stepsHtml = guide.steps
    .map(
      (s, i) => `
        <li class="step-item">
          <div class="step-num" aria-hidden="true">${i + 1}</div>
          <div class="step-content">
            <h3>${escHtml(s.title[lang])}</h3>
            <p>${formatInlineCode(s.text[lang])}</p>
          </div>
        </li>`
    )
    .join('');

  const checklistHtml = guide.checklist
    .map(
      (item, i) => `
        <label class="check-row" for="chk-${slug}-${i}">
          <input type="checkbox" id="chk-${slug}-${i}" data-check-idx="${i}" />
          <span>${escHtml(item[lang])}</span>
        </label>`
    )
    .join('');

  const relatedHtml = related
    .map(
      (rel) => `
        <a class="related-card" href="../${escHtml(rel.id)}/">
          <span class="ac-badge ${badgeClass(rel.badge)}">${escHtml(localizeBadge(rel.badge, lang))}</span>
          <h3>${escHtml(rel.title[lang])}</h3>
          <p>${escHtml(rel.summary[lang])}</p>
          <span class="related-cta">${escHtml(labels.readFull)}</span>
        </a>`
    )
    .join('');

  const scamBlock = renderScamShieldBlock(guide, lang, canonicalUrl);

  return `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(pageTitle)}</title>
  <meta name="description" content="${escHtml(metaDesc)}" />
  <link rel="canonical" href="${escHtml(canonicalUrl)}" />
  <link rel="alternate" hreflang="pt-PT" href="${escHtml(ptUrl)}" />
  <link rel="alternate" hreflang="en" href="${escHtml(enUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${escHtml(enUrl)}" />

  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${escHtml(siteBrand)}" />
  <meta property="og:locale" content="${isPt ? 'pt_PT' : 'en_US'}" />
  <meta property="og:title" content="${escHtml(pageTitle)}" />
  <meta property="og:description" content="${escHtml(metaDesc)}" />
  <meta property="og:url" content="${escHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escHtml(OG_IMAGE)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escHtml(pageTitle)}" />
  <meta name="twitter:description" content="${escHtml(metaDesc)}" />
  <meta name="twitter:image" content="${escHtml(OG_IMAGE)}" />

  <link rel="icon" type="image/jpeg" href="../../../assets/mia-avatar.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=Bricolage+Grotesque:wght@500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../../../v3-store.css?v=20261210e" />
  <script src="../../../mia-future-fx.js?v=20261210e" defer></script>

  <script type="application/ld+json">
${safeJsonLd(jsonLd)}
  </script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>

  <style>
    .guide-wrap {
      max-width: 920px;
      margin: 0 auto;
      padding: 28px 20px 64px;
    }
    .lang-pill-nav {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: rgba(5, 8, 20, 0.85);
      border: 1px solid var(--border);
    }
    .lang-pill-current {
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: var(--cyan);
      color: #030612;
    }
    .lang-pill-link {
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      color: var(--text);
      transition: background .18s ease, color .18s ease;
    }
    .lang-pill-link:hover {
      background: rgba(34, 211, 238, 0.18);
      color: var(--cyan-bright);
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 13px;
      color: var(--muted);
      margin-bottom: 18px;
    }
    .breadcrumb a {
      color: var(--cyan);
      font-weight: 600;
    }
    .breadcrumb a:hover { text-decoration: underline; }
    .breadcrumb .sep { opacity: 0.55; }

    .guide-hero {
      background: linear-gradient(135deg, rgba(34, 211, 238, 0.09), rgba(168, 85, 247, 0.09));
      border: 1px solid var(--border-hi);
      border-radius: 24px;
      padding: 30px 28px;
      margin-bottom: 28px;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
    }
    .guide-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 16px;
    }
    .ac-cat-pill {
      font-size: 12px;
      font-weight: 700;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(34, 211, 238, 0.14);
      color: var(--cyan-bright);
      border: 1px solid rgba(34, 211, 238, 0.34);
    }
    .ac-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: .04em;
    }
    .ac-badge.friendly { background: rgba(52, 211, 153, 0.15); color: var(--green); border: 1px solid rgba(52, 211, 153, 0.35); }
    .ac-badge.beginner { background: rgba(251, 191, 36, 0.14); color: var(--amber); border: 1px solid rgba(251, 191, 36, 0.35); }
    .ac-badge.creator  { background: rgba(168, 85, 247, 0.16); color: #d8b4fe; border: 1px solid rgba(168, 85, 247, 0.35); }
    .meta-chip {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--muted);
    }

    .guide-title {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: clamp(26px, 4vw, 38px);
      line-height: 1.16;
      letter-spacing: -0.02em;
      color: var(--text);
      margin-bottom: 14px;
    }
    .guide-lead {
      font-size: 17px;
      line-height: 1.68;
      color: var(--text-soft);
    }

    .duo-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }
    .callout-box {
      border-radius: 18px;
      padding: 20px 22px;
      border: 1px solid var(--border);
    }
    .callout-box h2 {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 14.5px;
      letter-spacing: .04em;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    .callout-box p {
      font-size: 15.2px;
      line-height: 1.65;
      color: #e2e8f0;
    }
    .callout-devil {
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.38);
    }
    .callout-devil h2 { color: #fca5a5; }
    .callout-angel {
      background: rgba(52, 211, 153, 0.09);
      border-color: rgba(52, 211, 153, 0.38);
    }
    .callout-angel h2 { color: #6ee7b7; }
    .callout-mia {
      background: linear-gradient(135deg, rgba(34, 211, 238, 0.14), rgba(168, 85, 247, 0.14));
      border-color: rgba(34, 211, 238, 0.48);
      margin-bottom: 32px;
    }
    .callout-mia h2 { color: var(--cyan-bright); }

    .section-heading {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 22px;
      color: var(--text);
      margin-bottom: 16px;
    }
    .step-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 32px;
    }
    .step-item {
      display: grid;
      grid-template-columns: 40px 1fr;
      gap: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 18px 20px;
    }
    .step-num {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--cyan), var(--violet));
      color: #fff;
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-weight: 700;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .step-content h3 {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 17.5px;
      color: var(--text);
      margin-bottom: 6px;
    }
    .step-content p {
      color: var(--text-soft);
      font-size: 15.2px;
      line-height: 1.66;
    }
    code {
      background: rgba(34, 211, 238, 0.14);
      color: #bae6fd;
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 0.9em;
    }

    .check-box-card {
      background: rgba(12, 22, 44, 0.85);
      border: 1px solid rgba(52, 211, 153, 0.38);
      border-radius: 20px;
      padding: 22px 24px;
      margin-bottom: 32px;
    }
    .check-box-card h2 {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 19px;
      color: var(--green);
      margin-bottom: 6px;
    }
    .check-box-sub {
      font-size: 14px;
      color: var(--muted);
      margin-bottom: 14px;
    }
    .check-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 12px;
      cursor: pointer;
      transition: background .15s ease;
    }
    .check-row:hover { background: rgba(255, 255, 255, 0.04); }
    .check-row input[type="checkbox"] {
      width: 20px;
      height: 20px;
      margin-top: 2px;
      accent-color: var(--green);
      cursor: pointer;
      flex-shrink: 0;
    }
    .check-row span {
      font-size: 15.2px;
      color: #e2e8f0;
      line-height: 1.55;
    }
    .check-row input[type="checkbox"]:checked + span {
      color: var(--muted);
      text-decoration: line-through;
    }

    .scam-cta-card {
      background: linear-gradient(135deg, rgba(251, 191, 36, 0.12), rgba(239, 68, 68, 0.09));
      border: 1px solid rgba(251, 191, 36, 0.42);
      border-radius: 22px;
      padding: 24px;
      margin-bottom: 34px;
    }
    .scam-kicker {
      display: inline-block;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: .06em;
      color: var(--amber);
      margin-bottom: 6px;
    }
    .scam-cta-top h2 {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 21px;
      margin-bottom: 8px;
      color: var(--text);
    }
    .scam-cta-top p {
      color: var(--text-soft);
      font-size: 15px;
      line-height: 1.6;
      margin-bottom: 16px;
    }
    .scam-cta-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 20px;
    }
    .btn-whatsapp {
      background: rgba(37, 211, 102, 0.16);
      border: 1px solid rgba(37, 211, 102, 0.48);
      color: #bbf7d0;
    }
    .btn-whatsapp:hover {
      background: rgba(37, 211, 102, 0.28);
      color: #fff;
    }
    .official-resources {
      border-top: 1px solid rgba(251, 191, 36, 0.24);
      padding-top: 16px;
    }
    .official-resources h3 {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 15.5px;
      color: var(--text);
      margin-bottom: 10px;
    }
    .official-resources ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .official-resources li {
      font-size: 14.5px;
      color: var(--text-soft);
      line-height: 1.5;
    }
    .official-resources a {
      color: var(--cyan-bright);
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .related-section {
      margin-top: 12px;
      margin-bottom: 32px;
    }
    .related-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .related-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform .18s ease, border-color .18s ease;
    }
    .related-card:hover {
      transform: translateY(-3px);
      border-color: var(--border-hi);
    }
    .related-card h3 {
      font-family: 'Bricolage Grotesque', var(--font-display, sans-serif);
      font-size: 16px;
      line-height: 1.3;
      color: var(--text);
    }
    .related-card p {
      font-size: 13.5px;
      color: var(--muted);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .related-cta {
      margin-top: auto;
      padding-top: 8px;
      font-size: 13px;
      font-weight: 700;
      color: var(--cyan);
    }

    .back-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      padding-top: 20px;
      border-top: 1px solid var(--border);
    }
    .footer-links {
      display: flex;
      justify-content: center;
      gap: 18px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .footer-links a { color: var(--muted); font-weight: 600; }
    .footer-links a:hover { color: var(--cyan); }

    @media (max-width: 780px) {
      .duo-grid { grid-template-columns: 1fr; }
      .related-grid { grid-template-columns: 1fr; }
      .guide-hero { padding: 22px 18px; }
      .step-item { grid-template-columns: 1fr; gap: 10px; }
    }
  </style>
  <link rel="stylesheet" href="../../../mia-theme.css?v=20261210f" />
</head>
<body>
  <header class="v3-nav">
    <div class="v3-nav-inner">
      <a class="v3-brand" href="../../../index.html">
        <img src="../../../assets/mia-avatar.jpg" alt="Mia" width="34" height="34" />
        <span>${escHtml(siteBrand)}</span>
      </a>
      <nav class="v3-links" aria-label="Primary Navigation">
        <a href="../../../index.html">${escHtml(labels.navHome)}</a>
        <a href="../../../lens.html">${escHtml(labels.navLens)}</a>
        <a href="../../../scam-shield.html">${escHtml(labels.navScam)}</a>
        <a class="active" href="../../../academy.html">${escHtml(labels.navAcademy)}</a>
        <a href="../../../prompts.html">${escHtml(labels.navPrompts)}</a>
        <a href="../../../apps.html">${escHtml(labels.navApps)}</a>
        <a href="../../../community.html">${escHtml(labels.navCommunity)}</a>
      </nav>
      <div class="lang-pill-nav" role="navigation" aria-label="Language switch">
        <span class="lang-pill-current" aria-current="page">${escHtml(labels.langCurrentLabel)}</span>
        <a class="lang-pill-link" href="${escHtml(altRelUrl)}" hreflang="${isPt ? 'en' : 'pt-PT'}" title="${escHtml(labels.langSwitchTitle)}">${escHtml(labels.langSwitchLabel)}</a>
      </div>
    </div>
  </header>

  <main class="guide-wrap">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="../../../academy.html">${escHtml(labels.breadcrumbHome)}</a>
      <span class="sep" aria-hidden="true">›</span>
      <a href="../../../academy.html">${catIcon} ${escHtml(catName)}</a>
      <span class="sep" aria-hidden="true">›</span>
      <span aria-current="page">${escHtml(title)}</span>
    </nav>

    <article>
      <header class="guide-hero">
        <div class="guide-meta">
          <span class="ac-cat-pill">${catIcon} ${escHtml(catName)}</span>
          <span class="ac-badge ${badgeClass(guide.badge)}">${escHtml(localizeBadge(guide.badge, lang))}</span>
          <span class="meta-chip">⏱ ${escHtml(labels.readTime)}</span>
          <span class="meta-chip">📅 <time datetime="${UPDATED_ISO}">${escHtml(labels.updated)}</time></span>
        </div>
        <h1 class="guide-title">${escHtml(title)}</h1>
        <p class="guide-lead">${escHtml(summary)}</p>
      </header>

      <section class="duo-grid" aria-label="${isPt ? 'Diabo Mia vs Anjo Mia' : 'Devil Mia vs Angel Mia'}">
        <div class="callout-box callout-devil">
          <h2>${escHtml(labels.devilHeading)}</h2>
          <p>${formatInlineCode(devilTrap)}</p>
        </div>
        <div class="callout-box callout-angel">
          <h2>${escHtml(labels.angelHeading)}</h2>
          <p>${formatInlineCode(angelTruth)}</p>
        </div>
      </section>

      <section class="callout-box callout-mia" aria-label="${escHtml(labels.miaRuleHeading)}">
        <h2>${escHtml(labels.miaRuleHeading)}</h2>
        <p>${formatInlineCode(miaRule)}</p>
      </section>

      <section aria-labelledby="steps-heading">
        <h2 class="section-heading" id="steps-heading">${escHtml(labels.stepsHeading)}</h2>
        <ol class="step-list">${stepsHtml}
        </ol>
      </section>

      <section class="check-box-card" aria-labelledby="checklist-heading">
        <h2 id="checklist-heading">${escHtml(labels.checklistHeading)}</h2>
        <p class="check-box-sub">${escHtml(labels.checklistSub)}</p>
        ${checklistHtml}
      </section>
${scamBlock}
      <section class="related-section" aria-labelledby="related-heading">
        <h2 class="section-heading" id="related-heading">${escHtml(labels.relatedHeading)}</h2>
        <div class="related-grid">${relatedHtml}
        </div>
      </section>

      <div class="back-bar">
        <a class="v3-btn v3-btn-ghost" href="../../../academy.html">${escHtml(labels.backToAcademy)}</a>
        <a class="v3-btn v3-btn-primary" href="${escHtml(altRelUrl)}" hreflang="${isPt ? 'en' : 'pt-PT'}">${escHtml(labels.langSwitchLabel)} · ${escHtml(labels.langSwitchTitle)}</a>
      </div>
    </article>
  </main>

  <footer class="v3-footer">
    <div class="footer-links">
      <a href="../../../about.html">${escHtml(labels.footerAbout)}</a>
      <a href="../../../privacy.html">${escHtml(labels.footerPrivacy)}</a>
      <a href="../../../terms.html">${escHtml(labels.footerTerms)}</a>
      <a href="../../../contact.html">${escHtml(labels.footerContact)}</a>
      <a href="../../../sponsor.html">${escHtml(labels.footerSponsor)}</a>
    </div>
    <p>${escHtml(labels.footerCopy)}</p>
  </footer>
  <script src="../../../mia-follow.js?v=20261211a" defer></script>
</body>
</html>
`;
}

function updateSitemap(tutorials) {
  const sitemapPath = path.join(__dirname, 'sitemap.xml');
  const existing = fs.readFileSync(sitemapPath, 'utf8');

  // Remove any previously generated lens.html, /pt/guias/ or /en/guides/ <url> blocks to keep updates idempotent
  const cleaned = existing
    .replace(
      /\s*<url>\s*<loc>https:\/\/miafuture\.com\/lens\.html<\/loc>[\s\S]*?<\/url>/g,
      ''
    )
    .replace(
      /\s*<url>\s*<loc>https:\/\/miafuture\.com\/(?:pt\/guias|en\/guides)\/[^<]+<\/loc>[\s\S]*?<\/url>/g,
      ''
    );

  const guideEntries = [
    `  <url>\n    <loc>${SITE_ORIGIN}/lens.html</loc>\n    <lastmod>${UPDATED_ISO}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.95</priority>\n  </url>`
  ];
  for (const t of tutorials) {
    guideEntries.push(
      `  <url>\n    <loc>${SITE_ORIGIN}/pt/guias/${t.id}/</loc>\n    <lastmod>${UPDATED_ISO}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.85</priority>\n  </url>`
    );
    guideEntries.push(
      `  <url>\n    <loc>${SITE_ORIGIN}/en/guides/${t.id}/</loc>\n    <lastmod>${UPDATED_ISO}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.85</priority>\n  </url>`
    );
  }

  const closingTag = '</urlset>';
  const idx = cleaned.lastIndexOf(closingTag);
  if (idx === -1) {
    throw new Error('Invalid sitemap.xml: missing </urlset>');
  }

  const updated =
    cleaned.slice(0, idx).trimEnd() +
    '\n' +
    guideEntries.join('\n') +
    '\n' +
    closingTag +
    '\n';

  fs.writeFileSync(sitemapPath, updated, 'utf8');
  return guideEntries.length;
}

function updateAcademyNoscript(tutorials) {
  const academyPath = path.join(__dirname, 'academy.html');
  const html = fs.readFileSync(academyPath, 'utf8');
  const startMarker = '<!-- NOSCRIPT_GUIDES_START -->';
  const endMarker = '<!-- NOSCRIPT_GUIDES_END -->';
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return 0;
  }

  const listItems = tutorials
    .map(
      (g) =>
        `            <li><a href="/en/guides/${escHtml(g.id)}/">${escHtml(g.title.en)}</a> · <a href="/pt/guias/${escHtml(g.id)}/" hreflang="pt-PT">PT-PT: ${escHtml(g.title.pt)}</a></li>`
    )
    .join('\n');

  const updated =
    html.slice(0, startIdx + startMarker.length) +
    '\n' +
    listItems +
    '\n            ' +
    html.slice(endIdx);

  fs.writeFileSync(academyPath, updated, 'utf8');
  return tutorials.length;
}

function main() {
  const { categories, tutorials } = loadAcademyData();
  let ptCount = 0;
  let enCount = 0;

  for (const guide of tutorials) {
    const ptDir = path.join(__dirname, 'pt', 'guias', guide.id);
    const enDir = path.join(__dirname, 'en', 'guides', guide.id);
    fs.mkdirSync(ptDir, { recursive: true });
    fs.mkdirSync(enDir, { recursive: true });

    fs.writeFileSync(
      path.join(ptDir, 'index.html'),
      renderGuidePage(guide, 'pt', categories, tutorials),
      'utf8'
    );
    ptCount++;

    fs.writeFileSync(
      path.join(enDir, 'index.html'),
      renderGuidePage(guide, 'en', categories, tutorials),
      'utf8'
    );
    enCount++;
  }

  const addedToSitemap = updateSitemap(tutorials);
  const noscriptCount = updateAcademyNoscript(tutorials);
  console.log(
    `Generated ${ptCount} PT-PT guides + ${enCount} EN guides (${ptCount + enCount} total), updated sitemap.xml (${addedToSitemap} guide URLs), and synced ${noscriptCount} noscript links in academy.html.`
  );
}

main();
