// Interactive "Preview Inside" Modal for all 10 Gumroad Courses & Pro Starter Kits
(function () {
  const PREVIEWS = {
    "local-jarvis-a-to-z": {
      title: "Build Your Own Local JARVIS (A to Z) — €7.99",
      badge: "Flagship Course · EN + PT · 258 KB",
      img: "assets/covers/08_cover.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/local-jarvis-a-to-z",
      files: [
        "Build_Your_Own_Local_JARVIS_EN_PT.html (215 KB · Interactive Course + 2 Real Studio Photos + PDF Export)",
        "starter_jarvis/jarvis_server.py (8.7 KB · Python bridge connecting your phone to local Ollama)",
        "starter_jarvis/mobile_pwa.html (8.3 KB · Installable dark mobile web app for your home screen)",
        "starter_jarvis/video_quality_judge.py (8.2 KB · Automated ffprobe/ffmpeg video & audio gate)",
        "starter_jarvis/SKILL_EXAMPLE.md + RULES_TEMPLATE.md",
        "30_JARVIS_Agent_Prompts_EN_PT.txt (30 bilingual copy-paste agent delegation prompts)"
      ],
      sample: "Ch 1: WSL2 Ubuntu + NVIDIA CUDA -> Ch 2: Free Local Brain (Ollama) -> Ch 3: Tailscale €0 Mobile VPN + Android ADB -> Ch 4: Your Own Mobile PWA App -> Ch 5: Skills, Guardrails & Quality Judges -> Ch 6: Interactive Prompt Generator & Quiz. Every chapter includes BOTH exact steps AND a prompt to ask Antigravity/Claude to do it for you!"
    },
    "vjqkxi": {
      title: "AI Content Factory: Reels, Shorts & Posts — €4.99",
      badge: "Creator Pro · EN + PT · 180 KB",
      img: "assets/covers/09_cover.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/vjqkxi",
      files: [
        "AI_Content_Factory_Course_EN_PT.html (141 KB · Interactive Handbook + Studio Photo + 60s Reel Generator)",
        "scripts/auto_reel_assembler.py (7.5 KB · Python + FFmpeg 9:16 1080x1920 + -14 LUFS ducking)",
        "scripts/check_video_quality.py (8.0 KB · Pre-publish ffprobe/ebur128 quality gate)",
        "templates/30_Day_Content_Calendar_EN_PT.csv (30 daily multi-platform slots)",
        "30_Viral_Reel_and_Post_Prompts_EN_PT.txt (30 copy-paste hooks & prompts)"
      ],
      sample: "Turn 1 core idea into 5 formats (Vertical Reel/Short, Carousel, 3 Pinterest Pins, Facebook/Story post & Guide). Includes 2-Phase High-Retention Scriptwriting, Character DNA Lock, FFmpeg 9:16 automation, and anti-paywall multi-platform publishing rules."
    },
    "adgswa": {
      title: "3-in-1 €0-Hosting Website Templates Pack + Pro Pass — €4.99",
      badge: "Templates + Bonus Pro Pass · EN + PT",
      img: "assets/covers/10_cover.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/adgswa",
      files: [
        "01_Creator_Hub_LinkInBio.html (Standalone mobile-first Creator Link-in-Bio & media hub)",
        "02_Local_Business_WhatsApp.html (Local business landing page with 1-click WhatsApp CTA)",
        "03_Freelancer_Portfolio.html (Clean freelancer & creative studio portfolio showcase)",
        "Setup_Guide_EN_PT.html (Step-by-step EN + PT €0 GitHub Pages & Netlify deploy guide)",
        "🎁 Bonus: 1-Month All-Apps Pro Pass (Watermark-free exports across all 15 Studio Apps!)"
      ],
      sample: "Launch a fast, €0/month website in minutes with 3 ready-to-edit single-file HTML templates (Creator Hub, Local Business WhatsApp, and Freelancer Portfolio), bilingual EN + PT setup guide, plus a Bonus 1-Month All-Apps Pro Pass!"
    },
    "ai-zero-to-pro-course": {
      title: "AI From Zero to Pro (Beginner Course) — €2.99",
      badge: "Level 1 · EN + PT · 84 KB",
      img: "assets/covers/10_cover.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/ai-zero-to-pro-course",
      files: [
        "AI_Zero_to_Pro_Interactive_Course.html (71 KB · Visual Screen Maps + Prompt Builder + 6-Q Quiz)",
        "50_Daily_AI_Prompts_EN_PT.txt (50 copy-paste prompts for everyday life, work & agents)",
        "AI_Tools_Cheat_Sheet_EN_PT.md (Quick comparison: ChatGPT, Claude, Gemini, Grok)"
      ],
      sample: "Built for absolute beginners: click-by-click setup of ChatGPT, Claude, Gemini & Grok, annotated screen map explaining every button, Before/After chat comparisons, 6 worked real-life tutorials (utility bill PDF, tricky email, fridge dinner, trip plan, CV & interview), and a bridge into AI Agents."
    },
    "ai-agents-advanced-course": {
      title: "Build Anything With AI Agents (Advanced) — €4.99",
      badge: "Level 2 · EN + PT · 102 KB",
      img: "assets/guide-workflow.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/ai-agents-advanced-course",
      files: [
        "AI_Agents_Advanced_Course_EN_PT.html (76 KB · 6 Deep Chapters + Super-Brief Generator + Quiz)",
        "scripts/telegram_daily_bot.py (5.4 KB · Runnable Telegram RSS + AI summary bot)",
        "scripts/batch_pin_cards_pillow.py (4.9 KB · 1000x1500 batch image card generator)",
        "scripts/ffmpeg_video_audio_recipes.txt + templates/RULES_TEMPLATE.md",
        "25_Advanced_Agent_Blueprints_EN_PT.txt"
      ],
      sample: "Step-by-step installation (Git, Python, Node, Antigravity, Claude Code CLI, FFmpeg), deploying €0 GitHub Pages websites in 6 Git commands, FFmpeg concat/crop/ducking explained flag-by-flag, creating a Telegram bot via @BotFather, and the 4-Pillar Agent Control Method."
    },
    "local-ai-video-wan22": {
      title: "Local AI Video Starter Kit (Wan 2.2) — €3.99",
      badge: "Pro Kit · EN + PT · 75 KB",
      img: "assets/guide-workflow.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/local-ai-video-wan22",
      files: [
        "Local_AI_Video_Wan22_Handbook_EN_PT.html (45 KB · ComfyUI Setup + Interactive VRAM Recommender)",
        "wan22_gguf_teacache_comfyui_workflow.json (10 KB · Drag-and-drop ComfyUI workflow)",
        "40_Director_Camera_Video_Prompts.txt (17 KB · 40 cinematography camera prompts)"
      ],
      sample: "Exact ComfyUI + Manager + GGUF/TeaCache/VHS installation, exact model folder paths for Q4_K_M/Q5_K_M/Q8_0, 8–24 GB VRAM settings table, Before/After camera prompts, and CUDA OOM troubleshooting."
    },
    "studio-narration-audio-kit": {
      title: "Studio Narration & Audio Mastering Kit — €2.99",
      badge: "Pro Kit · EN + PT · 54 KB",
      img: "assets/guide-voice.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/studio-narration-audio-kit",
      files: [
        "Studio_Narration_Audio_Handbook_EN_PT.html (33 KB · Signal Chain SVG + ElevenLabs Recipe)",
        "master_voice_14lufs_ducking.ps1 (5.8 KB · Windows 1-click FFmpeg mastering script)",
        "master_voice_14lufs_ducking.sh (3.1 KB · Mac/Linux Bash mastering script)",
        "30_Storytelling_Hook_Templates_EN_PT.txt (10 KB · 30 bilingual hooks)"
      ],
      sample: "2-minute FFmpeg setup, exact ElevenLabs human-cadence recipe (Stability 45-55%, Similarity 75-80%, break tags), line-by-line -14 LUFS & sidechain ducking filter breakdown, and clipping/muffled-voice troubleshooting."
    },
    "creator-traffic-pinterest-kit": {
      title: "Creator Traffic Flywheel (Pinterest SEO) — €2.99",
      badge: "Pro Kit · EN + PT · 92 KB",
      img: "assets/guide-workflow.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/creator-traffic-pinterest-kit",
      files: [
        "Creator_Traffic_Flywheel_Handbook_EN_PT.html (56 KB · Pin Anatomy SVG + Interactive SEO Generator)",
        "30_High_CTR_Pin_Titles_and_Descriptions.csv (15 KB · 30 SEO Pin rows across 5 niches)",
        "generate_pinterest_pin_card.py (13 KB · Tested Python Pillow 1000x1500 Pin generator)",
        "Link_in_Bio_Monetization_Checklist_EN_PT.md (5.2 KB)"
      ],
      sample: "Click-by-click Pinterest Business setup, 1000x1500 Pin design anatomy, 30-minute weekly batching workflow, interactive Pin SEO Title/Description generator, and 0-impression troubleshooting."
    },
    "consistent-character-flux-bible": {
      title: "Consistent Character & Flux Prompt Bible — €2.99",
      badge: "Pro Kit · EN + PT · 65 KB",
      img: "assets/covers/10_cover.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/consistent-character-flux-bible",
      files: [
        "Consistent_Character_Flux_Handbook_EN_PT.html (33 KB · Interactive Character DNA Builder)",
        "flux_editorial_portrait_workflow.json (9 KB · ComfyUI Flux.1 portrait JSON)",
        "50_Editorial_Lifestyle_and_Portrait_Prompts.txt (20 KB · 50 prompts across 5 categories)"
      ],
      sample: "6-Block Character DNA Lock methodology, interactive DNA builder widget, Flux.1 + PuLID/IP-Adapter diagram, 35mm/50mm/85mm lens & lighting cheat sheet, and fixing plastic skin / face drift."
    },
    "minimalist-desk-smart-travel": {
      title: "Minimalist Desk & Smart Travel Blueprint — €2.99",
      badge: "Pro Kit · EN + PT · 69 KB",
      img: "assets/guide-desk.jpg",
      buy: "https://miaaivirtual.gumroad.com/l/minimalist-desk-smart-travel",
      files: [
        "Minimalist_Desk_and_Smart_Travel_Handbook_EN_PT.html (52 KB · Ergonomics SVG + 22-Item Live Checklist)",
        "25_Focus_and_Productivity_Systems_EN_PT.txt (11 KB · 25 actionable deep-work systems)",
        "Carry_On_Tech_and_Privacy_Packing_Checklist.md (4.1 KB · Printable pre-flight checklist)"
      ],
      sample: "Exact ergonomic desk measurements (50-70cm viewing distance, 3000K bias lighting), 1-bag GaN carry-on pouch, 5-layer digital travel privacy protocol (eSIM, WireGuard VPN, USB data blocker, 3-2-1 backup), and interactive checklist."
    }
  };
  PREVIEWS["ai-content-factory-reels"] = PREVIEWS["vjqkxi"];

  function ensureModal() {
    let m = document.getElementById("kit-preview-modal");
    if (m) return m;
    m = document.createElement("div");
    m.id = "kit-preview-modal";
    m.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(4,7,15,0.84);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:18px;";
    m.innerHTML = `
      <div style="max-width:680px;width:100%;max-height:90vh;overflow-y:auto;background:#0d1526;border:1px solid rgba(56,189,248,0.45);border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,0.65);color:#e2e8f0;font-family:system-ui,sans-serif;">
        <div style="position:relative;">
          <img id="kp-img" src="" alt="Preview" style="width:100%;max-height:240px;object-fit:cover;display:block;border-radius:19px 19px 0 0;border-bottom:1px solid rgba(148,163,184,0.2);" />
          <button id="kp-close" type="button" style="position:absolute;top:12px;right:12px;background:rgba(7,11,20,0.85);color:#fff;border:1px solid rgba(255,255,255,0.25);width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer;font-weight:700;">×</button>
        </div>
        <div style="padding:22px 24px;">
          <div id="kp-badge" style="display:inline-block;font-size:11.5px;font-weight:800;text-transform:uppercase;color:#fbbf24;background:rgba(251,191,36,0.14);padding:4px 10px;border-radius:999px;margin-bottom:8px;"></div>
          <h3 id="kp-title" style="margin:0 0 10px;font-size:22px;color:#fff;"></h3>
          <p id="kp-sample" style="margin:0 0 14px;font-size:14.5px;line-height:1.6;color:#cbd5e1;"></p>
          <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:#38bdf8;margin-bottom:6px;">📦 Exact Files Inside the ZIP:</div>
          <ul id="kp-files" style="margin:0 0 20px;padding-left:18px;font-size:13.5px;line-height:1.65;color:#e2e8f0;"></ul>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
            <a id="kp-buy" href="#" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#38bdf8,#a78bfa);color:#050810;font-weight:800;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14.5px;">Get Instant Download on Gumroad →</a>
            <span style="font-size:12px;color:#94a3b8;">Offline EN + PT · PDF-ready · Support: miavirtual26@gmail.com</span>
          </div>
        </div>
      </div>`;
    m.addEventListener("click", (e) => { if (e.target === m) m.style.display = "none"; });
    m.querySelector("#kp-close").addEventListener("click", () => { m.style.display = "none"; });
    document.body.appendChild(m);
    return m;
  }

  function openPreview(slug) {
    const d = PREVIEWS[slug];
    if (!d) return;
    const m = ensureModal();
    m.querySelector("#kp-img").src = d.img;
    m.querySelector("#kp-badge").textContent = d.badge;
    m.querySelector("#kp-title").textContent = d.title;
    m.querySelector("#kp-sample").textContent = d.sample;
    m.querySelector("#kp-files").innerHTML = d.files.map((f) => `<li>${f}</li>`).join("");
    m.querySelector("#kp-buy").href = d.buy;
    m.style.display = "flex";
  }

  window.openKitPreview = openPreview;

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-preview]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openPreview(el.getAttribute("data-preview"));
      });
    });
    const kits = document.querySelector("#kits");
    if (!kits) return;
    kits.querySelectorAll("a.card[href*='gumroad.com/l/']").forEach((card) => {
      const m = card.href.match(/gumroad\.com\/l\/([a-z0-9-]+)/i);
      if (!m || !PREVIEWS[m[1]]) return;
      const slug = m[1];
      const foot = card.querySelector(".card-foot");
      if (!foot) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "👁️ Preview Inside";
      btn.style.cssText = "background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;margin-right:auto;";
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openPreview(slug);
      });
      foot.insertBefore(btn, foot.firstChild);
    });
  });
})();
