/* Ask Mia — 20 Real Questions, Straight Answers (Interactive Q&A Hub + Smart App Router + FAQPage SEO) */
(function () {
  const QA_LIST = [
    {
      id: "local-ai-pc",
      cat: "local-ai",
      catLabel: "Local AI & PC",
      q: "What do I actually need to run a local AI on my own PC?",
      a: "Start simple: an NVIDIA RTX GPU with 8 GB VRAM runs fast 7B–8B chat models (Ollama / LM Studio) and SDXL images comfortably. With 16 GB VRAM (like an RTX 4060 Ti 16 GB or 5060 Ti 16 GB) + 32 GB system RAM + an NVMe SSD, you can run 14B–32B models, local voice cloning, and ComfyUI video workflows privately at 0 €/month.",
      links: [
        { label: "See Recommended Hardware →", href: "#gear", primary: true },
        { label: "Read Local AI Guides", href: "#tutorials" }
      ]
    },
    {
      id: "no-gpu-ai",
      cat: "local-ai",
      catLabel: "Local AI & PC",
      q: "Can I use AI and design tools if I don't have an expensive GPU?",
      a: "100% yes. All 15 of our Browser Studio Apps run directly inside your browser (0% GPU, no installs, no accounts needed). And when you want cloud GPU power for ComfyUI workflows, AI video, or studio voices, ComfyUI Cloud, Higgsfield, and ElevenLabs run cleanly in any browser.",
      links: [
        { label: "Explore 15 Free Studio Apps →", href: "#apps", primary: true },
        { label: "Try ComfyUI Cloud (Affiliate) →", href: "https://www.comfy.org?via=mia-ai" },
        { label: "Try ElevenLabs Voices (Affiliate)", href: "https://try.elevenlabs.io/u1p0xesps2eb" }
      ]
    },
    {
      id: "best-gpu-2026",
      cat: "local-ai",
      catLabel: "Local AI & PC",
      q: "What is the best-value GPU for local AI in 2026 without overspending?",
      a: "VRAM matters far more than raw gaming FPS. Look for 16 GB VRAM minimum: an RTX 5060 Ti 16 GB or RTX 4060 Ti 16 GB gives the best price-to-VRAM ratio for quiet home setups, while a used RTX 3090 (24 GB) is still the budget king if you want bigger LLMs and local video.",
      links: [
        { label: "Compare 16 GB RTX GPUs on Amazon (Affiliate) →", href: "https://www.amazon.com/s?k=RTX+4060+Ti+16GB+GPU&tag=miaaivirtual-20", primary: true },
        { label: "Try Cloud Video on Higgsfield (Affiliate)", href: "https://higgsfield.ai?fpr=pedro-9f5ec1" }
      ]
    },
    {
      id: "chatgpt-robot-fix",
      cat: "local-ai",
      catLabel: "Local AI & PC",
      q: "Why does my ChatGPT sound like a robot — and how do I fix it fast?",
      a: "Generic prompts trigger corporate buzzwords like 'delve', 'tapestry', and 'landscape'. Add this 1-line fix to the end of any prompt: \"Write like a smart, tired friend texting me. Short sentences. Zero buzzwords.\" You'll cut editing time in half immediately.",
      links: [
        { label: "See Prompt & Workflow Kits →", href: "#kits", primary: true },
        { label: "Watch Mia's Tutorials", href: "#tutorials" }
      ]
    },
    {
      id: "browser-privacy",
      cat: "local-ai",
      catLabel: "Local AI & PC",
      q: "Is my data private when I use your browser apps vs normal online tools?",
      a: "Yes. Most free online generators upload your CV, invoices, or logos to remote servers (and then lock your download behind a paywall). Mia's 15 Studio Apps render everything locally inside your own browser tab — your files never leave your device.",
      links: [
        { label: "Open Free Studio Apps →", href: "#apps", primary: true }
      ]
    },
    {
      id: "free-cv-ats",
      cat: "apps",
      catLabel: "Free Studio Apps",
      q: "How can I make a clean, ATS-friendly CV without hitting a paywall at download?",
      a: "Skip the 'free' resume sites that charge you €29 the moment you click Export. Use Mia's CV Studio to pick a crisp single- or two-column layout, keep your top third punchy for the 7-second recruiter scan, and download a clean PDF right in your browser.",
      links: [
        { label: "Open CV Studio Free →", href: "cv-studio.html", primary: true }
      ]
    },
    {
      id: "fast-invoice",
      cat: "apps",
      catLabel: "Free Studio Apps",
      q: "How do I create a professional freelance invoice in 60 seconds with no signup?",
      a: "Open Invoice Studio, drop in your logo, client details, line items, and tax/VAT rate. It calculates totals automatically and exports a print-ready PDF invoice on the spot — no accounting subscription required.",
      links: [
        { label: "Open Invoice Studio →", href: "invoice-studio.html", primary: true }
      ]
    },
    {
      id: "qr-never-expires",
      cat: "apps",
      catLabel: "Free Studio Apps",
      q: "How do I make a QR code that will NEVER expire or demand a monthly fee?",
      a: "Always use a static QR code (the real URL is encoded directly into the pattern, not a paid redirect link). Our QR Studio builds permanent, custom-colored QR codes with your logo in the center that work forever for free.",
      links: [
        { label: "Open QR Studio Free →", href: "qr-studio.html", primary: true }
      ]
    },
    {
      id: "link-in-bio-free",
      cat: "apps",
      catLabel: "Free Studio Apps",
      q: "How do I build a clean Link-in-Bio page without paying monthly fees?",
      a: "Use LinkBio Studio to customize your avatar, bio, theme, and social buttons, then export a standalone HTML page you can host free forever on GitHub Pages, Netlify, or Cloudflare Pages with zero third-party branding.",
      links: [
        { label: "Open LinkBio Studio →", href: "linkbio-studio.html", primary: true }
      ]
    },
    {
      id: "email-signature",
      cat: "apps",
      catLabel: "Free Studio Apps",
      q: "How do I design a clickable email signature that actually works in Gmail & Outlook?",
      a: "Image-only signatures get blocked or look blurry on phones. Signature Studio generates clean HTML table code with your photo, role, clickable social icons, and CTA button — just copy and paste directly into Gmail, Outlook, or Apple Mail settings.",
      links: [
        { label: "Open Signature Studio →", href: "signature-studio.html", primary: true }
      ]
    },
    {
      id: "certificates-menus-invites",
      cat: "apps",
      catLabel: "Free Studio Apps",
      q: "Can I design printable certificates, café menus, or party invites without Canva Pro?",
      a: "Yes — we built dedicated browser studios for each one so you don't waste an hour fighting generic templates. Pick your style, edit the text, and export print-ready or WhatsApp-ready files in under a minute.",
      links: [
        { label: "Certificate Studio →", href: "certificate-studio.html", primary: true },
        { label: "Menu Studio", href: "menu-studio.html" },
        { label: "Event Invite Studio", href: "event-invite-studio.html" }
      ]
    },
    {
      id: "youtube-thumbnails-pins",
      cat: "creators",
      catLabel: "Creators & Social",
      q: "How do I make click-worthy YouTube thumbnails, banners & Pinterest pins without Photoshop?",
      a: "Keep it to 3 visual elements max: one clear focal point, 2–4 huge high-contrast words, and clean spacing. Pin Studio handles vertical Pinterest/Reels graphics, while Social Banner Studio nails exact safe zones for YouTube, LinkedIn, and Twitch.",
      links: [
        { label: "Open Pin Studio →", href: "pin-studio.html", primary: true },
        { label: "Social Banner Studio", href: "social-banner-studio.html" }
      ]
    },
    {
      id: "linkedin-ig-carousels",
      cat: "creators",
      catLabel: "Creators & Social",
      q: "How do I make LinkedIn & Instagram carousels that people actually swipe to the end?",
      a: "Lead with a bold hook on Slide 1, put one single idea per slide with generous margins, and end with a save/comment prompt. Carousel Studio lets you build multi-slide decks with consistent typography and export every slide in one click.",
      links: [
        { label: "Open Carousel Studio →", href: "carousel-studio.html", primary: true }
      ]
    },
    {
      id: "music-visualizer",
      cat: "creators",
      catLabel: "Creators & Social",
      q: "How do I turn an MP3 or WAV track into a reactive YouTube audio visualizer?",
      a: "Drop your audio file and cover art into Mia's Music Visualizer Studio. Choose your reactive waveform/spectrum style, preview in real time, and record a smooth 16:9 or 9:16 video straight from your browser — zero After Effects needed.",
      links: [
        { label: "Open Audio Visualizer →", href: "visualizer.html", primary: true }
      ]
    },
    {
      id: "logo-and-mockups",
      cat: "creators",
      catLabel: "Creators & Social",
      q: "How do I create a minimalist brand logo and realistic device mockups for my project?",
      a: "Pair two tools: design a clean geometric or typographic mark in Logo Studio (SVG + PNG), then drop your screenshots or covers into Mockup Studio to frame them on phones, laptops, or tablets for landing pages and Gumroad covers.",
      links: [
        { label: "Open Logo Studio →", href: "logo-studio.html", primary: true },
        { label: "Open Mockup Studio", href: "mockup-studio.html" }
      ]
    },
    {
      id: "printables-coloring",
      cat: "creators",
      catLabel: "Creators & Social",
      q: "How do I make crisp printable coloring pages or activity sheets for kids or Etsy?",
      a: "Use Print Studio to format high-contrast, clean-line A4/US Letter pages with proper bleed/margins and instant print-ready PDF export — ideal for classroom packs, family printables, or digital shop bundles.",
      links: [
        { label: "Open Print Studio →", href: "print-studio.html", primary: true }
      ]
    },
    {
      id: "free-trial-trap",
      cat: "workflows",
      catLabel: "Smart Workflows",
      q: "How do I stop 'free trial' apps from quietly charging my card every month?",
      a: "Use the 30-second rule: the moment you start a 7-day trial, go straight into settings and cancel auto-renew — 95% of apps keep your full trial active until day 7 anyway. For everyday design and docs, switch to zero-subscription browser apps instead.",
      links: [
        { label: "Replace Paid Apps Free →", href: "#apps", primary: true }
      ]
    },
    {
      id: "zero-euro-stack",
      cat: "workflows",
      catLabel: "Smart Workflows",
      q: "What is the fastest 0 € stack to launch a side project or digital product?",
      a: "Build your visuals and PDFs in Mia's 15 Free Studio Apps, host your landing page free on GitHub Pages, sell digital files on Gumroad (0 €/month upfront), and grow organically with short vertical teaching clips. Zero monthly burn rate.",
      links: [
        { label: "Explore Free Studio Apps →", href: "#apps", primary: true },
        { label: "View Ready-Made Pro Kits", href: "#kits" }
      ]
    },
    {
      id: "incognito-myth",
      cat: "workflows",
      catLabel: "Smart Workflows",
      q: "Does Incognito Mode actually hide my browsing from websites or my network?",
      a: "No — Incognito only stops your own browser from saving local history and cookies after you close the window. Your ISP, workplace Wi-Fi, and the websites you log into can still see your activity. For real privacy, use tracker blocking, separate browser profiles, and local tools.",
      links: [
        { label: "Privacy & Focus Stack →", href: "#finder", primary: true },
        { label: "Read Mia's Guides", href: "#tutorials" }
      ]
    },
    {
      id: "free-vs-pro-pass",
      cat: "workflows",
      catLabel: "Smart Workflows",
      q: "Are all 15 Mia Studio Apps really free — and what does Pro Pass unlock?",
      a: "Every single one of the 15 apps is 100% free to use right now with no login and no credit card. If you want watermark-free HD exports, commercial presets, and all extra templates unlocked across all 15 apps at once, the optional Pro Pass supports the studio for less than a coffee a month.",
      links: [
        { label: "Try All 15 Free Apps →", href: "#apps", primary: true },
        { label: "See Kits & Pro Pass", href: "#kits" }
      ]
    }
  ];

  // Inject FAQPage JSON-LD for Google Rich Snippets
  try {
    const ld = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": QA_LIST.map((item) => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.a
        }
      }))
    };
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  } catch (e) { /* ignore */ }

  const listEl = document.getElementById("ask-mia-grid");
  const searchEl = document.getElementById("ask-mia-search");
  const countEl = document.getElementById("ask-mia-count");
  const pills = Array.from(document.querySelectorAll("[data-qa-cat]"));
  if (!listEl) return;

  let activeCat = "all";
  let query = "";

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render() {
    const q = query.trim().toLowerCase();
    const filtered = QA_LIST.filter((item) => {
      if (activeCat !== "all" && item.cat !== activeCat) return false;
      if (!q) return true;
      return (
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.catLabel.toLowerCase().includes(q)
      );
    });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${QA_LIST.length} Q&As`;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<div class="qa-empty">No matching question yet — try a shorter keyword like <strong>GPU</strong>, <strong>CV</strong>, <strong>QR</strong>, or <strong>free</strong>, or click the Mia chat orb below.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((item, idx) => {
      const openAttr = idx < 2 && !q && activeCat === "all" ? " open" : (q ? " open" : "");
      const linksHtml = (item.links || []).map((l) =>
        `<a class="${l.primary ? "qa-btn qa-btn-primary" : "qa-btn"}" href="${esc(l.href)}">${esc(l.label)}</a>`
      ).join("");
      return `
        <details class="qa-card"${openAttr}>
          <summary class="qa-summary">
            <span class="qa-cat-badge">${esc(item.catLabel)}</span>
            <span class="qa-q-text">“${esc(item.q)}”</span>
            <span class="qa-chevron" aria-hidden="true">+</span>
          </summary>
          <div class="qa-body">
            <div class="qa-answer-head">
              <img src="assets/mia-avatar.jpg" alt="Mia" class="qa-avatar" loading="lazy" />
              <span>Mia's straight answer</span>
            </div>
            <p class="qa-a-text">${esc(item.a)}</p>
            <div class="qa-actions">${linksHtml}</div>
          </div>
        </details>
      `;
    }).join("");
  }

  pills.forEach((btn) => {
    btn.addEventListener("click", () => {
      pills.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCat = btn.getAttribute("data-qa-cat") || "all";
      render();
    });
  });

  if (searchEl) {
    searchEl.addEventListener("input", () => {
      query = searchEl.value || "";
      render();
    });
  }

  render();
})();
