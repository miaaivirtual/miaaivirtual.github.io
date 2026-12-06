// Mia's Corner — Lightweight Trilingual Switcher (EN / PT / ES) with auto-detection
(function () {
  const MAP = {
    pt: {
      "Apps": "Apps",
      "AI Directory": "Diretório IA",
      "Stack Finder": "Stack Finder",
      "Tutorials": "Tutoriais",
      "Vlog": "Vlog",
      "Pro Kits": "Cursos & Kits",
      "Services": "Serviços",
      "Gear": "Gear",
      "Contact": "Contacto",
      "Interactive Creator Studio Apps": "Apps Interativas do Estúdio (Grátis)",
      "Curated AI Tools Directory": "Diretório Curado de Ferramentas IA",
      "Find Your Exact AI Stack in 10 Seconds": "Encontra o Teu Stack de IA em 10 Segundos",
      "Step-by-Step Tutorials": "Tutoriais Passo a Passo",
      "Mia's Vlog & Tech Dispatches": "Vlog & Notas Técnicas da Mia",
      "Mia's Pro Starter Kits & Courses (€2.99–€7.99)": "Cursos & Kits Pro da Mia (€2,99–€7,99)",
      "Custom Reels, Visualizers & AI Setup Packs": "Packs de Reels, Visualizers & Setup IA",
      "Desk, Travel & Smart Home Picks": "Escolhas de Secretária, Viagem & Casa",
      "Official Contact & Collaborations": "Contacto Oficial & Colaborações",
      "Try Live Free →": "Experimentar Grátis →",
      "Read Free Intro (EN / PT)": "Ler Intro Grátis (PT / EN)",
      "👁️ Preview Inside": "👁️ Ver Por Dentro",
      "Get Flagship Course (EN + PT)": "Obter Curso JARVIS (PT + EN)",
      "Get Content Factory (EN + PT)": "Obter Content Factory (PT + EN)",
      "Get Level 1 Course (EN + PT)": "Obter Curso Nível 1 (PT + EN)",
      "Get Level 2 Course (EN + PT)": "Obter Curso Nível 2 (PT + EN)",
      "Get Instant ZIP": "Descarregar ZIP",
      "Request Pack via Email": "Pedir Pack por Email",
      "Request Pro Pack via Email": "Pedir Pro Pack por Email",
      "Book Custom Setup": "Pedir Setup Personalizado"
    },
    es: {
      "Apps": "Apps",
      "AI Directory": "Directorio IA",
      "Stack Finder": "Stack Finder",
      "Tutorials": "Tutoriales",
      "Vlog": "Vlog",
      "Pro Kits": "Cursos & Kits",
      "Services": "Servicios",
      "Gear": "Equipo",
      "Contact": "Contacto",
      "Interactive Creator Studio Apps": "Apps Interactivas de Estudio (Gratis)",
      "Curated AI Tools Directory": "Directorio Curado de Herramientas IA",
      "Find Your Exact AI Stack in 10 Seconds": "Encuentra Tu Stack de IA en 10 Segundos",
      "Step-by-Step Tutorials": "Tutoriales Paso a Paso",
      "Mia's Vlog & Tech Dispatches": "Vlog & Notas Técnicas de Mia",
      "Mia's Pro Starter Kits & Courses (€2.99–€7.99)": "Cursos y Kits Pro de Mia (€2,99–€7,99)",
      "Custom Reels, Visualizers & AI Setup Packs": "Packs de Reels, Visualizers y Setup IA",
      "Desk, Travel & Smart Home Picks": "Selección de Escritorio, Viaje y Hogar",
      "Official Contact & Collaborations": "Contacto Oficial y Colaboraciones",
      "Try Live Free →": "Probar Gratis →",
      "Read Free Intro (EN / PT)": "Leer Intro Gratis",
      "👁️ Preview Inside": "👁️ Ver Por Dentro",
      "Get Flagship Course (EN + PT)": "Obtener Curso JARVIS",
      "Get Content Factory (EN + PT)": "Obtener Content Factory",
      "Get Level 1 Course (EN + PT)": "Obtener Curso Nivel 1",
      "Get Level 2 Course (EN + PT)": "Obtener Curso Nivel 2",
      "Get Instant ZIP": "Descargar ZIP",
      "Request Pack via Email": "Pedir Pack por Email",
      "Request Pro Pack via Email": "Pedir Pro Pack por Email",
      "Book Custom Setup": "Reservar Setup a Medida"
    }
  };

  function collectNodes() {
    const selectors = "nav a, header a, h1, h2, .card-foot span, .card-foot button, .sec-kicker";
    return [...document.querySelectorAll(selectors)];
  }

  function applyLang(lang) {
    localStorage.setItem("mia_site_lang", lang);
    document.documentElement.lang = lang;
    collectNodes().forEach((el) => {
      if (!el.dataset.origEn) el.dataset.origEn = el.textContent.trim();
      const orig = el.dataset.origEn;
      if (lang === "en") {
        el.textContent = orig;
      } else if (MAP[lang] && MAP[lang][orig]) {
        el.textContent = MAP[lang][orig];
      }
    });
    document.querySelectorAll(".mia-lang-pill button").forEach((b) => {
      const active = b.dataset.lang === lang;
      b.style.background = active ? "linear-gradient(135deg,#38bdf8,#a78bfa)" : "transparent";
      b.style.color = active ? "#050810" : "#cbd5e1";
    });
  }

  function mountSwitcher() {
    if (document.querySelector(".mia-lang-pill")) return;
    const pill = document.createElement("div");
    pill.className = "mia-lang-pill";
    pill.style.cssText = "position:fixed;top:14px;right:16px;z-index:9500;display:inline-flex;gap:3px;padding:4px;border-radius:999px;background:rgba(9,14,26,0.92);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,0.38);box-shadow:0 8px 24px rgba(0,0,0,0.4);";
    [
      ["en", "🇬🇧 EN"],
      ["pt", "🇵🇹 PT"],
      ["es", "🇪🇸 ES"]
    ].forEach(([code, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.lang = code;
      b.textContent = label;
      b.style.cssText = "border:none;background:transparent;color:#cbd5e1;padding:5px 10px;border-radius:999px;font-size:11.5px;font-weight:800;cursor:pointer;transition:.15s;";
      b.addEventListener("click", () => applyLang(code));
      pill.appendChild(b);
    });
    document.body.appendChild(pill);
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountSwitcher();
    const saved = localStorage.getItem("mia_site_lang");
    const nav = (navigator.language || "en").toLowerCase();
    const initial = saved || (nav.startsWith("pt") ? "pt" : nav.startsWith("es") ? "es" : "en");
    // Wait slightly so kit-preview.js injects its Preview buttons first
    setTimeout(() => applyLang(initial), 150);
  });
})();
