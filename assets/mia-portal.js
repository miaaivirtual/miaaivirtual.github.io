/* ==========================================================================
 * MIA FUTURE V4 · UNIFIED NAVIGATION, GLOBAL INSTANT SEARCH & PROGRESS BAR
 * Automatically renders or upgrades legacy headers so 100% of pages match.
 * ========================================================================== */
(function () {
  const SEARCH_INDEX = [
    // Game series
    { t: "The Game Series: we are building a game with AI", d: "Episodes 1 to 3, Shorts and how we build it: Godot 4, Blender and AI", u: "/game/", c: "Game Series" },
    { t: "Help name the game", d: "Our Viking game has no title yet. Leave your suggestion on Episode 3", u: "/game/#name-the-game", c: "Game Series" },
    { t: "Play Ep. 1 Browser Prototype (Archive)", d: "The browser build from the start of the series", u: "/play/", c: "Archive" },

    // Gaming Department
    { t: "Gaming Hub Overview — All Blockbuster Guides & Freebies", d: "GTA 6, Elden Ring, Warzone, Fortnite, Marvel Rivals, Minecraft & weekly €0 drops", u: "/gaming/", c: "Gaming" },
    { t: "GTA 6 Complete Survival Guide: Cars, Weapons, Money & Police Heat", d: "Moses' Car Shop, Pay 'N' Spray trackers, car trunk armory, Ammu-Nation lockers & fuel", u: "/gaming/gta-6.html", c: "GTA 6" },
    { t: "Elden Ring, Path of Exile 2 & Cyberpunk 2077 Mastery Guide", d: "Early rune & Bell Bearing routes, PoE 2 resistance caps, Cyberpunk 2.x builds & BG3", u: "/gaming/rpg-guides.html", c: "RPGs" },
    { t: "Warzone, Marvel Rivals & Fortnite Competitive Settings & Free Skins", d: "Footstep audio isolation, zero-blur FOV settings, Rivals team-ups & official free skins", u: "/gaming/competitive-shooters.html", c: "Shooters" },
    { t: "Minecraft & Sandbox Survival Blueprint: Trading Halls & Mods", d: "Day-1 iron farm, villager Mending hall, Sodium/Iris shader setup & chunk-border tricks", u: "/gaming/minecraft-sandbox.html", c: "Minecraft" },
    { t: "Weekly €0 Free Games & Official Twitch Drops Radar", d: "Epic Thursday 16:00 UTC schedule, Steam 100%-off tracker & Prime keys", u: "/gaming/free-games-radar.html", c: "Free Games" },

    // Prompt Studio (4 Dedicated Areas)
    { t: "Prompt Studio Hub — 44+ Copy-Paste Prompts (Bad vs Pro)", d: "Browse Image, Video, App/Coding & Everyday Work prompt libraries", u: "/prompts/", c: "Prompts" },
    { t: "AI Image Prompts (12 Copy-Paste Formulas: Midjourney, Flux, ChatGPT)", d: "Portraits, supercars, architecture, product shots, dark fantasy & sci-fi lighting", u: "/prompts/image-prompts.html", c: "Image Prompts" },
    { t: "AI Video Prompts (12 Camera & Motion Formulas: Veo, Flow, Runway, Kling)", d: "Tracking shots, FPV drone, dolly zoom, rain physics & documentary lighting", u: "/prompts/video-prompts.html", c: "Video Prompts" },
    { t: "Coding & App Builder Prompts (10 Formulas: Claude, Cursor, ChatGPT)", d: "Build full web apps, debug stack traces in 1 shot, refactor & audit security", u: "/prompts/apps-coding-prompts.html", c: "App Prompts" },
    { t: "Everyday Work, Contracts & Life Trick Prompts (10 Formulas)", d: "Scan contracts for hidden traps, negotiate bills, summarize PDFs & plan travel", u: "/prompts/everyday-tricks-prompts.html", c: "Work Prompts" },

    // AI, Apps & Tech Tricks
    { t: "AI, Free Software & Tech Tricks Hub", d: "Model comparisons, €0 creator software replacements, OS shortcuts & 20 browser tools", u: "/ai/", c: "AI & Tech" },
    { t: "Claude vs ChatGPT vs Gemini (2026 Honest Task-by-Task Comparison)", d: "Which model wins for coding, writing, long PDFs, video analysis & free tiers", u: "/ai/model-comparison-2026.html", c: "AI Models" },
    { t: "The €0 Free Creator & Productivity Software Stack", d: "DaVinci Resolve, Photopea, OBS, Bitwarden, Inkscape & MIACUT browser editor", u: "/ai/free-software-stack.html", c: "Free Apps" },
    { t: "25 Essential Phone, PC & Privacy Tricks Everyone Should Know", d: "Clipboard history, DNS ad-blocking, Wi-Fi QR sharing, EXIF privacy & travel hacks", u: "/ai/everyday-tech-tricks.html", c: "Tech Tricks" },
    { t: "20 Free Browser Studio Apps (MIACUT Video Editor, QR, PDF, Calculators)", d: "100% free local browser studios with zero watermark and zero login", u: "/apps.html", c: "Studio Tools" },
    { t: "49 Step-by-Step AI & Digital Safety Guides (English Archive)", d: "Complete library of practical tutorials on scams, passwords, 2FA & AI tools", u: "/en/guides/", c: "Guides EN" },
    { t: "49 Guias Passo a Passo de IA e Segurança Digital (Português)", d: "Biblioteca completa em PT-PT sobre burlas MB Way, WhatsApp, passwords e IA", u: "/pt/guias/", c: "Guias PT" },

    // True Tech Cases & Security
    { t: "Dark Tech Files — Real AI Crime & Police Forensics Investigations", d: "5 documented cases where AI, deepfakes, wearables & satellites changed investigations", u: "/en/cases/", c: "True Cases" },
    { t: "60-Second Interactive Deepfake & Voice-Clone Survival Quiz", d: "Test your instincts across 6 realistic scam scenarios modeled on real police cases", u: "/en/cases/scam-test.html", c: "Quiz" },
    { t: "Case #01: The $25M Hong Kong Deepfake Zoom Call Heist", d: "How attackers cloned an entire executive team live on video and 5 protocols that stop it", u: "/en/cases/hong-kong-25m-deepfake-zoom-heist.html", c: "Case #01" },
    { t: "Case #02: How Smartwatch Heartbeat Telemetry Exposes False Alibis", d: "How forensic analysts correlate heart-rate spikes, step logs & Bluetooth handoffs", u: "/en/cases/smartwatch-heartbeat-forensics-alibi.html", c: "Case #02" },
    { t: "Case #03: How Google Maps & Satellite Imagery Solved a 22-Year Cold Case", d: "From a submerged Florida vehicle to a Street View Mafia arrest in Spain", u: "/en/cases/google-maps-satellite-cold-case.html", c: "Case #03" },
    { t: "Case #04: The 3-Second AI Voice Clone Extortion Hoax & Safe-Word Rule", d: "Why ears fail over mobile codecs and the 3-step family defense protocol", u: "/en/cases/ai-voice-cloning-3-second-scam-forensics.html", c: "Case #04" },
    { t: "Case #05: Investigative Genetic Genealogy & the 40-Year Cold Case", d: "How SNP DNA profiles and computational family trees caught the Golden State Killer", u: "/en/cases/genetic-genealogy-ai-golden-state-killer.html", c: "Case #05" },
    { t: "Scam Shield — Local SMS, WhatsApp & Link Analyzer (Zero Upload)", d: "Paste any suspicious text or link to inspect scam red flags privately in your browser", u: "/scam-shield.html", c: "Safety Tool" }
  ];

  const path = location.pathname;
  const activeDept =
    path.startsWith("/game/") ? "game" :
    path.startsWith("/gaming") ? "gaming" :
    path.startsWith("/prompts") ? "prompts" :
    (path.startsWith("/ai") || path.startsWith("/en/guides") || path.startsWith("/pt/guias") || path === "/apps.html" || path === "/calculators.html") ? "ai" :
    path.startsWith("/en/cases") ? "cases" :
    path === "/" || path === "/index.html" ? "home" : "";

  const HEADER_HTML = `
  <div id="mp-progress"></div>
  <header class="mp-header" id="mp-site-header">
    <div class="mp-nav-bar">
      <a class="mp-brand" href="/">
        <img src="/assets/mia-avatar.jpg" alt="MIA FUTURE" />
        <span>MIA FUTURE<small class="mp-brand-sub">GAME SERIES · 3D LAB · TOOLS</small></span>
      </a>

      <nav class="mp-menu" aria-label="Main Portal Navigation">
        <div class="mp-item">
          <a class="mp-link ${activeDept==='game'?'active':''}" href="/game/">Game Series <span class="mp-caret">▾</span></a>
          <div class="mp-drop">
            <a href="/game/"><strong>The Game Series</strong><span>Episodes, Shorts and how we build it</span></a>
            <a href="/game/#name-the-game"><strong>Help name the game</strong><span>Suggest a title on Episode 3</span></a>
            <a href="/#dept-lab"><strong>3D Lab</strong><span>Pure-code 3D in Blender</span></a>
            <a href="/play/"><strong>Play Ep. 1 Browser Prototype (Archive)</strong><span>The build from the start of the series</span></a>
          </div>
        </div>

        <div class="mp-item">
          <a class="mp-link ${activeDept==='gaming'?'active':''}" href="/gaming/">Gaming <span class="mp-caret">▾</span></a>
          <div class="mp-drop">
            <a href="/gaming/"><strong>Gaming Hub Overview</strong><span>All blockbuster game guides &amp; weekly freebies</span></a>
            <a href="/gaming/gta-6.html"><strong>GTA 6 Complete Survival Guide</strong><span>Keep cars, trunk weapon armory, K-9 heat &amp; cash</span></a>
            <a href="/gaming/rpg-guides.html"><strong>Elden Ring, PoE 2 &amp; Cyberpunk</strong><span>Fast progression, builds &amp; resistance caps</span></a>
            <a href="/gaming/competitive-shooters.html"><strong>Warzone, Marvel Rivals &amp; Fortnite</strong><span>Pro audio/FOV settings &amp; official free skins</span></a>
            <a href="/gaming/minecraft-sandbox.html"><strong>Minecraft &amp; Sandbox Mastery</strong><span>Trading halls, performance shaders &amp; redstone</span></a>
            <a href="/gaming/free-games-radar.html"><strong>Weekly €0 Free Games Radar</strong><span>Epic Thursday, Steam 100%-off &amp; Twitch Drops</span></a>
          </div>
        </div>

        <div class="mp-item">
          <a class="mp-link ${activeDept==='prompts'?'active':''}" href="/prompts/">Prompts <span class="mp-caret">▾</span></a>
          <div class="mp-drop">
            <a href="/prompts/"><strong>Prompt Studio (44+ Copy-Paste)</strong><span>Bad vs Pro formulas across all 4 departments</span></a>
            <a href="/prompts/image-prompts.html"><strong>AI Image Prompts (12)</strong><span>Midjourney, Flux &amp; ChatGPT cinema lighting</span></a>
            <a href="/prompts/video-prompts.html"><strong>AI Video Prompts (12)</strong><span>Veo, Google Flow, Runway &amp; Kling camera motion</span></a>
            <a href="/prompts/apps-coding-prompts.html"><strong>Apps &amp; Coding Prompts (10)</strong><span>Build web apps, debug &amp; automate with Claude/GPT</span></a>
            <a href="/prompts/everyday-tricks-prompts.html"><strong>Daily Work &amp; Trick Prompts (10)</strong><span>Contracts, negotiations, study &amp; productivity</span></a>
          </div>
        </div>

        <div class="mp-item">
          <a class="mp-link ${activeDept==='ai'?'active':''}" href="/ai/">AI &amp; Apps <span class="mp-caret">▾</span></a>
          <div class="mp-drop">
            <a href="/ai/"><strong>AI, Apps &amp; Tech Tricks Hub</strong><span>Honest comparisons, €0 apps &amp; OS shortcuts</span></a>
            <a href="/ai/model-comparison-2026.html"><strong>Claude vs ChatGPT vs Gemini</strong><span>2026 task-by-task winner matrix &amp; limits</span></a>
            <a href="/ai/free-software-stack.html"><strong>The €0 Free Creator Stack</strong><span>Free software for paid subscriptions</span></a>
            <a href="/ai/everyday-tech-tricks.html"><strong>25 Phone, PC &amp; Privacy Tricks</strong><span>Hidden Windows, Mac, iOS &amp; Wi-Fi shortcuts</span></a>
            <a href="/apps.html"><strong>20 Free Browser Studio Apps</strong><span>MIACUT video editor, QR, PDF &amp; calculators</span></a>
            <a href="/en/guides/"><strong>49 Step-by-Step Guides (EN / PT)</strong><span>Full practical archive in English &amp; Portuguese</span></a>
          </div>
        </div>

        <div class="mp-item">
          <a class="mp-link ${activeDept==='cases'?'active':''}" href="/en/cases/">True Cases <span class="mp-caret">▾</span></a>
          <div class="mp-drop">
            <a href="/en/cases/"><strong>Dark Tech Files (All 5 Dossiers)</strong><span>Real police investigations &amp; AI crime forensics</span></a>
            <a href="/en/cases/scam-test.html"><strong>60s Deepfake Survival Quiz</strong><span>Interactive test: would you spot a 2026 AI scam?</span></a>
            <a href="/en/cases/hong-kong-25m-deepfake-zoom-heist.html"><strong>Case #01 · $25M Fake Zoom Call</strong><span>Multi-person executive deepfake heist</span></a>
            <a href="/en/cases/smartwatch-heartbeat-forensics-alibi.html"><strong>Case #02 · Smartwatch Alibi</strong><span>How wearable heart-rate logs solved timelines</span></a>
            <a href="/en/cases/google-maps-satellite-cold-case.html"><strong>Case #03 · Satellite Cold Case</strong><span>22-year mystery solved from Google Earth</span></a>
          </div>
        </div>
      </nav>

      <div class="mp-actions">
        <button class="mp-search-btn" id="mp-open-search" type="button" aria-label="Search site">
          <span>🔍</span><span class="mp-search-lbl">Search</span><span class="mp-kbd">Ctrl K</span>
        </button>
        <a class="mp-shield-btn" href="/scam-shield.html" aria-label="Scam Shield"><span>🛡️</span><span class="mp-shield-lbl">Scam Shield</span></a>
        <button class="mp-burger" id="mp-burger" type="button" aria-label="Open menu">☰</button>
      </div>
    </div>

    <nav class="mp-mob-tabs" aria-label="Quick Mobile Sections">
      <a href="/" class="${activeDept==='home'?'active':''}">Home</a>
      <a href="/game/" class="${activeDept==='game'?'active':''}">Game Series</a>
      <a href="/gaming/" class="${activeDept==='gaming'?'active':''}">Gaming</a>
      <a href="/prompts/" class="${activeDept==='prompts'?'active':''}">Prompts (44)</a>
      <a href="/ai/" class="${activeDept==='ai'?'active':''}">AI &amp; Apps</a>
      <a href="/en/cases/" class="${activeDept==='cases'?'active':''}">True Cases</a>
      <a href="/scam-shield.html" class="${path==='/scam-shield.html'?'active':''}">Scam Shield</a>
    </nav>

    <div class="mp-drawer" id="mp-drawer">
      <div class="mp-drawer-group">
        <div class="mp-drawer-title">The Game Series</div>
        <a href="/game/">Episodes &amp; Shorts</a>
        <a href="/game/#name-the-game">Help name the game</a>
        <a href="/#dept-lab">3D Lab</a>
        <a href="/play/">Play Ep. 1 Browser Prototype (Archive)</a>
      </div>
      <div class="mp-drawer-group">
        <div class="mp-drawer-title">Gaming</div>
        <a href="/gaming/">Gaming Hub Overview</a>
        <a href="/gaming/gta-6.html">GTA 6 Complete Survival Guide</a>
        <a href="/gaming/rpg-guides.html">Elden Ring, PoE 2 &amp; Cyberpunk</a>
        <a href="/gaming/competitive-shooters.html">Warzone, Marvel Rivals &amp; Fortnite</a>
        <a href="/gaming/minecraft-sandbox.html">Minecraft &amp; Sandbox Mastery</a>
        <a href="/gaming/free-games-radar.html">Weekly €0 Free Games Radar</a>
      </div>
      <div class="mp-drawer-group">
        <div class="mp-drawer-title">Prompt Studio (44+ Copy-Paste)</div>
        <a href="/prompts/">Prompt Studio Overview</a>
        <a href="/prompts/image-prompts.html">AI Image Prompts</a>
        <a href="/prompts/video-prompts.html">AI Video Prompts</a>
        <a href="/prompts/apps-coding-prompts.html">Apps &amp; Coding Prompts</a>
        <a href="/prompts/everyday-tricks-prompts.html">Daily Work &amp; Trick Prompts</a>
      </div>
      <div class="mp-drawer-group">
        <div class="mp-drawer-title">AI, Apps &amp; Security</div>
        <a href="/ai/">AI &amp; Apps Hub</a>
        <a href="/ai/model-comparison-2026.html">Claude vs ChatGPT vs Gemini (2026)</a>
        <a href="/ai/free-software-stack.html">€0 Free Creator Software Stack</a>
        <a href="/ai/everyday-tech-tricks.html">25 Phone, PC &amp; Privacy Tricks</a>
        <a href="/en/cases/">Dark Tech Files (Real Police Cases)</a>
        <a href="/en/cases/scam-test.html">60s Deepfake Survival Quiz</a>
        <a href="/scam-shield.html">Scam Shield Checker</a>
        <a href="/en/guides/">49 Guides (EN)</a>
        <a href="/pt/guias/">49 Guias (PT-PT)</a>
      </div>
    </div>
  </header>

  <div class="mp-modal-bg" id="mp-modal-bg" role="dialog" aria-modal="true" aria-label="Search MIA FUTURE">
    <div class="mp-modal">
      <div class="mp-modal-top">
        <span>🔍</span>
        <input id="mp-search-input" type="search" placeholder="Search games (GTA 6, Elden Ring), prompts (Veo, coding), AI comparisons, cases..." autocomplete="off" />
        <button class="mp-btn sm ghost" id="mp-close-search" type="button">Esc</button>
      </div>
      <div class="mp-modal-list" id="mp-search-results"></div>
    </div>
  </div>`;

  const FOOTER_HTML = `
  <footer class="mp-footer">
    <div class="mp-wrap">
      <div class="mp-foot-grid">
        <div class="mp-foot-col">
          <a class="mp-brand" href="/" style="margin-bottom:12px">
            <img src="/assets/mia-avatar.jpg" alt="MIA FUTURE" />
            <span>MIA FUTURE</span>
          </a>
          <p style="margin:10px 0 0;font-size:13.3px;line-height:1.6">A game built with AI, shown episode by episode. Alongside it: a 3D lab, free tools, guides and prompts.</p>
          <p style="margin:12px 0 0;font-size:13.3px"><a style="display:inline-block;margin-right:14px" href="https://www.youtube.com/@MiaFuture" target="_blank" rel="noopener">YouTube</a><a style="display:inline-block;margin-right:14px" href="https://www.tiktok.com/@mia.ai.virtual" target="_blank" rel="noopener">TikTok</a><a style="display:inline-block;margin-right:14px" href="https://www.instagram.com/miaaivirtual/" target="_blank" rel="noopener">Instagram</a><a style="display:inline-block" href="https://www.facebook.com/profile.php?id=61596396883471" target="_blank" rel="noopener">Facebook</a></p>
        </div>
        <div class="mp-foot-col">
          <h4>Game Series</h4>
          <a href="/game/">All episodes</a>
          <a href="/game/#name-the-game">Help name the game</a>
          <a href="/play/">Ep. 1 prototype (archive)</a>
        </div>
        <div class="mp-foot-col">
          <h4>Gaming</h4>
          <a href="/gaming/gta-6.html">GTA 6 Survival Guide</a>
          <a href="/gaming/rpg-guides.html">Elden Ring &amp; PoE 2</a>
          <a href="/gaming/competitive-shooters.html">Warzone &amp; Rivals</a>
          <a href="/gaming/minecraft-sandbox.html">Minecraft Mastery</a>
          <a href="/gaming/free-games-radar.html">Weekly Free Games</a>
        </div>
        <div class="mp-foot-col">
          <h4>Prompt Studio</h4>
          <a href="/prompts/image-prompts.html">Image Prompts</a>
          <a href="/prompts/video-prompts.html">Video Prompts (Veo)</a>
          <a href="/prompts/apps-coding-prompts.html">Apps &amp; Coding</a>
          <a href="/prompts/everyday-tricks-prompts.html">Daily Work Tricks</a>
        </div>
        <div class="mp-foot-col">
          <h4>AI &amp; Tools</h4>
          <a href="/ai/model-comparison-2026.html">Claude vs ChatGPT</a>
          <a href="/ai/free-software-stack.html">€0 Creator Stack</a>
          <a href="/ai/everyday-tech-tricks.html">25 Tech Tricks</a>
          <a href="/apps.html">20 Browser Studios</a>
          <a href="/en/guides/">49 Guides (EN)</a>
          <a href="/pt/guias/">49 Guias (PT-PT)</a>
        </div>
        <div class="mp-foot-col">
          <h4>Cases &amp; Info</h4>
          <a href="/en/cases/">Dark Tech Files</a>
          <a href="/en/cases/scam-test.html">60s Deepfake Quiz</a>
          <a href="/scam-shield.html">Scam Shield</a>
          <a href="/about.html">About Mission</a>
          <a href="/privacy.html">Privacy Policy</a>
          <a href="/terms.html">Terms of Use</a>
          <a href="/contact.html">Contact</a>
        </div>
      </div>
      <div class="mp-foot-bot">
        <span>© 2026 MIA FUTURE</span>
        <span>🇬🇧 <a href="/en/guides/">English</a> &nbsp;·&nbsp; 🇵🇹 <a href="/pt/guias/">Português (PT)</a></span>
      </div>
    </div>
  </footer>`;

  function mount() {
    // Inject header (replacing any old header or #mp-header-slot)
    const slot = document.getElementById("mp-header-slot");
    const oldHeader = document.querySelector("header.v3-nav, header:not(.mp-header)");
    if (slot) {
      slot.outerHTML = HEADER_HTML;
    } else if (!document.getElementById("mp-site-header")) {
      if (oldHeader) oldHeader.outerHTML = HEADER_HTML;
      else document.body.insertAdjacentHTML("afterbegin", HEADER_HTML);
    }

    // Inject footer if #mp-footer-slot exists or replace legacy footer
    const fslot = document.getElementById("mp-footer-slot");
    if (fslot) {
      fslot.outerHTML = FOOTER_HTML;
    } else if (!document.querySelector(".mp-footer")) {
      const oldFoot = document.querySelector("footer");
      if (oldFoot) oldFoot.outerHTML = FOOTER_HTML;
      else document.body.insertAdjacentHTML("beforeend", FOOTER_HTML);
    }

    // Mobile drawer
    const burger = document.getElementById("mp-burger");
    const drawer = document.getElementById("mp-drawer");
    if (burger && drawer) burger.onclick = () => drawer.classList.toggle("open");

    // Search Modal
    const modalBg = document.getElementById("mp-modal-bg");
    const input = document.getElementById("mp-search-input");
    const list = document.getElementById("mp-search-results");
    function renderResults(q) {
      const term = (q || "").toLowerCase().trim();
      const hits = !term ? SEARCH_INDEX.slice(0, 10) : SEARCH_INDEX.filter(x =>
        (x.t + " " + x.d + " " + x.c).toLowerCase().includes(term)
      ).slice(0, 14);
      list.innerHTML = hits.length ? hits.map(x => `
        <a class="mp-res" href="${x.u}">
          <div><strong>${x.t}</strong><small>${x.d}</small></div>
          <span class="mp-res-cat">${x.c}</span>
        </a>`).join("") : `<div style="padding:18px;color:#949bb0;text-align:center">No match found — try "GTA 6", "Veo", "Claude", "Minecraft", or "Deepfake".</div>`;
    }
    function openSearch() {
      modalBg.classList.add("open");
      renderResults(input.value);
      setTimeout(() => input.focus(), 40);
    }
    function closeSearch() { modalBg.classList.remove("open"); }
    const openBtn = document.getElementById("mp-open-search");
    const closeBtn = document.getElementById("mp-close-search");
    if (openBtn) openBtn.onclick = openSearch;
    if (closeBtn) closeBtn.onclick = closeSearch;
    document.querySelectorAll("[data-open-search]").forEach(el => el.onclick = openSearch);
    if (modalBg) modalBg.onclick = e => { if (e.target === modalBg) closeSearch(); };
    if (input) input.oninput = e => renderResults(e.target.value);
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
      if (e.key === "Escape" && modalBg && modalBg.classList.contains("open")) closeSearch();
    });

    // Reading progress bar
    const prog = document.getElementById("mp-progress");
    if (prog) {
      window.addEventListener("scroll", () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        prog.style.width = (h > 40 ? Math.min(100, (window.scrollY / h) * 100) : 0) + "%";
      }, { passive: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();

function mpCopy(id, btn) {
  const el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard.writeText(el.textContent.trim()).then(() => {
    const prev = btn.textContent;
    btn.textContent = "Copied! ✓";
    setTimeout(() => { btn.textContent = prev; }, 1800);
  });
}
