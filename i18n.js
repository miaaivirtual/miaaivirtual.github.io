// Mia's Corner — Full Trilingual Switcher (EN / PT / ES) with auto-detection
(function () {
  "use strict";

  const MAP = {
    pt: {
      // Nav & Hero
      "Apps": "Apps",
      "AI Directory": "Diretório IA",
      "Stack Finder": "Stack Finder",
      "Tutorials": "Tutoriais",
      "Vlog": "Vlog",
      "Pro Kits": "Cursos & Kits",
      "Services": "Serviços",
      "Gear": "Equipamento",
      "Contact": "Contacto",
      "← Back to Mia's Corner": "← Voltar ao Mia's Corner",
      "← Mia's Corner": "← Mia's Corner",
      "Smart AI Tools , Step-by-Step Guides & Everyday Tech": "Ferramentas de IA, Guias Passo a Passo & Tecnologia Prática",
      "Smart AI Tools, Step-by-Step Guides & Everyday Tech": "Ferramentas de IA, Guias Passo a Passo & Tecnologia Prática",
      "Explore 15 Free Browser Apps →": "Explorar 15 Apps Grátis →",
      "Browse Pro Courses & Kits": "Ver Cursos & Kits Pro",

      // Section Headings (H2)
      "There's a Mia Pick For That": "Há uma Escolha da Mia Para Isso",
      "Mia's Free Browser Studio Suite (15 Apps)": "Suite de Estúdio Grátis no Browser (15 Apps)",
      "Interactive Creator Studio Apps": "Apps Interativas do Estúdio (Grátis)",
      "Mia's AI Stack Finder": "Descobridor de Stack IA da Mia",
      "Top AI Creator Tools": "Melhores Ferramentas de IA",
      "Step-by-Step Tutorials": "Tutoriais Passo a Passo",
      "Mia's Vlog & Tech Dispatches": "Vlog & Notas Técnicas da Mia",
      "Mia's Pro Starter Kits & Courses (€2.99–€7.99)": "Cursos & Kits Pro da Mia (€2,99–€7,99)",
      "Custom Reels, Visualizers & AI Setup Packs": "Packs de Reels, Visualizers & Setup IA",
      "Desk, Travel & Smart Home Picks": "Escolhas de Secretária, Viagem & Casa",
      "Our Music & Creative Worlds": "Os Nossos Mundos Musicais & Criativos",
      "Official Contact & Collaborations": "Contacto Oficial & Colaborações",

      // Section Kickers
      "🎛️ 15 Interactive Browser Tools · 100% Private · €0 Server": "🎛️ 15 Ferramentas no Browser · 100% Privadas · 0 € Servidor",
      "⚡ Interactive Recommender": "⚡ Recomendador Interativo",
      "🚀 Handpicked AI Software": "🚀 Software de IA Selecionado",
      "💎 Pro Blueprints · Instant Download": "💎 Cursos & Kits Pro · Download Imediato",
      "⚡ Done-For-You Studio Packs · 48h Delivery": "⚡ Packs Feitos Por Nós · Entrega 48h",
      "🛒 Curated Everyday Tech": "🛒 Tecnologia Prática Selecionada",

      // Section Subtitles
      "Pick what you want to create or upgrade right now — get an instant 3-step blueprint and the exact tool to start.": "Escolhe o que queres criar ou melhorar agora — recebe um plano imediato em 3 passos e a ferramenta exata.",
      "Clean, practical gear categories handpicked for creators, travelers, and cozy home offices.": "Categorias práticas de equipamento selecionadas para criadores, viajantes e escritórios minimalistas.",

      // Stack Finder
      "What do you want to build or upgrade today?": "O que queres criar ou melhorar hoje?",
      "🎙️ Realistic AI Voices": "🎙️ Vozes IA Realistas",
      "🧩 AI Images/Video (No GPU)": "🧩 Imagens/Vídeo IA (Sem GPU)",
      "🎬 Cinematic AI Motion": "🎬 Movimento Cinematográfico IA",
      "🖥️ Minimalist Desk Setup": "🖥️ Secretária Minimalista",
      "✈️ Smart Travel Kit": "✈️ Kit de Viagem Inteligente",
      "🔒 Privacy & Deep Focus": "🔒 Privacidade & Foco Profundo",

      // 15 Studio App Titles (H3)
      "Audio Visualizer Studio": "Estúdio de Audio Visualizer",
      "Business Card & Flyer Studio": "Cartões de Visita & Flyers (PDF)",
      "Pin & Thumbnail Studio": "Estúdio de Pins & Thumbnails",
      "Branded QR Code Studio": "Estúdio de QR Codes com Marca",
      "Instant Invoice & Quote Studio": "Faturas & Orçamentos em PDF",
      "Social Carousel Studio": "Estúdio de Carrosséis Sociais",
      "Social Banner & Cover Studio": "Estúdio de Banners & Capas",
      "Restaurant Menu & Price List Studio": "Menus de Restaurante & Preçários",
      "Screenshot & Device Mockup Studio": "Mockups de Screenshots & Dispositivos",
      "Certificate & Diploma Studio": "Estúdio de Certificados & Diplomas",
      "Pro Email Signature Generator": "Gerador de Assinaturas de Email",
      "€0 Link-in-Bio Page Generator": "Gerador de Página Link-in-Bio (0 €)",
      "Minimalist ATS CV / Resume Studio": "Criador de CV / Currículo ATS",
      "Minimalist Logo & Brand Mark Studio": "Estúdio de Logótipos Minimalistas",
      "Event Poster & Invite Studio": "Estúdio de Convites & Cartazes",

      // 15 Studio App Descriptions (P)
      "Turn any MP3/WAV (or Demo Synth Beat) into a 16:9 YouTube or 9:16 Reels/TikTok audio-reactive video across 4 Studio + 4 Seasonal themes with WebM + Audio export.": "Transforma qualquer MP3/WAV (ou batida demo) num vídeo reativo 16:9 YouTube ou 9:16 Reels/TikTok com 4 temas Estúdio + 4 Sazonais e exportação WebM com áudio.",
      "Design Front & Back EU Business Cards (85×55 mm) & A5 Promo Flyers with 9 pro themes, live custom colors, logo upload & duplex A4 sheets with crop marks.": "Cria Cartões de Visita Frente & Verso (85×55 mm) e Flyers A5 com 9 temas profissionais, cores ao vivo, logótipo e folha A4 duplex pronta para gráfica com marcas de corte.",
      "Design crisp, high-CTR Pinterest Pins (1000×1500) and YouTube Thumbnails (1280×720) with dark editorial themes, background photos & instant PNG export.": "Cria Pins do Pinterest (1000×1500) e Thumbnails do YouTube (1280×720) de alto impacto com temas editoriais, foto de fundo e exportação PNG imediata.",
      "Generate scannable QR codes for URLs, Wi-Fi, WhatsApp & vCards with custom colors, rounded/dot modules, center logo upload, frame labels & SVG/PNG export.": "Gera QR codes reais para Sites, Wi-Fi, WhatsApp e Contactos com cores personalizadas, módulos arredondados, logótipo no centro e exportação PNG + SVG.",
      "Create clean Invoices & Quotes with your logo, multi-row items, automatic IVA/VAT & discount totals (€, $, £, R$), custom brand colors & 1-click A4 PDF.": "Cria Faturas e Orçamentos limpos com o teu logótipo, linhas de itens, cálculo automático de IVA e descontos (€, $, £, R$) e PDF A4 num clique.",
      "Build up to 8 cohesive swipeable slides (1080×1350 or 1080×1080) with author avatar, 6 editorial presets, live custom colors & 1-click all-slides PNG export.": "Constrói até 8 slides coesos para Instagram/LinkedIn (1080×1350 ou 1080×1080) com avatar, 6 estilos editoriais, cores ao vivo e download de todos os slides em PNG.",
      "Exact-pixel banners (YouTube 2560×1440 with Safe-Zone guide, LinkedIn, X, Twitch & Facebook) with logo/photo upload, custom colors & full-res PNG export.": "Banners com medidas exatas (YouTube 2560×1440 com guia Safe-Zone, LinkedIn, X, Twitch e Facebook) com logótipo/foto, cores ao vivo e PNG em alta resolução.",
      "Design café menus, restaurant cards or salon price lists across 5 editorial themes + custom colors, with categorized sections & 300 DPI PNG / A4 PDF export.": "Cria menus de café/restaurante ou tabelas de preços de serviços em 5 temas editoriais + cores ao vivo, secções organizadas e exportação PNG 300 DPI / PDF A4.",
      "Drop or paste any screenshot into a sleek macOS window, iPhone 15 frame or floating card over custom studio gradients — ready for Gumroad, Product Hunt & X.": "Cola qualquer captura de ecrã numa janela macOS, moldura iPhone 15 ou cartão flutuante com gradientes de estúdio — pronto para Gumroad, Product Hunt e X.",
      "Generate print-ready course & workshop certificates (2480×1754) with classic or modern borders, logo/seal upload, credential ID & A4 Landscape PDF/PNG export.": "Gera certificados e diplomas de cursos prontos a imprimir (A4 paisagem 300 DPI) com molduras clássicas ou modernas, selo/logótipo e exportação PDF/PNG.",
      "Build email-safe HTML signatures across 4 clean layouts with avatar, social links, custom brand accent & 1-click Rich HTML copy straight into Gmail or Outlook.": "Cria assinaturas de email em HTML compatíveis com Gmail, Outlook e Apple Mail em 4 layouts limpos, avatar, redes sociais e cópia num clique.",
      "Visually build your own mobile Link-in-Bio page (avatar, WhatsApp button, unlimited links, 6 themes) and export a single index.html ready for €0 Netlify/GitHub hosting.": "Cria visualmente a tua página Link-in-Bio (avatar, botão WhatsApp, links ilimitados, 6 temas) e exporta um único index.html pronto para alojamento grátis (0 €).",
      "Craft a crisp, recruiter-friendly A4 Resume across 4 modern layouts with custom accent colors, optional photo, skills tags & instant print-ready A4 PDF export.": "Cria um currículo A4 limpo e otimizado para recrutadores (ATS) em 4 layouts modernos, cores personalizadas, foto opcional e PDF A4 pronto a enviar.",
      "Create crisp vector logos & app icons with 18+ geometric symbols, monograms, 5 layouts, live colors & transparent 2K PNG + SVG export.": "Cria logótipos vetoriais e ícones de app com 18+ símbolos geométricos, monogramas, 5 layouts, cores ao vivo e exportação PNG 2K transparente + SVG.",
      "Design birthday, wedding, party & seasonal invites (Christmas, New Year) in WhatsApp/IG Story 9:16 & A5 300 DPI Print PDF formats.": "Cria convites e cartazes de aniversário, casamento, festas, Natal e Ano Novo em formato Story 9:16 (WhatsApp/IG) e Cartão A5 300 DPI PDF.",

      // Gumroad Kits & Services
      "Build Your Own Local JARVIS (A to Z)": "Constrói o Teu Próprio JARVIS Local (de A a Z)",
      "AI Content Factory: Reels, Shorts & Posts": "Fábrica de Conteúdo IA: Reels, Shorts & Posts",
      "3-in-1 €0-Hosting Website Templates Pack": "Pack 3-em-1 Templates de Sites (Alojamento 0 €)",
      "AI From Zero to Pro (Beginner Course)": "IA do Zero ao Pro (Curso Iniciante)",
      "Build Anything With AI Agents (Advanced)": "Constrói Tudo com Agentes IA (Avançado)",
      "Local AI Video Starter Kit (Wan 2.2)": "Kit Inicial de Vídeo IA Local (Wan 2.2)",
      "Studio Narration & Audio Mastering Kit": "Kit de Narração & Masterização de Áudio",
      "Creator Traffic Flywheel (Pinterest SEO)": "Motor de Tráfego Orgânico (Pinterest SEO)",
      "Consistent Character & Flux Prompt Bible": "Bíblia de Personagem Consistente & Flux",
      "Minimalist Desk & Smart Travel Blueprint": "Guia Secretária Minimalista & Viagem",
      "5 Custom Reels / Shorts or Music Visualizers": "5 Reels / Shorts ou Music Visualizers à Medida",
      "12 Reels / Visualizers + Thumbnails Pack": "Pack 12 Reels / Visualizers + Thumbnails",
      "Custom AI Automation & €0-Hosting Website": "Automação IA ou Site Personalizado (0 €/mês)",

      // Gear Categories
      "Minimalist Desk Setup": "Secretária Minimalista",
      "Cozy Ambient Lighting": "Iluminação Ambiente Acolhedora",
      "Smart Travel Tech": "Tecnologia de Viagem",
      "Privacy & Security": "Privacidade & Segurança",
      "Focus & Productivity": "Foco & Produtividade",
      "Smart Home Finds": "Achados para Casa Inteligente",

      // Buttons & CTAs
      "Try Live Free →": "Experimentar Grátis →",
      "Read Free Intro (EN / PT)": "Ler Intro Grátis (PT / EN)",
      "👁️ Preview Inside": "👁️ Ver Por Dentro",
      "Get Flagship Course (EN + PT)": "Obter Curso JARVIS (PT + EN)",
      "Get Content Factory (EN + PT)": "Obter Content Factory (PT + EN)",
      "Get Templates + Pro Pass": "Obter Templates + Pro Pass",
      "Get Level 1 Course (EN + PT)": "Obter Curso Nível 1 (PT + EN)",
      "Get Level 2 Course (EN + PT)": "Obter Curso Nível 2 (PT + EN)",
      "Get Instant ZIP": "Descarregar ZIP",
      "Request Pack via Email": "Pedir Pack por Email",
      "Request Pro Pack via Email": "Pedir Pro Pack por Email",
      "Book Custom Setup": "Pedir Setup Personalizado",
      "Browse on Amazon": "Ver na Amazon",
      "Unlock": "Desbloquear",
      "FREE MODE": "MODO GRÁTIS",
      "PRO UNLOCKED ✓": "PRO ATIVO ✓",
      "Get Pro Pass on Gumroad →": "Obter Pro Pass no Gumroad →",
      "Get Pro Pass (Included w/ Kit) →": "Obter Pro Pass (Incluído no Kit) →",

      // In-App Studio UI Labels, Buttons & Controls (60+ strings)
      "Download PNG": "Descarregar PNG",
      "Print / Save A4 PDF": "Imprimir / Guardar PDF A4",
      "🖨️ Print / Save A4 PDF": "🖨️ Imprimir / Guardar PDF A4",
      "🖨️ Print / Save A4 Landscape PDF": "🖨️ Imprimir / Guardar PDF A4 Paisagem",
      "🖨️ Print / Save A5 PDF": "🖨️ Imprimir / Guardar PDF A5",
      "⬇ Download High-Res PNG": "⬇ Descarregar PNG Alta Res.",
      "⬇ Download 300 DPI PNG": "⬇ Descarregar PNG 300 DPI",
      "⬇️ Download 300 DPI PNG": "⬇️ Descarregar PNG 300 DPI",
      "⬇ Download 1200×1400 PNG": "⬇ Descarregar PNG 1200×1400",
      "⬇ Download 2000×2000 PNG": "⬇ Descarregar PNG 2000×2000",
      "⬇ Download Current Slide PNG": "⬇ Descarregar Slide Atual PNG",
      "📦 Download All Slides PNG": "📦 Descarregar Todos os Slides PNG",
      "⬇ Export Full-Res PNG": "⬇ Exportar PNG Alta Res.",
      "⬇ Export Crisp PNG": "⬇ Exportar PNG Nítido",
      "Download SVG": "Descarregar SVG",
      "⬇ Download Crisp Vector SVG": "⬇ Descarregar SVG Vetorial",
      "✦ Download Crisp Vector SVG": "✦ Descarregar SVG Vetorial",
      "Download index.html": "Descarregar index.html",
      "⬇️ Download Standalone index.html": "⬇️ Descarregar index.html Autónomo",
      "Copy HTML": "Copiar HTML",
      "</> Copy Raw HTML": "</> Copiar HTML Bruto",
      "📋 Copy Signature (Gmail / Outlook)": "📋 Copiar Assinatura (Gmail / Outlook)",
      "Front": "Frente",
      "Back": "Verso",
      "🪪 Front (Frente)": "🪪 Frente",
      "🔁 Back (Verso)": "🔁 Verso",
      "⬇ Front PNG (300 DPI)": "⬇ PNG Frente (300 DPI)",
      "⬇ Back PNG (300 DPI)": "⬇ PNG Verso (300 DPI)",
      "Themes": "Temas",
      "Colors": "Cores",
      "Live Custom Colors": "Cores Personalizadas ao Vivo",
      "Background": "Fundo",
      "Accent": "Destaque",
      "Text": "Texto",
      "Upload Logo": "Carregar Logótipo",
      "📷 Upload Logo": "📷 Carregar Logótipo",
      "📷 Upload Photo / Logo": "📷 Carregar Foto / Logótipo",
      "Format": "Formato",
      "Reset": "Repor",
      "Reset to preset": "Repor predefinição",
      "Preview": "Pré-visualizar",
      "▶ Play Preview": "▶ Reproduzir Prévia",
      "Export": "Exportar",
      "⏺ Start Video Export": "⏺ Iniciar Exportação Vídeo",
      "Add Slide": "Adicionar Slide",
      "Add Item": "Adicionar Item",
      "+ Add Row": "+ Adicionar Linha",
      "+ Add Link": "+ Adicionar Link",
      "+ Add Role": "+ Adicionar Função",
      "+ Add Education": "+ Adicionar Formação",
      "Remove": "Remover",
      "✕ Remove": "✕ Remover",
      "Unlock Pro": "Desbloquear Pro",
      "⚡ Pro Pass · Remove Watermark": "⚡ Pro Pass · Remover Marca de Água",
      "⚡ Pro Pass · Remove Footer Credit": "⚡ Pro Pass · Remover Crédito Rodapé",
      "Enter your Pro Pass key...": "Insere a tua chave Pro Pass...",
      "Email": "Email",
      "Website": "Website",
      "Phone": "Telefone",
      "Full Name": "Nome Completo",
      "Location": "Localização",
      "Brand Name": "Nome da Marca",
      "Job Title": "Cargo / Função",
      "Headline": "Título Principal",
      "Tagline / Role": "Subtítulo / Cargo",
      "Artist Name": "Nome do Artista",
      "Track Title": "Título da Faixa",
      "Issue Date": "Data de Emissão",
      "Due / Valid Until": "Vencimento / Válido Até",
      "Currency": "Moeda",
      "Discount (%)": "Desconto (%)",
      "Security": "Segurança",
      "← Prev": "← Anterior",
      "Next →": "Seguinte →",
      "✨ Load Demo App Screenshot": "✨ Carregar Captura Demo"
    },

    es: {
      // Nav & Hero
      "Apps": "Apps",
      "AI Directory": "Directorio IA",
      "Stack Finder": "Stack Finder",
      "Tutorials": "Tutoriales",
      "Vlog": "Vlog",
      "Pro Kits": "Cursos y Kits",
      "Services": "Servicios",
      "Gear": "Equipo",
      "Contact": "Contacto",
      "← Back to Mia's Corner": "← Volver a Mia's Corner",
      "← Mia's Corner": "← Mia's Corner",
      "Smart AI Tools , Step-by-Step Guides & Everyday Tech": "Herramientas de IA, Guías Paso a Paso y Tecnología Práctica",
      "Smart AI Tools, Step-by-Step Guides & Everyday Tech": "Herramientas de IA, Guías Paso a Paso y Tecnología Práctica",
      "Explore 15 Free Browser Apps →": "Explorar 15 Apps Gratis →",
      "Browse Pro Courses & Kits": "Ver Cursos y Kits Pro",

      // Section Headings (H2)
      "There's a Mia Pick For That": "Hay una Elección de Mia Para Eso",
      "Mia's Free Browser Studio Suite (15 Apps)": "Suite de Estudio Gratis en tu Navegador (15 Apps)",
      "Interactive Creator Studio Apps": "Apps Interactivas de Estudio (Gratis)",
      "Mia's AI Stack Finder": "Buscador de Stack IA de Mia",
      "Top AI Creator Tools": "Mejores Herramientas de IA",
      "Step-by-Step Tutorials": "Tutoriales Paso a Paso",
      "Mia's Vlog & Tech Dispatches": "Vlog y Notas Técnicas de Mia",
      "Mia's Pro Starter Kits & Courses (€2.99–€7.99)": "Cursos y Kits Pro de Mia (€2,99–€7,99)",
      "Custom Reels, Visualizers & AI Setup Packs": "Packs de Reels, Visualizers y Setup IA",
      "Desk, Travel & Smart Home Picks": "Selección de Escritorio, Viaje y Hogar",
      "Our Music & Creative Worlds": "Nuestros Mundos Musicales y Creativos",
      "Official Contact & Collaborations": "Contacto Oficial y Colaboraciones",

      // Section Kickers
      "🎛️ 15 Interactive Browser Tools · 100% Private · €0 Server": "🎛️ 15 Herramientas en el Navegador · 100% Privadas · 0 € Servidor",
      "⚡ Interactive Recommender": "⚡ Recomendador Interactivo",
      "🚀 Handpicked AI Software": "🚀 Software de IA Seleccionado",
      "💎 Pro Blueprints · Instant Download": "💎 Cursos y Kits Pro · Descarga Inmediata",
      "⚡ Done-For-You Studio Packs · 48h Delivery": "⚡ Packs Hechos Para Ti · Entrega 48h",
      "🛒 Curated Everyday Tech": "🛒 Tecnología Práctica Seleccionada",

      // Section Subtitles
      "Pick what you want to create or upgrade right now — get an instant 3-step blueprint and the exact tool to start.": "Elige qué quieres crear o mejorar ahora — obtén un plan en 3 pasos y la herramienta exacta para empezar.",
      "Clean, practical gear categories handpicked for creators, travelers, and cozy home offices.": "Categorías prácticas de equipo seleccionadas para creadores, viajeros y escritorios minimalistas.",

      // Stack Finder
      "What do you want to build or upgrade today?": "¿Qué quieres crear o mejorar hoy?",
      "🎙️ Realistic AI Voices": "🎙️ Voces IA Realistas",
      "🧩 AI Images/Video (No GPU)": "🧩 Imágenes/Video IA (Sin GPU)",
      "🎬 Cinematic AI Motion": "🎬 Movimiento Cinematográfico IA",
      "🖥️ Minimalist Desk Setup": "🖥️ Escritorio Minimalista",
      "✈️ Smart Travel Kit": "✈️ Kit de Viaje Inteligente",
      "🔒 Privacy & Deep Focus": "🔒 Privacidad y Enfoque",

      // 15 Studio App Titles (H3)
      "Audio Visualizer Studio": "Estudio de Audio Visualizer",
      "Business Card & Flyer Studio": "Tarjetas de Visita y Flyers (PDF)",
      "Pin & Thumbnail Studio": "Estudio de Pins y Miniaturas",
      "Branded QR Code Studio": "Estudio de Códigos QR con Marca",
      "Instant Invoice & Quote Studio": "Facturas y Presupuestos en PDF",
      "Social Carousel Studio": "Estudio de Carruseles Sociales",
      "Social Banner & Cover Studio": "Estudio de Banners y Portadas",
      "Restaurant Menu & Price List Studio": "Menús de Restaurante y Listas de Precios",
      "Screenshot & Device Mockup Studio": "Mockups de Capturas y Dispositivos",
      "Certificate & Diploma Studio": "Estudio de Certificados y Diplomas",
      "Pro Email Signature Generator": "Generador de Firmas de Email",
      "€0 Link-in-Bio Page Generator": "Generador de Página Link-in-Bio (0 €)",
      "Minimalist ATS CV / Resume Studio": "Creador de CV / Currículum ATS",
      "Minimalist Logo & Brand Mark Studio": "Estudio de Logotipos Minimalistas",
      "Event Poster & Invite Studio": "Estudio de Invitaciones y Carteles",

      // 15 Studio App Descriptions (P)
      "Turn any MP3/WAV (or Demo Synth Beat) into a 16:9 YouTube or 9:16 Reels/TikTok audio-reactive video across 4 Studio + 4 Seasonal themes with WebM + Audio export.": "Convierte cualquier MP3/WAV en un video reactivo 16:9 YouTube o 9:16 Reels/TikTok con 4 temas Estudio + 4 de Temporada y exportación WebM con audio.",
      "Design Front & Back EU Business Cards (85×55 mm) & A5 Promo Flyers with 9 pro themes, live custom colors, logo upload & duplex A4 sheets with crop marks.": "Diseña Tarjetas de Visita Doble Cara (85×55 mm) y Flyers A5 con 9 temas pro, colores en vivo, tu logo y hoja A4 dúplex lista para imprenta con marcas de corte.",
      "Design crisp, high-CTR Pinterest Pins (1000×1500) and YouTube Thumbnails (1280×720) with dark editorial themes, background photos & instant PNG export.": "Diseña Pins de Pinterest (1000×1500) y Miniaturas de YouTube (1280×720) de alto impacto con temas editoriales, fotos de fondo y exportación PNG al instante.",
      "Generate scannable QR codes for URLs, Wi-Fi, WhatsApp & vCards with custom colors, rounded/dot modules, center logo upload, frame labels & SVG/PNG export.": "Genera códigos QR reales para Web, Wi-Fi, WhatsApp y Contactos con colores propios, módulos redondeados, logo central y exportación PNG + SVG.",
      "Create clean Invoices & Quotes with your logo, multi-row items, automatic IVA/VAT & discount totals (€, $, £, R$), custom brand colors & 1-click A4 PDF.": "Crea Facturas y Presupuestos limpios con tu logo, múltiples líneas, cálculo automático de IVA y descuentos (€, $, £, R$) y PDF A4 en un clic.",
      "Build up to 8 cohesive swipeable slides (1080×1350 or 1080×1080) with author avatar, 6 editorial presets, live custom colors & 1-click all-slides PNG export.": "Crea hasta 8 diapositivas para Instagram/LinkedIn (1080×1350 o 1080×1080) con avatar, 6 estilos editoriales, colores en vivo y descarga de todas en PNG.",
      "Exact-pixel banners (YouTube 2560×1440 with Safe-Zone guide, LinkedIn, X, Twitch & Facebook) with logo/photo upload, custom colors & full-res PNG export.": "Banners con medidas exactas (YouTube 2560×1440 con guía Safe-Zone, LinkedIn, X, Twitch y Facebook) con logo/foto, colores en vivo y PNG en alta resolución.",
      "Design café menus, restaurant cards or salon price lists across 5 editorial themes + custom colors, with categorized sections & 300 DPI PNG / A4 PDF export.": "Diseña cartas de café/restaurante o listas de precios en 5 temas editoriales + colores en vivo, secciones organizadas y exportación PNG 300 DPI / PDF A4.",
      "Drop or paste any screenshot into a sleek macOS window, iPhone 15 frame or floating card over custom studio gradients — ready for Gumroad, Product Hunt & X.": "Pega cualquier captura en una ventana macOS, marco iPhone 15 o tarjeta flotante sobre degradados de estudio — listo para Gumroad, Product Hunt y X.",
      "Generate print-ready course & workshop certificates (2480×1754) with classic or modern borders, logo/seal upload, credential ID & A4 Landscape PDF/PNG export.": "Genera certificados y diplomas listos para imprimir (A4 horizontal 300 DPI) con bordes clásicos o modernos, sello/logo y exportación PDF/PNG.",
      "Build email-safe HTML signatures across 4 clean layouts with avatar, social links, custom brand accent & 1-click Rich HTML copy straight into Gmail or Outlook.": "Crea firmas de correo HTML compatibles con Gmail, Outlook y Apple Mail en 4 diseños limpios, avatar, redes sociales y copia en un clic.",
      "Visually build your own mobile Link-in-Bio page (avatar, WhatsApp button, unlimited links, 6 themes) and export a single index.html ready for €0 Netlify/GitHub hosting.": "Crea visualmente tu página Link-in-Bio (avatar, botón WhatsApp, enlaces ilimitados, 6 temas) y exporta un único index.html listo para hosting gratis (0 €).",
      "Craft a crisp, recruiter-friendly A4 Resume across 4 modern layouts with custom accent colors, optional photo, skills tags & instant print-ready A4 PDF export.": "Crea un currículum A4 limpio y optimizado para reclutadores (ATS) en 4 diseños modernos, colores propios, foto opcional y PDF A4 al instante.",
      "Create crisp vector logos & app icons with 18+ geometric symbols, monograms, 5 layouts, live colors & transparent 2K PNG + SVG export.": "Crea logotipos vectoriales e iconos de app con 18+ símbolos geométricos, monogramas, 5 diseños, colores en vivo y exportación PNG 2K transparente + SVG.",
      "Design birthday, wedding, party & seasonal invites (Christmas, New Year) in WhatsApp/IG Story 9:16 & A5 300 DPI Print PDF formats.": "Diseña invitaciones y carteles de cumpleaños, bodas, fiestas, Navidad y Año Nuevo en Story 9:16 (WhatsApp/IG) y Tarjeta A5 300 DPI PDF.",

      // Gumroad Kits & Services
      "Build Your Own Local JARVIS (A to Z)": "Construye Tu Propio JARVIS Local (de la A a la Z)",
      "AI Content Factory: Reels, Shorts & Posts": "Fábrica de Contenido IA: Reels, Shorts y Posts",
      "3-in-1 €0-Hosting Website Templates Pack": "Pack 3-en-1 Plantillas Web (Hosting 0 €)",
      "AI From Zero to Pro (Beginner Course)": "IA de Cero a Pro (Curso Principiante)",
      "Build Anything With AI Agents (Advanced)": "Construye Todo con Agentes IA (Avanzado)",
      "Local AI Video Starter Kit (Wan 2.2)": "Kit Inicial de Video IA Local (Wan 2.2)",
      "Studio Narration & Audio Mastering Kit": "Kit de Narración y Masterización de Audio",
      "Creator Traffic Flywheel (Pinterest SEO)": "Motor de Tráfico Orgánico (Pinterest SEO)",
      "Consistent Character & Flux Prompt Bible": "Biblia de Personaje Consistente y Flux",
      "Minimalist Desk & Smart Travel Blueprint": "Guía Escritorio Minimalista y Viaje",
      "5 Custom Reels / Shorts or Music Visualizers": "5 Reels / Shorts o Music Visualizers a Medida",
      "12 Reels / Visualizers + Thumbnails Pack": "Pack 12 Reels / Visualizers + Miniaturas",
      "Custom AI Automation & €0-Hosting Website": "Automatización IA o Web a Medida (0 €/mes)",

      // Gear Categories
      "Minimalist Desk Setup": "Escritorio Minimalista",
      "Cozy Ambient Lighting": "Iluminación Ambiental",
      "Smart Travel Tech": "Tecnología de Viaje",
      "Privacy & Security": "Privacidad y Seguridad",
      "Focus & Productivity": "Enfoque y Productividad",
      "Smart Home Finds": "Hogar Inteligente",

      // Buttons & CTAs
      "Try Live Free →": "Probar Gratis →",
      "Read Free Intro (EN / PT)": "Leer Intro Gratis",
      "👁️ Preview Inside": "👁️ Ver Por Dentro",
      "Get Flagship Course (EN + PT)": "Obtener Curso JARVIS",
      "Get Content Factory (EN + PT)": "Obtener Content Factory",
      "Get Templates + Pro Pass": "Obtener Plantillas + Pro Pass",
      "Get Level 1 Course (EN + PT)": "Obtener Curso Nivel 1",
      "Get Level 2 Course (EN + PT)": "Obtener Curso Nivel 2",
      "Get Instant ZIP": "Descargar ZIP",
      "Request Pack via Email": "Pedir Pack por Email",
      "Request Pro Pack via Email": "Pedir Pro Pack por Email",
      "Book Custom Setup": "Reservar Setup a Medida",
      "Browse on Amazon": "Ver en Amazon",
      "Unlock": "Desbloquear",
      "FREE MODE": "MODO GRATIS",
      "PRO UNLOCKED ✓": "PRO ACTIVO ✓",
      "Get Pro Pass on Gumroad →": "Obtener Pro Pass en Gumroad →",
      "Get Pro Pass (Included w/ Kit) →": "Obtener Pro Pass (Incluido en el Kit) →",

      // In-App Studio UI Labels, Buttons & Controls (60+ strings)
      "Download PNG": "Descargar PNG",
      "Print / Save A4 PDF": "Imprimir / Guardar PDF A4",
      "🖨️ Print / Save A4 PDF": "🖨️ Imprimir / Guardar PDF A4",
      "🖨️ Print / Save A4 Landscape PDF": "🖨️ Imprimir / Guardar PDF A4 Horizontal",
      "🖨️ Print / Save A5 PDF": "🖨️ Imprimir / Guardar PDF A5",
      "⬇ Download High-Res PNG": "⬇ Descargar PNG Alta Res.",
      "⬇ Download 300 DPI PNG": "⬇ Descargar PNG 300 DPI",
      "⬇️ Download 300 DPI PNG": "⬇️ Descargar PNG 300 DPI",
      "⬇ Download 1200×1400 PNG": "⬇ Descargar PNG 1200×1400",
      "⬇ Download 2000×2000 PNG": "⬇ Descargar PNG 2000×2000",
      "⬇ Download Current Slide PNG": "⬇ Descargar Diapositiva PNG",
      "📦 Download All Slides PNG": "📦 Descargar Todas las Diapositivas PNG",
      "⬇ Export Full-Res PNG": "⬇ Exportar PNG Alta Res.",
      "⬇ Export Crisp PNG": "⬇ Exportar PNG Nítido",
      "Download SVG": "Descargar SVG",
      "⬇ Download Crisp Vector SVG": "⬇ Descargar SVG Vectorial",
      "✦ Download Crisp Vector SVG": "✦ Descargar SVG Vectorial",
      "Download index.html": "Descargar index.html",
      "⬇️ Download Standalone index.html": "⬇️ Descargar index.html Independiente",
      "Copy HTML": "Copiar HTML",
      "</> Copy Raw HTML": "</> Copiar HTML Sin Formato",
      "📋 Copy Signature (Gmail / Outlook)": "📋 Copiar Firma (Gmail / Outlook)",
      "Front": "Anverso",
      "Back": "Reverso",
      "🪪 Front (Frente)": "🪪 Frente",
      "🔁 Back (Verso)": "🔁 Reverso",
      "⬇ Front PNG (300 DPI)": "⬇ PNG Frente (300 DPI)",
      "⬇ Back PNG (300 DPI)": "⬇ PNG Reverso (300 DPI)",
      "Themes": "Temas",
      "Colors": "Colores",
      "Live Custom Colors": "Colores Personalizados en Vivo",
      "Background": "Fondo",
      "Accent": "Acento",
      "Text": "Texto",
      "Upload Logo": "Subir Logo",
      "📷 Upload Logo": "📷 Subir Logo",
      "📷 Upload Photo / Logo": "📷 Subir Foto / Logo",
      "Format": "Formato",
      "Reset": "Restablecer",
      "Reset to preset": "Restablecer tema",
      "Preview": "Vista previa",
      "▶ Play Preview": "▶ Reproducir Vista Previa",
      "Export": "Exportar",
      "⏺ Start Video Export": "⏺ Iniciar Exportación Video",
      "Add Slide": "Añadir Diapositiva",
      "Add Item": "Añadir Elemento",
      "+ Add Row": "+ Añadir Fila",
      "+ Add Link": "+ Añadir Enlace",
      "+ Add Role": "+ Añadir Puesto",
      "+ Add Education": "+ Añadir Formación",
      "Remove": "Eliminar",
      "✕ Remove": "✕ Eliminar",
      "Unlock Pro": "Desbloquear Pro",
      "⚡ Pro Pass · Remove Watermark": "⚡ Pro Pass · Quitar Marca de Agua",
      "⚡ Pro Pass · Remove Footer Credit": "⚡ Pro Pass · Quitar Crédito del Pie",
      "Enter your Pro Pass key...": "Introduce tu clave Pro Pass...",
      "Email": "Correo",
      "Website": "Sitio Web",
      "Phone": "Teléfono",
      "Full Name": "Nombre Completo",
      "Location": "Ubicación",
      "Brand Name": "Nombre de Marca",
      "Job Title": "Puesto / Cargo",
      "Headline": "Titular Principal",
      "Tagline / Role": "Subtítulo / Cargo",
      "Artist Name": "Nombre del Artista",
      "Track Title": "Título de la Pista",
      "Issue Date": "Fecha de Emisión",
      "Due / Valid Until": "Vencimiento / Válido Hasta",
      "Currency": "Moneda",
      "Discount (%)": "Descuento (%)",
      "Security": "Seguridad",
      "← Prev": "← Anterior",
      "Next →": "Siguiente →",
      "✨ Load Demo App Screenshot": "✨ Cargar Captura Demo"
    }
  };

  function norm(str) {
    return String(str || "").replace(/\s+/g, " ").trim();
  }

  function collectNodes() {
    const selectors = [
      "nav a",
      "header a",
      "h1",
      "h2",
      "h3",
      ".sec-kicker",
      ".sec-sub",
      ".card p",
      ".card-foot span",
      ".card-foot button",
      ".goal-chip",
      ".hero-actions a",
      "#pro-unlock-btn",
      "#pro-pill",
      "#pro-badge-pill",
      ".pro-link",
      ".finder-box > div:first-child",
      "label",
      "button",
      ".section-label span",
      ".tab-btn"
    ].join(", ");
    return Array.prototype.slice.call(document.querySelectorAll(selectors));
  }

  function applyLang(lang) {
    try {
      localStorage.setItem("mia_site_lang", lang);
    } catch (e) {}
    document.documentElement.lang = lang;

    collectNodes().forEach(function (el) {
      if (el.closest(".mia-lang-pill")) return;
      if (el.querySelector("input, select, textarea, svg, canvas, img")) return;
      const currentNorm = norm(el.textContent);
      if (!currentNorm) return;
      if (!el.dataset.origEn) {
        el.dataset.origEn = currentNorm;
        el.dataset.origHtml = el.innerHTML;
      }
      const orig = el.dataset.origEn;
      if (lang === "en") {
        if (el.dataset.i18nTranslated === "1" && el.dataset.origHtml) {
          el.innerHTML = el.dataset.origHtml;
          el.dataset.i18nTranslated = "0";
        }
      } else if (MAP[lang] && Object.prototype.hasOwnProperty.call(MAP[lang], orig)) {
        el.textContent = MAP[lang][orig];
        el.dataset.i18nTranslated = "1";
      }
    });

    document.querySelectorAll("input[placeholder]").forEach(function (inp) {
      if (!inp.dataset.origPlaceholder) {
        inp.dataset.origPlaceholder = norm(inp.placeholder);
      }
      const origPh = inp.dataset.origPlaceholder;
      if (lang === "en") {
        if (inp.dataset.i18nPhTranslated === "1") {
          inp.placeholder = origPh;
          inp.dataset.i18nPhTranslated = "0";
        }
      } else if (MAP[lang] && Object.prototype.hasOwnProperty.call(MAP[lang], origPh)) {
        inp.placeholder = MAP[lang][origPh];
        inp.dataset.i18nPhTranslated = "1";
      }
    });

    document.querySelectorAll(".mia-lang-pill button").forEach(function (b) {
      const active = b.dataset.lang === lang;
      b.style.background = active ? "linear-gradient(135deg,#38bdf8,#a78bfa)" : "transparent";
      b.style.color = active ? "#050810" : "#cbd5e1";
    });
  }

  function mountSwitcher() {
    if (document.querySelector(".mia-lang-pill")) return;
    const pill = document.createElement("div");
    pill.className = "mia-lang-pill";
    pill.style.cssText =
      "position:fixed;top:14px;right:16px;z-index:9500;display:inline-flex;gap:3px;padding:4px;border-radius:999px;background:rgba(9,14,26,0.92);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,0.38);box-shadow:0 8px 24px rgba(0,0,0,0.4);";
    [
      ["en", "🇬🇧 EN"],
      ["pt", "🇵🇹 PT"],
      ["es", "🇪🇸 ES"]
    ].forEach(function (pair) {
      const code = pair[0], label = pair[1];
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.lang = code;
      b.textContent = label;
      b.style.cssText =
        "border:none;background:transparent;color:#cbd5e1;padding:5px 10px;border-radius:999px;font-size:11.5px;font-weight:800;cursor:pointer;transition:.15s;";
      b.addEventListener("click", function () {
        applyLang(code);
      });
      pill.appendChild(b);
    });
    document.body.appendChild(pill);
  }

  function init() {
    mountSwitcher();
    let saved = null;
    try {
      saved = localStorage.getItem("mia_site_lang");
    } catch (e) {}
    const nav = (navigator.language || "en").toLowerCase();
    const initial = saved || (nav.startsWith("pt") ? "pt" : nav.startsWith("es") ? "es" : "en");
    applyLang(initial);
    // Re-run once shortly after so dynamically injected buttons (e.g. kit-preview.js) also translate
    setTimeout(function () {
      applyLang(localStorage.getItem("mia_site_lang") || initial);
    }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
