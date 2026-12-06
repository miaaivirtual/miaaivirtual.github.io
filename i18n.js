// Mia's Corner — Full Trilingual Switcher (EN / PT / ES) with auto-detection
(function () {
  "use strict";

  const MAP = {
    pt: {
      // Topbar, HUD & Hero
      "ENERGY MODE:": "MODO ENERGIA:",
      "Apps": "Apps",
      "AI Directory": "Diretório IA",
      "Stack Finder": "Stack Finder",
      "Tutorials": "Tutoriais",
      "Masterclasses": "Masterclasses",
      "Vlog": "Vlog",
      "Music": "Música",
      "Pro Kits": "Cursos & Kits",
      "Services": "Serviços",
      "Gear": "Equipamento",
      "Contact": "Contacto",
      "⌘K Search": "⌘K Pesquisar",
      "← Back to Mia's Corner": "← Voltar ao Mia's Corner",
      "← Mia's Corner": "← Mia's Corner",
      "✨ Welcome to Mia's Corner": "✨ Bem-vindo ao Mia's Corner",
      "Smart AI Tools , Step-by-Step Guides & Everyday Tech": "Ferramentas de IA, Guias Passo a Passo & Tecnologia Prática",
      "Smart AI Tools, Step-by-Step Guides & Everyday Tech": "Ferramentas de IA, Guias Passo a Passo & Tecnologia Prática",
      "Hey, I'm Mia! This is my digital studio — where I share the exact AI workflows, minimalist desk setups, smart travel gear, and practical tutorials I actually love. No fluff, just clear steps you can try today.": "Olá, sou a Mia! Este é o meu estúdio digital — onde partilho os fluxos de IA, setups minimalistas, tecnologia de viagem e tutoriais práticos que realmente uso. Sem rodeios, só passos claros para experimentares hoje.",
      "⚡ Open 15 Free Tools (No Sign-Up) →": "⚡ Abrir 15 Ferramentas Grátis (Sem Registo) →",
      "✨ No Account · No Sign-Up · Works in 60 Seconds": "✨ Sem Conta · Sem Registo · Funciona em 60 Segundos",
      "⚡ Build My AI Stack": "⚡ Montar o Meu Stack IA",
      "📘 Explore Tutorials": "📘 Explorar Tutoriais",
      "Explore 15 Free Browser Apps →": "Explorar 15 Apps Grátis →",
      "Browse Pro Courses & Kits": "Ver Cursos & Kits Pro",
      "⚡ NEURAL CORE · ONLINE": "⚡ NÚCLEO NEURAL · ONLINE",
      "🎙️ VOICE LAB · READY": "🎙️ LAB DE VOZ · PRONTO",
      "AI Workflows, Tutorials & Live Hub": "Fluxos IA, Tutoriais & Estúdio Live",

      // Directory Controls
      "🔎 Curated AI Radar · Zero Noise": "🔎 Radar IA Curado · Zero Ruído",
      "Search 20+ hand-vetted AI tools & local models by real task, VRAM & price — and bookmark your own custom stack.": "Pesquisa 20+ ferramentas de IA e modelos locais testados por tarefa, VRAM e preço — e guarda o teu stack personalizado.",
      "Describe any task: e.g. clone voice, local video, no gpu, music, study focus, travel...": "Descreve uma tarefa: ex. clonar voz, vídeo local, sem GPU, música, foco, viagem...",
      "📋 Share My Stack": "📋 Partilhar o Meu Stack",
      "All Tasks": "Todas as Tarefas",
      "🎙️ Voice & Audio": "🎙️ Voz & Áudio",
      "🎬 AI Video": "🎬 Vídeo IA",
      "🧩 Image & Workflows": "🧩 Imagem & Fluxos",
      "🎵 Music": "🎵 Música",
      "✍️ Productivity": "✍️ Produtividade",
      "🛒 Gear & Travel": "🛒 Equipamento & Viagem",
      "Any Price": "Qualquer Preço",
      "★ Mia's Picks": "★ Escolhas da Mia",
      "100% Free": "100% Grátis",
      "Free Tier / Pro": "Grátis / Pro",
      "Open Source · Local": "Open Source · Local",

      // Section Headings (H2)
      "There's a Mia Pick For That": "Há uma Escolha da Mia Para Isso",
      "Mia's Free Browser Studio Suite (15 Apps)": "Suite de Estúdio Grátis no Browser (15 Apps)",
      "Make What You Need in 60 Seconds": "Cria o Que Precisas em 60 Segundos",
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
      "✨ 15 Free Online Tools · Private & Instant": "✨ 15 Ferramentas Online Grátis · Privadas e Imediatas",
      "⚡ Interactive Recommender": "⚡ Recomendador Interativo",
      "🚀 Handpicked AI Software": "🚀 Software de IA Selecionado",
      "📘 Practical Guides": "📘 Guias Práticos",
      "🎥 Behind the Studio": "🎥 Bastidores do Estúdio",
      "💎 Pro Blueprints · Instant Download": "💎 Cursos & Kits Pro · Download Imediato",
      "⚡ Done-For-You Studio Packs · 48h Delivery": "⚡ Packs Feitos Por Nós · Entrega 48h",
      "🛒 Curated Everyday Tech": "🛒 Tecnologia Prática Selecionada",

      // Section Subtitles
      "Pick what you want to create or upgrade right now — get an instant 3-step blueprint and the exact tool to start.": "Escolhe o que queres criar ou melhorar agora — recebe um plano imediato em 3 passos e a ferramenta exata.",
      "The core creative platforms powering modern voices, workflows, and cinematic visuals.": "As plataformas criativas essenciais para vozes realistas, fluxos de trabalho e visuais cinematográficos.",
      "Clear, beginner-friendly walkthroughs with copyable prompts and checklists you can follow in minutes.": "Guias claros para iniciantes, com prompts prontos a copiar e checklists que podes seguir em minutos.",
      "Short essays, AI history discoveries, and studio notes — built to inspire and easy to share on Facebook.": "Notas curtas, descobertas da história da IA e dicas de estúdio — fáceis de partilhar nas redes.",
      "Skip weeks of trial and error — bilingual visual courses with real photography (EN + PT), ComfyUI JSON workflows, FFmpeg mastering scripts & Pinterest SEO systems. Secure instant checkout via Gumroad.": "Poupa semanas de tentativa e erro — cursos visuais bilingues com fotografia real (PT + EN), fluxos ComfyUI JSON, scripts FFmpeg e sistemas Pinterest SEO. Download imediato e seguro via Gumroad.",
      "Prefer us to build it for you? Fast, clean creator production & AI automation setups — request by email and get a reply within 24h. (PT: Preferes que façamos por ti? Packs rápidos de Reels/Visualizers e configuração de IA/Sites — pede por email!)": "Preferes que façamos por ti? Produção rápida de Reels/Visualizers e configuração de automações IA ou sites — pede por email e recebe resposta em 24h.",
      "Clean, practical gear categories handpicked for creators, travelers, and cozy home offices.": "Categorias práticas de equipamento selecionadas para criadores, viajantes e escritórios minimalistas.",
      "From late-night Outlaw Country and Viking epics to Afro House, Latin Urban & Lumi bedtime stories.": "Do Outlaw Country noturno e épicos Vikings ao Afro House, Latin Urban e histórias infantis da Lumi.",

      // Stack Finder
      "What do you want to build or upgrade today?": "O que queres criar ou melhorar hoje?",
      "🎙️ Realistic AI Voices": "🎙️ Vozes IA Realistas",
      "🧩 AI Images/Video (No GPU)": "🧩 Imagens/Vídeo IA (Sem GPU)",
      "🎬 Cinematic AI Motion": "🎬 Movimento Cinematográfico IA",
      "🖥️ Minimalist Desk Setup": "🖥️ Secretária Minimalista",
      "✈️ Smart Travel Kit": "✈️ Kit de Viagem Inteligente",
      "🔒 Privacy & Deep Focus": "🔒 Privacidade & Foco Profundo",

      // Apps Goal Filter Bar
      "✨ All 15 Tools": "✨ Todas as 15 Ferramentas",
      "🏪 For Your Business": "🏪 Para o Teu Negócio",
      "📱 Social Media & Music": "📱 Redes Sociais & Música",
      "🎉 Everyday & Career": "🎉 Dia a Dia & Carreira",

      // 15 Studio App Pills (Human-Friendly)
      "Music Videos · 8 Themes": "Vídeos Musicais · 8 Temas",
      "Ready to Print · Front & Back": "Pronto a Imprimir · Frente & Verso",
      "Pinterest & YouTube Covers": "Capas Pinterest & YouTube",
      "Wi-Fi · WhatsApp · Links": "Wi-Fi · WhatsApp · Links",
      "Invoices & Quotes · PDF": "Faturas & Orçamentos · PDF",
      "Instagram & LinkedIn Slides": "Slides Instagram & LinkedIn",
      "YouTube · LinkedIn · X · Facebook": "YouTube · LinkedIn · X · Facebook",
      "Cafés · Salons · Print PDF": "Cafés · Salões · PDF Impressão",
      "Phone & Laptop Frames": "Molduras Telemóvel & Portátil",
      "Courses · Awards · Print PDF": "Cursos · Prémios · PDF Impressão",
      "Free Forever · Mobile Ready": "Grátis Para Sempre · Mobile",
      "Job-Ready · Clean A4 PDF": "Pronto a Enviar · PDF A4 Limpo",
      "Logos · Icons · Transparent PNG": "Logótipos · Ícones · PNG Transparente",
      "WhatsApp Story & Printable Card": "Story WhatsApp & Cartão Imprimível",

      // 15 Studio App Titles (Human-Friendly)
      "Music Video Visualizer": "Criador de Vídeos Musicais",
      "Business Card & Flyer Maker": "Cartões de Visita & Flyers",
      "Pin & Thumbnail Maker": "Criador de Pins & Thumbnails",
      "Custom QR Code Maker": "Gerador de QR Codes Personalizados",
      "Simple Invoice & Quote Maker": "Criador de Faturas & Orçamentos",
      "Social Carousel Maker": "Criador de Carrosséis Sociais",
      "Channel Banner & Cover Maker": "Criador de Banners & Capas",
      "Menu & Price List Maker": "Criador de Menus & Preçários",
      "Screenshot Mockup Maker": "Criador de Mockups de Ecrã",
      "Certificate & Award Maker": "Criador de Certificados & Diplomas",
      "Email Signature Maker": "Criador de Assinaturas de Email",
      "Free Link-in-Bio Page Maker": "Criador de Página Link-in-Bio",
      "CV & Resume Maker": "Criador de CV & Currículo",
      "Simple Logo & Icon Maker": "Criador de Logótipos & Ícones",
      "Birthday & Event Invite Maker": "Criador de Convites & Festas",

      // 15 Studio App Descriptions (Human-Friendly)
      "Drop in any song or voice clip and turn it into a moving music video for YouTube, TikTok, or Reels in under a minute — ready to download and share.": "Carrega qualquer música ou áudio e transforma-o num vídeo animado para YouTube, TikTok ou Reels em menos de um minuto — pronto a descarregar e partilhar.",
      "Design sharp double-sided business cards and promo flyers for your shop or freelance work. Add your logo, pick your colors, and save a print-ready PDF.": "Cria cartões de visita frente e verso e flyers promocionais para a tua loja ou serviço. Adiciona o teu logótipo, escolhe as cores e guarda um PDF pronto a imprimir.",
      "Make eye-catching Pinterest pins and YouTube video covers that people actually click. Add your photo, bold title, and download a crisp image in seconds.": "Cria pins para o Pinterest e capas de YouTube apelativas que chamam a atenção. Adiciona a tua foto, um título forte e descarrega a imagem em segundos.",
      "Create scannable QR codes for your website, café Wi-Fi, WhatsApp chat, or contact card — styled with your brand colors, center logo, and a neat label.": "Cria códigos QR prontos a ler para o teu site, Wi-Fi do café, WhatsApp ou contacto — com as cores da tua marca, logótipo no centro e legenda.",
      "Send clean, professional invoices and client quotes in 60 seconds. Add your logo and items — taxes, discounts, and totals calculate automatically in €, $, £, or R$.": "Envia faturas e orçamentos limpos e profissionais em 60 segundos. Adiciona o teu logótipo e itens — impostos, descontos e totais são calculados automaticamente em €, $, £ ou R$.",
      "Turn your tips or story into up to 8 swipeable slides for Instagram or LinkedIn with your profile photo and matching colors — then download every slide in one click.": "Transforma as tuas dicas ou história em até 8 slides para Instagram ou LinkedIn com a tua foto de perfil e cores coordenadas — e descarrega tudo num clique.",
      "Build perfectly sized cover banners for YouTube, LinkedIn, X, Twitch, or Facebook so your text never gets awkwardly cut off on phones or laptops.": "Cria capas e banners com as medidas certas para YouTube, LinkedIn, X, Twitch ou Facebook para que o teu texto nunca fique cortado no telemóvel ou computador.",
      "Create a warm, easy-to-read menu for your café, restaurant, or beauty salon. Organize your items and prices, match your style, and print or share online.": "Cria uma ementa ou tabela de preços elegante e fácil de ler para o teu café, restaurante ou salão. Organiza os itens, ajusta o estilo e imprime ou partilha online.",
      "Paste any screenshot and instantly place it inside a clean laptop or iPhone frame over a smooth studio background — perfect for showcasing apps, websites, or products.": "Cola qualquer captura de ecrã e coloca-a de imediato numa moldura elegante de portátil ou iPhone com fundo de estúdio — ideal para apresentar apps, sites ou produtos.",
      "Celebrate students, team members, or workshop guests with a polished certificate. Pick a classic or modern border, add your logo or seal, and print in seconds.": "Celebra alunos, colegas ou participantes de workshops com um certificado elegante. Escolhe uma moldura clássica ou moderna, adiciona o logótipo e imprime em segundos.",
      "Look polished in every email you send. Add your photo, role, phone, and social links, then copy and paste your signature straight into Gmail, Outlook, or Apple Mail.": "Passa uma imagem profissional em cada email que envias. Adiciona foto, cargo, telefone e redes sociais, e cola a assinatura diretamente no Gmail, Outlook ou Apple Mail.",
      "Put all your important links, photo, and a direct WhatsApp button on one clean mobile page — download your ready-to-publish file with zero monthly fees.": "Reúne todos os teus links importantes, foto e botão direto de WhatsApp numa página limpa para telemóvel — descarrega o ficheiro pronto a publicar sem mensalidades.",
      "Build a clear, modern resume that hiring managers can scan effortlessly. Choose from 4 clean layouts, add an optional photo and skills, and download a print-ready PDF.": "Cria um currículo claro e moderno que os recrutadores leem sem esforço. Escolhe entre 4 layouts limpos, adiciona foto opcional e competências, e descarrega em PDF.",
      "Create a clean, memorable logo or badge for your new business, side project, or channel. Pair 18 crisp symbols with curated color palettes and save with a transparent background.": "Cria um logótipo ou selo memorável para o teu negócio, projeto ou canal. Combina 18 símbolos nítidos com paletas selecionadas e guarda com fundo transparente.",
      "Make lovely birthday, party, dinner, or holiday invitations in a minute. Add a favorite photo and save a phone-ready WhatsApp invite plus a printable card.": "Cria convites bonitos para aniversários, festas, jantares ou feriados num minuto. Adiciona uma foto especial e guarda o convite para WhatsApp e versão imprimível.",

      // 15 Studio App Pills
      "60fps Web Audio · 8 Themes": "Web Audio 60fps · 8 Temas",
      "300 DPI · Front & Back PDF": "300 DPI · PDF Frente & Verso",
      "Pinterest 2:3 & YouTube 16:9": "Pinterest 2:3 & YouTube 16:9",
      "Wi-Fi · WhatsApp · SVG/PNG": "Wi-Fi · WhatsApp · SVG/PNG",
      "Invoices & Quotes · A4 PDF": "Faturas & Orçamentos · PDF A4",
      "Instagram 4:5 & LinkedIn": "Instagram 4:5 & LinkedIn",
      "YouTube · LinkedIn · X · Twitch": "YouTube · LinkedIn · X · Twitch",
      "A4 / A5 · 300 DPI PDF": "A4 / A5 · PDF 300 DPI",
      "macOS · iPhone 15 · 2K PNG": "macOS · iPhone 15 · PNG 2K",
      "A4 Landscape · 300 DPI": "A4 Paisagem · 300 DPI",
      "Gmail · Outlook · Apple Mail": "Gmail · Outlook · Apple Mail",
      "1-Click index.html · €0 Hosting": "index.html 1-Clique · 0 € Alojamento",
      "ATS-Friendly · A4 PDF": "Formato ATS · PDF A4",
      "2000×2000 PNG · Vector SVG": "PNG 2000×2000 · SVG Vetorial",
      "Story 9:16 · A5 300 DPI PDF": "Story 9:16 · PDF A5 300 DPI",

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
      "Design crisp logos, circular badges & app icons with 18 vector symbols, 5 layouts, 6 pro palettes, transparent background toggle & instant 2K PNG / Vector SVG export.": "Cria logótipos nítidos, selos circulares e ícones de app com 18 símbolos vetoriais, 5 layouts, 6 paletas pro, fundo transparente e exportação 2K PNG / SVG vetorial.",
      "Design birthday, wedding, party & seasonal invites (Christmas, New Year) in WhatsApp/IG Story 9:16 & A5 300 DPI Print PDF formats.": "Cria convites e cartazes de aniversário, casamento, festas, Natal e Ano Novo em formato Story 9:16 (WhatsApp/IG) e Cartão A5 300 DPI PDF.",
      "Create WhatsApp/IG Story invites (1080×1920) & A5 300 DPI print cards across 6 curated themes (Gala, Neon, Christmas & NYE) with cover photo upload & A5 PDF print.": "Cria convites Story 9:16 (1080×1920) e cartões A5 300 DPI em 6 temas selecionados (Gala, Néon, Natal e Ano Novo) com foto de capa e impressão PDF A5.",

      // Top AI Tools (#tools)
      "Most Popular": "Mais Popular",
      "Video Studio": "Estúdio Vídeo",
      "Studio-grade realistic AI voices, voice cloning, dubbing & custom sound effects in seconds.": "Vozes IA realistas de estúdio, clonagem de voz, dobragem e efeitos sonoros em segundos.",
      "Run pro node-based Flux & video AI workflows right in your browser — zero GPU hardware required.": "Corre fluxos profissionais de Flux e vídeo IA diretamente no browser — sem precisares de placa gráfica.",
      "Turn still frames into smooth, cinema-grade camera motion and next-gen visual storytelling.": "Transforma imagens estáticas em movimento de câmara cinematográfico e narrativa visual de nova geração.",
      "Try ElevenLabs": "Experimentar ElevenLabs",
      "Launch ComfyUI Cloud": "Abrir ComfyUI Cloud",
      "Explore Higgsfield": "Explorar Higgsfield",

      // Tutorials (#tutorials)
      "Free 1-Page Intro · EN & PT": "Intro Grátis 1 Página · PT & EN",
      "Beginners → Agents": "Iniciantes → Agentes",
      "9 min Pro Guide": "Guia Pro 9 min",
      "5 min read": "Leitura 5 min",
      "Audio & Voice": "Áudio & Voz",
      "6 min read": "Leitura 6 min",
      "4 min read": "Leitura 4 min",
      "Workspace": "Secretária",
      "Smart Travel": "Viagem Inteligente",
      "AI From Zero to Pro: ChatGPT, Claude, Gemini & Grok to AI Agents": "IA do Zero ao Pro: ChatGPT, Claude, Gemini & Grok até Agentes IA",
      "Start free in your browser in 5 minutes (EN & PT), learn the 4-Part Prompt Formula, and unlock our symbolic €2.99 complete bilingual mini-course.": "Começa grátis no browser em 5 minutos (PT & EN), aprende a Fórmula de Prompt em 4 Partes e descobre o nosso mini-curso bilingue completo por 2,99 €.",
      "2026 Masterclass: Local AI Video (Wan 2.2 vs LTX-Video vs Hunyuan)": "Masterclass 2026: Vídeo IA Local (Wan 2.2 vs LTX-Video vs Hunyuan)",
      "Full VRAM table (8–24 GB), exact ComfyUI GGUF node chain, SageAttention + TeaCache speedups, and Cloud GPU fallback.": "Tabela completa de VRAM (8–24 GB), cadeia exata de nós ComfyUI GGUF, aceleração SageAttention + TeaCache e alternativa Cloud GPU.",
      "How to Create Studio-Grade AI Voices & Narration in 5 Minutes": "Como Criar Vozes & Narrações IA de Estúdio em 5 Minutos",
      "My exact Stability, Similarity & pacing recipe in ElevenLabs so your YouTube, Reels, and stories sound genuinely human.": "A minha receita exata de Stability, Similarity e ritmo no ElevenLabs para o teu YouTube, Reels e histórias soarem humanos.",
      "How to Run Pro ComfyUI Workflows Without Buying a GPU": "Como Correr Fluxos ComfyUI Pro Sem Comprar Placa Gráfica",
      "Skip the $1,500 graphics card — here's how to set up consistent character & editorial pipelines in the cloud.": "Dispensa a gráfica de 1.500 $ — aprende a montar pipelines de personagem consistente e fotografia editorial na cloud.",
      "7 Minimalist Desk Setup Upgrades Under $40 That Save Your Eyes": "7 Melhorias de Secretária Minimalista Abaixo de 40 $ Que Poupam a Visão",
      "Warm lighting, clean cable routing, and distraction-free focus tools that turn any corner into a creative studio.": "Iluminação quente, cabos organizados e ferramentas de foco que transformam qualquer canto num estúdio criativo.",
      "The Ultimate Carry-On Tech & Digital Privacy Packing Checklist": "Checklist Definitiva de Tecnologia de Cabine & Privacidade Digital",
      "One universal charger, slim power, zero tangled cables, and simple privacy essentials for flights and remote work.": "Um carregador universal, powerbank fino, zero cabos emaranhados e essenciais de privacidade para voos e trabalho remoto.",
      "Open Pro Masterclass": "Abrir Masterclass Pro",
      "Read Full Guide": "Ler Guia Completo",

      // Vlog (#vlog)
      "AI History": "História da IA",
      "Studio Workflow": "Fluxo de Estúdio",
      "Creator Craft": "Arte do Criador",
      "1951: The Vacuum-Tube Neural Machine (SNARC)": "1951: A Máquina Neural a Válvulas (SNARC)",
      "Long before modern GPUs, Marvin Minsky & Dean Edmonds wired 40 artificial neurons out of vacuum tubes and surplus bomber parts. Every breakthrough starts scrappy.": "Muito antes das GPUs modernas, Marvin Minsky e Dean Edmonds ligaram 40 neurónios artificiais com válvulas e peças sobrantes. Todo grande avanço começa de forma artesanal.",
      "Local GPU vs Cloud GPU: When Each One Wins": "GPU Local vs GPU na Cloud: Quando Cada Uma Compensa",
      "Running Wan 2.2 locally with GGUF Q5_K_M + TeaCache is unbeatable for unlimited experimentation — but ComfyUI Cloud saves hours when you travel with a thin laptop.": "Correr Wan 2.2 localmente com GGUF Q5_K_M + TeaCache é imbatível para testar sem limites — mas o ComfyUI Cloud poupa horas quando viajas com um portátil fino.",
      "Why Audio Mixing Matters More Than 4K Video": "Porque o Som Bem Misturado Importa Mais do que Vídeo 4K",
      "Viewers forgive soft video, never harsh audio. Mastering voice at -14 LUFS and ducking music to -20 LUFS immediately gives your videos a cinema-grade polish.": "O público perdoa vídeo suave, nunca áudio agressivo. Masterizar voz a -14 LUFS e baixar a música para -20 LUFS dá logo acabamento de cinema.",
      "📋 Copy for Facebook": "📋 Copiar para Facebook",
      "Watch Vlog →": "Ver Vlog →",
      "Read Guide →": "Ler Guia →",

      // Gumroad Kits & Services (#kits & #services)
      "€7.99 · Flagship (EN + PT)": "7,99 € · Curso Principal (PT + EN)",
      "€4.99 · Creator Pro (EN + PT)": "4,99 € · Criador Pro (PT + EN)",
      "€4.99 · 3 Templates + Pro Pass": "4,99 € · 3 Templates + Pro Pass",
      "€2.99 · Level 1 (EN + PT)": "2,99 € · Nível 1 (PT + EN)",
      "€4.99 · Level 2 (EN + PT)": "4,99 € · Nível 2 (PT + EN)",
      "€3.99 · Best Seller": "3,99 € · Mais Vendido",
      "€2.99 · Instant ZIP": "2,99 € · ZIP Imediato",
      "Build Your Own Local JARVIS (A to Z)": "Constrói o Teu Próprio JARVIS Local (de A a Z)",
      "WSL2 Ubuntu + NVIDIA CUDA + Ollama + €0 Tailscale mobile VPN + Android ADB + Mobile PWA app + Skills & Video Quality Judge (0% coding needed — agent prompts included).": "WSL2 Ubuntu + NVIDIA CUDA + Ollama + VPN móvel Tailscale 0 € + Android ADB + App PWA + Skills & Juiz de Qualidade de Vídeo (0% código — prompts de agente incluídos).",
      "AI Content Factory: Reels, Shorts & Posts": "Fábrica de Conteúdo IA: Reels, Shorts & Posts",
      "1 Idea → 5 Formats: 2-phase scripts, consistent visuals, 9:16 FFmpeg auto-assembler, pre-publish quality gate, 30-day calendar & 60s Reel Generator.": "1 Ideia → 5 Formatos: guiões em 2 fases, visuais consistentes, montador FFmpeg 9:16 automático, controlo de qualidade, calendário 30 dias & Gerador de Reels 60s.",
      "3-in-1 €0-Hosting Website Templates Pack": "Pack 3-em-1 Templates de Sites (Alojamento 0 €)",
      "3 mobile-first HTML sites (Creator Hub, Local Business + WhatsApp, Freelancer Portfolio) + EN/PT publish guide + Bonus 1-Month All-Apps Pro Pass!": "3 sites HTML mobile-first (Hub de Criador, Negócio Local + WhatsApp, Portfólio Freelancer) + guia de publicação PT/EN + Bónus 1 Mês Pro Pass para todas as 15 Apps!",
      "AI From Zero to Pro (Beginner Course)": "IA do Zero ao Pro (Curso Iniciante)",
      "Start from scratch: annotated screen maps (ChatGPT, Claude, Gemini, Grok), Before/After chats, 6 worked everyday guides, interactive Prompt Builder & Quiz.": "Começa do zero: mapas visuais anotados (ChatGPT, Claude, Gemini, Grok), conversas Antes/Depois, 6 guias do dia a dia, Construtor de Prompts & Quiz.",
      "Build Anything With AI Agents (Advanced)": "Constrói Tudo com Agentes IA (Avançado)",
      "Build €0 websites, automated image/video/audio pipelines, Telegram bots & offline apps using Antigravity, Claude Code, Codex & Grok + 25 Blueprints.": "Cria sites a 0 €, pipelines automáticos de imagem/vídeo/áudio, bots Telegram & apps offline com Antigravity, Claude Code, Codex & Grok + 25 Blueprints.",
      "Local AI Video Starter Kit (Wan 2.2)": "Kit Inicial de Vídeo IA Local (Wan 2.2)",
      "Ready-to-import ComfyUI Wan 2.2 GGUF + TeaCache JSON workflow, 8–24 GB VRAM guide & 40 director camera prompts.": "Fluxo ComfyUI Wan 2.2 GGUF + TeaCache pronto a importar, guia de VRAM 8–24 GB e 40 prompts cinematográficos de câmara.",
      "Studio Narration & Audio Mastering Kit": "Kit de Narração & Masterização de Áudio",
      "One-click Windows & Mac/Linux FFmpeg -14 LUFS ducking scripts, ElevenLabs pacing guide & 30 storytelling hooks.": "Scripts FFmpeg -14 LUFS com ducking num clique (Windows & Mac/Linux), guia de ritmo ElevenLabs e 30 ganchos de storytelling.",
      "Creator Traffic Flywheel (Pinterest SEO)": "Motor de Tráfego Orgânico (Pinterest SEO)",
      "5-niche evergreen Pinterest SEO blueprint, 30 high-CTR Pin titles/descriptions CSV & link-in-bio funnel checklist.": "Plano evergreen de Pinterest SEO em 5 nichos, CSV com 30 títulos/descrições de alto CTR e checklist de funil link-in-bio.",
      "Consistent Character & Flux Prompt Bible": "Bíblia de Personagem Consistente & Flux",
      "Character DNA Lock system, 50 editorial lifestyle & portrait prompts + ready-to-load ComfyUI Flux.1 portrait JSON.": "Sistema de bloqueio de DNA de personagem, 50 prompts editoriais e de retrato + fluxo ComfyUI Flux.1 pronto a carregar.",
      "Minimalist Desk & Smart Travel Blueprint": "Guia Secretária Minimalista & Viagem",
      "Desk ergonomics & 3000K lighting guide, 1-bag carry-on tech/privacy packing checklist & 25 deep-work focus systems.": "Guia de ergonomia e luz 3000K, checklist de mochila única de viagem/privacidade e 25 sistemas de foco profundo.",
      "💬 Honest Note & Personal Support / Nota Honesta & Apoio": "💬 Nota Honesta & Apoio Pessoal",

      // Services (#services)
      "€49 · 48h Delivery": "49 € · Entrega 48h",
      "€99 · Best Value": "99 € · Melhor Valor",
      "€149 · Done-For-You": "149 € · Chave na Mão",
      "5 Custom Reels / Shorts or Music Visualizers": "5 Reels / Shorts ou Music Visualizers à Medida",
      "5 vertical 9:16 (or 16:9) studio-grade clips with -14 LUFS broadcast audio mastering, clean captions & custom visual theme. Ideal for musicians, brands & creators.": "5 vídeos verticais 9:16 (ou 16:9) de estúdio com masterização de áudio -14 LUFS, legendas limpas e tema visual à medida. Ideal para músicos, marcas e criadores.",
      "12 Reels / Visualizers + Thumbnails Pack": "Pack 12 Reels / Visualizers + Thumbnails",
      "Full month of short-form video content (12 custom 9:16/16:9 clips), matching high-CTR thumbnails, mastered audio & ready-to-post captions (EN or PT).": "Mês completo de conteúdo em vídeo curto (12 clips 9:16/16:9 à medida), thumbnails de alto CTR, áudio masterizado e legendas prontas a publicar (PT ou EN).",
      "Custom AI Automation & €0-Hosting Website": "Automação IA ou Site Personalizado (0 €/mês)",
      "We build your fast modern 1-page website (€0 hosting forever) OR set up your personal/business AI workflow (custom prompts, Telegram bot, or local AI assistant).": "Criamos o teu site moderno de 1 página (alojamento 0 € para sempre) OU configuramos o teu fluxo de IA pessoal/empresarial (prompts, bot Telegram ou assistente local).",
      "👁️ Want to preview our real work first?": "👁️ Queres ver primeiro exemplos reais do nosso trabalho?",
      "▶ Watch Mia AI Videos & Reels ↗": "▶ Ver Vídeos & Reels da Mia AI ↗",
      "🎵 Watch Studio Visualizers ↗": "🎵 Ver Visualizers de Estúdio ↗",
      "📘 Read Free Bilingual Sample Guide →": "📘 Ler Guia Bilingue Grátis →",

      // Gear Categories (#gear)
      "Minimalist Desk Setup": "Secretária Minimalista",
      "Clean organizers, monitor light bars, USB-C docks & aluminum stands.": "Organizadores limpos, barras de luz para monitor, docks USB-C e suportes de alumínio.",
      "Cozy Ambient Lighting": "Iluminação Ambiente Acolhedora",
      "Warm 3000K lamps, LED bias strips & aesthetic studio glow.": "Candeeiros quentes 3000K, fitas LED e iluminação acolhedora de estúdio.",
      "Smart Travel Tech": "Tecnologia de Viagem",
      "Universal GaN adapters, slim MagSafe power banks & tech pouches.": "Adaptadores GaN universais, powerbanks MagSafe finos e bolsas organizadoras.",
      "Privacy & Security": "Privacidade & Segurança",
      "Privacy screen protectors, webcam slides, RFID wallets & FIDO2 keys.": "Películas de privacidade, tampas de webcam, carteiras RFID e chaves FIDO2.",
      "Focus & Productivity": "Foco & Produtividade",
      "Visual Pomodoro desk timers, phone lock boxes & study tools.": "Temporizadores Pomodoro visuais, caixas de foco para telemóvel e ferramentas de estudo.",
      "Smart Home Finds": "Achados para Casa Inteligente",
      "Clever everyday lighting, wireless stations & cozy room upgrades.": "Iluminação inteligente, estações sem fios e melhorias acolhedoras para casa.",

      // Music Worlds (#music)
      "Stories": "Histórias",
      "Label Hub": "Hub da Editora",
      "Outlaw Country & Dark Americana for midnight highways.": "Outlaw Country & Dark Americana para estradas à meia-noite.",
      "Latin Urban, Reggaeton & fiery Flamenco guitar energy.": "Latin Urban, Reggaeton e energia vibrante de guitarra flamenca.",
      "Epic Viking anthems & dark Nordic cinematic worlds.": "Hinos épicos Vikings e mundos cinematográficos nórdicos.",
      "Hypnotic Afro House & Melodic House grooves.": "Grooves hipnóticos de Afro House & Melodic House.",
      "Modern sensual Bachata & late-night romantic rhythms.": "Bachata moderna sensual e ritmos românticos noturnos.",
      "Authentic Portuguese Indie Pop with soul.": "Indie Pop português autêntico e com alma.",
      "Heartwarming 3D animated stories & soothing bedtime tales.": "Histórias animadas em 3D enternecedoras e contos serenos para dormir.",
      "The full official artist roster including Nexus Ambientum & VXID LAB.": "O catálogo oficial completo de artistas, incluindo Nexus Ambientum & VXID LAB.",
      "Listen on Spotify": "Ouvir no Spotify",
      "Watch on YouTube": "Ver no YouTube",
      "Watch Lumi": "Ver Lumi",
      "Explore Roster": "Explorar Artistas",

      // Footer, Command Palette & Ask Mia
      "🚀 Built an AI tool or want to collaborate?": "🚀 Criaste uma ferramenta IA ou queres colaborar?",
      "Submit your tool for a Featured Spot on Mia's Corner or reach out for sponsorships & partnerships.": "Submete a tua ferramenta para destaque no Mia's Corner ou entra em contacto para patrocínios e parcerias.",
      "✉️ Contact: miavirtual26@gmail.com": "✉️ Contacto: miavirtual26@gmail.com",
      "Type a command, tool, or guide (e.g. Wan 2.2, ElevenLabs, Desk)...": "Escreve um comando, ferramenta ou guia (ex. Wan 2.2, ElevenLabs, Secretária)...",
      "Ask Mia ✨": "Pergunta à Mia ✨",
      "Mia · Quick Helper": "Mia · Assistente Rápida",
      "● Instant recommendations": "● Recomendações imediatas",
      "Hey! I'm Mia ✨ Tell me what you're working on and I'll point you straight to the best tool or guide!": "Olá! Sou a Mia ✨ Diz-me o que estás a criar e indico-te logo a melhor ferramenta ou guia!",
      "Best local AI video model?": "Melhor modelo local de vídeo IA?",
      "Best AI voice tool?": "Melhor ferramenta de voz IA?",
      "How to write better prompts?": "Como escrever melhores prompts?",
      "Ask in EN or PT: Wan 2.2, ComfyUI, voice, desk...": "Pergunta em PT ou EN: Wan 2.2, ComfyUI, voz, secretária...",
      "Send": "Enviar",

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
      // Topbar, HUD & Hero
      "ENERGY MODE:": "MODO ENERGÍA:",
      "Apps": "Apps",
      "AI Directory": "Directorio IA",
      "Stack Finder": "Stack Finder",
      "Tutorials": "Tutoriales",
      "Masterclasses": "Masterclasses",
      "Vlog": "Vlog",
      "Music": "Música",
      "Pro Kits": "Cursos y Kits",
      "Services": "Servicios",
      "Gear": "Equipo",
      "Contact": "Contacto",
      "⌘K Search": "⌘K Buscar",
      "← Back to Mia's Corner": "← Volver a Mia's Corner",
      "← Mia's Corner": "← Mia's Corner",
      "✨ Welcome to Mia's Corner": "✨ Bienvenido a Mia's Corner",
      "Smart AI Tools , Step-by-Step Guides & Everyday Tech": "Herramientas de IA, Guías Paso a Paso y Tecnología Práctica",
      "Smart AI Tools, Step-by-Step Guides & Everyday Tech": "Herramientas de IA, Guías Paso a Paso y Tecnología Práctica",
      "Hey, I'm Mia! This is my digital studio — where I share the exact AI workflows, minimalist desk setups, smart travel gear, and practical tutorials I actually love. No fluff, just clear steps you can try today.": "¡Hola, soy Mia! Este es mi estudio digital, donde comparto los flujos de IA, escritorios minimalistas, tecnología de viaje y tutoriales prácticos que realmente uso. Sin relleno, solo pasos claros para probar hoy.",
      "⚡ Open 15 Free Tools (No Sign-Up) →": "⚡ Abrir 15 Herramientas Gratis (Sin Registro) →",
      "✨ No Account · No Sign-Up · Works in 60 Seconds": "✨ Sin Cuenta · Sin Registro · Funciona en 60 Segundos",
      "⚡ Build My AI Stack": "⚡ Crear Mi Stack IA",
      "📘 Explore Tutorials": "📘 Explorar Tutoriales",
      "Explore 15 Free Browser Apps →": "Explorar 15 Apps Gratis →",
      "Browse Pro Courses & Kits": "Ver Cursos y Kits Pro",
      "⚡ NEURAL CORE · ONLINE": "⚡ NÚCLEO NEURAL · EN LÍNEA",
      "🎙️ VOICE LAB · READY": "🎙️ LAB DE VOZ · LISTO",
      "AI Workflows, Tutorials & Live Hub": "Flujos IA, Tutoriales y Estudio Live",

      // Directory Controls
      "🔎 Curated AI Radar · Zero Noise": "🔎 Radar IA Curado · Cero Ruido",
      "Search 20+ hand-vetted AI tools & local models by real task, VRAM & price — and bookmark your own custom stack.": "Busca entre más de 20 herramientas de IA y modelos locales probados por tarea, VRAM y precio — y guarda tu propio stack.",
      "Describe any task: e.g. clone voice, local video, no gpu, music, study focus, travel...": "Describe una tarea: ej. clonar voz, video local, sin GPU, música, enfoque, viaje...",
      "📋 Share My Stack": "📋 Compartir Mi Stack",
      "All Tasks": "Todas las Tareas",
      "🎙️ Voice & Audio": "🎙️ Voz y Audio",
      "🎬 AI Video": "🎬 Video IA",
      "🧩 Image & Workflows": "🧩 Imagen y Flujos",
      "🎵 Music": "🎵 Música",
      "✍️ Productivity": "✍️ Productividad",
      "🛒 Gear & Travel": "🛒 Equipo y Viaje",
      "Any Price": "Cualquier Precio",
      "★ Mia's Picks": "★ Elecciones de Mia",
      "100% Free": "100% Gratis",
      "Free Tier / Pro": "Gratis / Pro",
      "Open Source · Local": "Código Abierto · Local",

      // Section Headings (H2)
      "There's a Mia Pick For That": "Hay una Elección de Mia Para Eso",
      "Mia's Free Browser Studio Suite (15 Apps)": "Suite de Estudio Gratis en tu Navegador (15 Apps)",
      "Make What You Need in 60 Seconds": "Crea Lo Que Necesitas en 60 Segundos",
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
      "✨ 15 Free Online Tools · Private & Instant": "✨ 15 Herramientas Online Gratis · Privadas al Instante",
      "⚡ Interactive Recommender": "⚡ Recomendador Interactivo",
      "🚀 Handpicked AI Software": "🚀 Software de IA Seleccionado",
      "📘 Practical Guides": "📘 Guías Prácticas",
      "🎥 Behind the Studio": "🎥 Detrás del Estudio",
      "💎 Pro Blueprints · Instant Download": "💎 Cursos y Kits Pro · Descarga Inmediata",
      "⚡ Done-For-You Studio Packs · 48h Delivery": "⚡ Packs Hechos Para Ti · Entrega 48h",
      "🛒 Curated Everyday Tech": "🛒 Tecnología Práctica Seleccionada",

      // Section Subtitles
      "Pick what you want to create or upgrade right now — get an instant 3-step blueprint and the exact tool to start.": "Elige qué quieres crear o mejorar ahora — obtén un plan en 3 pasos y la herramienta exacta para empezar.",
      "The core creative platforms powering modern voices, workflows, and cinematic visuals.": "Las plataformas creativas clave para voces realistas, flujos de trabajo y visuales cinematográficos.",
      "Clear, beginner-friendly walkthroughs with copyable prompts and checklists you can follow in minutes.": "Guías claras para principiantes con prompts listos para copiar y listas de verificación paso a paso.",
      "Short essays, AI history discoveries, and studio notes — built to inspire and easy to share on Facebook.": "Ensayos breves, historia de la IA y notas de estudio — listos para inspirar y compartir en redes.",
      "Skip weeks of trial and error — bilingual visual courses with real photography (EN + PT), ComfyUI JSON workflows, FFmpeg mastering scripts & Pinterest SEO systems. Secure instant checkout via Gumroad.": "Ahorra semanas de prueba y error — cursos visuales bilingües con fotografía real (EN + PT), flujos ComfyUI JSON, scripts FFmpeg y sistemas Pinterest SEO. Descarga inmediata vía Gumroad.",
      "Prefer us to build it for you? Fast, clean creator production & AI automation setups — request by email and get a reply within 24h. (PT: Preferes que façamos por ti? Packs rápidos de Reels/Visualizers e configuração de IA/Sites — pede por email!)": "¿Prefieres que lo hagamos por ti? Producción rápida de Reels/Visualizers y configuración de automatizaciones IA o webs — escríbenos y respondemos en 24h.",
      "Clean, practical gear categories handpicked for creators, travelers, and cozy home offices.": "Categorías prácticas de equipo seleccionadas para creadores, viajeros y escritorios minimalistas.",
      "From late-night Outlaw Country and Viking epics to Afro House, Latin Urban & Lumi bedtime stories.": "Desde Outlaw Country nocturno y épicas vikingas hasta Afro House, Latin Urban e historias infantiles de Lumi.",

      // Stack Finder
      "What do you want to build or upgrade today?": "¿Qué quieres crear o mejorar hoy?",
      "🎙️ Realistic AI Voices": "🎙️ Voces IA Realistas",
      "🧩 AI Images/Video (No GPU)": "🧩 Imágenes/Video IA (Sin GPU)",
      "🎬 Cinematic AI Motion": "🎬 Movimiento Cinematográfico IA",
      "🖥️ Minimalist Desk Setup": "🖥️ Escritorio Minimalista",
      "✈️ Smart Travel Kit": "✈️ Kit de Viaje Inteligente",
      "🔒 Privacy & Deep Focus": "🔒 Privacidad y Enfoque",

      // Apps Goal Filter Bar
      "✨ All 15 Tools": "✨ Las 15 Herramientas",
      "🏪 For Your Business": "🏪 Para Tu Negocio",
      "📱 Social Media & Music": "📱 Redes Sociales y Música",
      "🎉 Everyday & Career": "🎉 Día a Día y Carrera",

      // 15 Studio App Pills (Human-Friendly)
      "Music Videos · 8 Themes": "Videos Musicales · 8 Temas",
      "Ready to Print · Front & Back": "Listo para Imprimir · Doble Cara",
      "Pinterest & YouTube Covers": "Portadas Pinterest y YouTube",
      "Wi-Fi · WhatsApp · Links": "Wi-Fi · WhatsApp · Enlaces",
      "Invoices & Quotes · PDF": "Facturas y Presupuestos · PDF",
      "Instagram & LinkedIn Slides": "Diapositivas Instagram y LinkedIn",
      "YouTube · LinkedIn · X · Facebook": "YouTube · LinkedIn · X · Facebook",
      "Cafés · Salons · Print PDF": "Cafés · Salones · PDF Impresión",
      "Phone & Laptop Frames": "Marcos Móvil y Portátil",
      "Courses · Awards · Print PDF": "Cursos · Premios · PDF Impresión",
      "Free Forever · Mobile Ready": "Gratis Para Siempre · Móvil",
      "Job-Ready · Clean A4 PDF": "Listo para Enviar · PDF A4 Limpio",
      "Logos · Icons · Transparent PNG": "Logos · Iconos · PNG Transparente",
      "WhatsApp Story & Printable Card": "Story WhatsApp y Tarjeta Imprimible",

      // 15 Studio App Titles (Human-Friendly)
      "Music Video Visualizer": "Creador de Videos Musicales",
      "Business Card & Flyer Maker": "Tarjetas de Visita y Flyers",
      "Pin & Thumbnail Maker": "Creador de Pins y Miniaturas",
      "Custom QR Code Maker": "Creador de Códigos QR Personalizados",
      "Simple Invoice & Quote Maker": "Creador de Facturas y Presupuestos",
      "Social Carousel Maker": "Creador de Carruseles Sociales",
      "Channel Banner & Cover Maker": "Creador de Banners y Portadas",
      "Menu & Price List Maker": "Creador de Menús y Listas de Precios",
      "Screenshot Mockup Maker": "Creador de Mockups de Capturas",
      "Certificate & Award Maker": "Creador de Certificados y Diplomas",
      "Email Signature Maker": "Creador de Firmas de Correo",
      "Free Link-in-Bio Page Maker": "Creador de Página Link-in-Bio",
      "CV & Resume Maker": "Creador de CV y Currículum",
      "Simple Logo & Icon Maker": "Creador de Logotipos e Iconos",
      "Birthday & Event Invite Maker": "Creador de Invitaciones y Fiestas",

      // 15 Studio App Descriptions (Human-Friendly)
      "Drop in any song or voice clip and turn it into a moving music video for YouTube, TikTok, or Reels in under a minute — ready to download and share.": "Sube cualquier canción o audio y conviértelo en un video animado para YouTube, TikTok o Reels en menos de un minuto — listo para descargar y compartir.",
      "Design sharp double-sided business cards and promo flyers for your shop or freelance work. Add your logo, pick your colors, and save a print-ready PDF.": "Diseña tarjetas de visita a doble cara y flyers promocionales para tu negocio o servicio. Añade tu logo, elige tus colores y guarda un PDF listo para imprimir.",
      "Make eye-catching Pinterest pins and YouTube video covers that people actually click. Add your photo, bold title, and download a crisp image in seconds.": "Crea pins llamativos para Pinterest y portadas de YouTube que inviten a hacer clic. Añade tu foto, un título claro y descarga la imagen en segundos.",
      "Create scannable QR codes for your website, café Wi-Fi, WhatsApp chat, or contact card — styled with your brand colors, center logo, and a neat label.": "Crea códigos QR escaneables para tu web, Wi-Fi del local, WhatsApp o tarjeta de contacto — con los colores de tu marca, tu logo en el centro y etiqueta.",
      "Send clean, professional invoices and client quotes in 60 seconds. Add your logo and items — taxes, discounts, and totals calculate automatically in €, $, £, or R$.": "Envía facturas y presupuestos limpios y profesionales en 60 segundos. Añade tu logo y conceptos — impuestos, descuentos y totales se calculan solos en €, $, £ o R$.",
      "Turn your tips or story into up to 8 swipeable slides for Instagram or LinkedIn with your profile photo and matching colors — then download every slide in one click.": "Convierte tus consejos o historia en hasta 8 diapositivas para Instagram o LinkedIn con tu foto de perfil y colores a juego — y descárgalas todas en un clic.",
      "Build perfectly sized cover banners for YouTube, LinkedIn, X, Twitch, or Facebook so your text never gets awkwardly cut off on phones or laptops.": "Crea portadas y banners con las medidas exactas para YouTube, LinkedIn, X, Twitch o Facebook para que tu texto nunca salga cortado en móviles o portátiles.",
      "Create a warm, easy-to-read menu for your café, restaurant, or beauty salon. Organize your items and prices, match your style, and print or share online.": "Crea una carta o lista de precios bonita y fácil de leer para tu café, restaurante o salón. Organiza tus servicios y precios, elige tu estilo e imprime o comparte.",
      "Paste any screenshot and instantly place it inside a clean laptop or iPhone frame over a smooth studio background — perfect for showcasing apps, websites, or products.": "Pega cualquier captura de pantalla y colócala al instante en un marco limpio de portátil o iPhone con fondo de estudio — ideal para mostrar apps, webs o productos.",
      "Celebrate students, team members, or workshop guests with a polished certificate. Pick a classic or modern border, add your logo or seal, and print in seconds.": "Reconoce a alumnos, compañeros o asistentes de talleres con un certificado elegante. Elige un borde clásico o moderno, añade tu logo o sello e imprime en segundos.",
      "Look polished in every email you send. Add your photo, role, phone, and social links, then copy and paste your signature straight into Gmail, Outlook, or Apple Mail.": "Da una imagen profesional en cada correo que envíes. Añade tu foto, cargo, teléfono y redes sociales, y pega tu firma directamente en Gmail, Outlook o Apple Mail.",
      "Put all your important links, photo, and a direct WhatsApp button on one clean mobile page — download your ready-to-publish file with zero monthly fees.": "Reúne todos tus enlaces importantes, foto y botón directo de WhatsApp en una página limpia para móvil — descarga tu archivo listo para publicar sin cuotas mensuales.",
      "Build a clear, modern resume that hiring managers can scan effortlessly. Choose from 4 clean layouts, add an optional photo and skills, and download a print-ready PDF.": "Crea un currículum claro y moderno que los reclutadores lean fácilmente. Elige entre 4 diseños limpios, añade foto opcional y habilidades, y descárgalo en PDF.",
      "Create a clean, memorable logo or badge for your new business, side project, or channel. Pair 18 crisp symbols with curated color palettes and save with a transparent background.": "Crea un logotipo o insignia memorable para tu negocio, proyecto o canal. Combina 18 símbolos nítidos con paletas cuidadas y guárdalo con fondo transparente.",
      "Make lovely birthday, party, dinner, or holiday invitations in a minute. Add a favorite photo and save a phone-ready WhatsApp invite plus a printable card.": "Crea invitaciones bonitas para cumpleaños, fiestas, cenas o celebraciones en un minuto. Añade una foto especial y guarda la invitación para WhatsApp y versión imprimible.",

      // 15 Studio App Pills
      "60fps Web Audio · 8 Themes": "Web Audio 60fps · 8 Temas",
      "300 DPI · Front & Back PDF": "300 DPI · PDF Doble Cara",
      "Pinterest 2:3 & YouTube 16:9": "Pinterest 2:3 y YouTube 16:9",
      "Wi-Fi · WhatsApp · SVG/PNG": "Wi-Fi · WhatsApp · SVG/PNG",
      "Invoices & Quotes · A4 PDF": "Facturas y Presupuestos · PDF A4",
      "Instagram 4:5 & LinkedIn": "Instagram 4:5 y LinkedIn",
      "YouTube · LinkedIn · X · Twitch": "YouTube · LinkedIn · X · Twitch",
      "A4 / A5 · 300 DPI PDF": "A4 / A5 · PDF 300 DPI",
      "macOS · iPhone 15 · 2K PNG": "macOS · iPhone 15 · PNG 2K",
      "A4 Landscape · 300 DPI": "A4 Horizontal · 300 DPI",
      "Gmail · Outlook · Apple Mail": "Gmail · Outlook · Apple Mail",
      "1-Click index.html · €0 Hosting": "index.html 1-Clic · 0 € Hosting",
      "ATS-Friendly · A4 PDF": "Formato ATS · PDF A4",
      "2000×2000 PNG · Vector SVG": "PNG 2000×2000 · SVG Vectorial",
      "Story 9:16 · A5 300 DPI PDF": "Story 9:16 · PDF A5 300 DPI",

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
      "Design crisp logos, circular badges & app icons with 18 vector symbols, 5 layouts, 6 pro palettes, transparent background toggle & instant 2K PNG / Vector SVG export.": "Diseña logotipos nítidos, insignias circulares e iconos de app con 18 símbolos vectoriales, 5 diseños, 6 paletas pro, fondo transparente y exportación 2K PNG / SVG.",
      "Design birthday, wedding, party & seasonal invites (Christmas, New Year) in WhatsApp/IG Story 9:16 & A5 300 DPI Print PDF formats.": "Diseña invitaciones y carteles de cumpleaños, bodas, fiestas, Navidad y Año Nuevo en Story 9:16 (WhatsApp/IG) y Tarjeta A5 300 DPI PDF.",
      "Create WhatsApp/IG Story invites (1080×1920) & A5 300 DPI print cards across 6 curated themes (Gala, Neon, Christmas & NYE) with cover photo upload & A5 PDF print.": "Crea invitaciones Story 9:16 (1080×1920) y tarjetas A5 300 DPI en 6 temas curados (Gala, Neón, Navidad y Año Nuevo) con foto de portada e impresión PDF A5.",

      // Top AI Tools (#tools)
      "Most Popular": "Más Popular",
      "Video Studio": "Estudio Video",
      "Studio-grade realistic AI voices, voice cloning, dubbing & custom sound effects in seconds.": "Voces IA realistas de estudio, clonación de voz, doblaje y efectos de sonido en segundos.",
      "Run pro node-based Flux & video AI workflows right in your browser — zero GPU hardware required.": "Ejecuta flujos profesionales de Flux y video IA directamente en tu navegador — sin tarjeta gráfica.",
      "Turn still frames into smooth, cinema-grade camera motion and next-gen visual storytelling.": "Convierte imágenes estáticas en movimiento de cámara cinematográfico y narrativa visual de nueva generación.",
      "Try ElevenLabs": "Probar ElevenLabs",
      "Launch ComfyUI Cloud": "Abrir ComfyUI Cloud",
      "Explore Higgsfield": "Explorar Higgsfield",

      // Tutorials (#tutorials)
      "Free 1-Page Intro · EN & PT": "Intro Gratis 1 Página · EN & PT",
      "Beginners → Agents": "Principiantes → Agentes",
      "9 min Pro Guide": "Guía Pro 9 min",
      "5 min read": "Lectura 5 min",
      "Audio & Voice": "Audio y Voz",
      "6 min read": "Lectura 6 min",
      "4 min read": "Lectura 4 min",
      "Workspace": "Escritorio",
      "Smart Travel": "Viaje Inteligente",
      "AI From Zero to Pro: ChatGPT, Claude, Gemini & Grok to AI Agents": "IA de Cero a Pro: ChatGPT, Claude, Gemini y Grok hasta Agentes IA",
      "Start free in your browser in 5 minutes (EN & PT), learn the 4-Part Prompt Formula, and unlock our symbolic €2.99 complete bilingual mini-course.": "Empieza gratis en tu navegador en 5 minutos, aprende la Fórmula de Prompt en 4 Partes y accede a nuestro minicurso bilingüe completo por €2,99.",
      "2026 Masterclass: Local AI Video (Wan 2.2 vs LTX-Video vs Hunyuan)": "Masterclass 2026: Video IA Local (Wan 2.2 vs LTX-Video vs Hunyuan)",
      "Full VRAM table (8–24 GB), exact ComfyUI GGUF node chain, SageAttention + TeaCache speedups, and Cloud GPU fallback.": "Tabla completa de VRAM (8–24 GB), cadena exacta de nodos ComfyUI GGUF, aceleración SageAttention + TeaCache y opción Cloud GPU.",
      "How to Create Studio-Grade AI Voices & Narration in 5 Minutes": "Cómo Crear Voces y Narraciones IA de Estudio en 5 Minutos",
      "My exact Stability, Similarity & pacing recipe in ElevenLabs so your YouTube, Reels, and stories sound genuinely human.": "Mi receta exacta de Stability, Similarity y ritmo en ElevenLabs para que tu YouTube, Reels e historias suenen humanos.",
      "How to Run Pro ComfyUI Workflows Without Buying a GPU": "Cómo Ejecutar Flujos ComfyUI Pro Sin Comprar una GPU",
      "Skip the $1,500 graphics card — here's how to set up consistent character & editorial pipelines in the cloud.": "Ahorra los $1.500 de tarjeta gráfica — aprende a configurar flujos de personaje consistente y estilo editorial en la nube.",
      "7 Minimalist Desk Setup Upgrades Under $40 That Save Your Eyes": "7 Mejoras de Escritorio Minimalista por Menos de $40 Que Cuidan Tus Ojos",
      "Warm lighting, clean cable routing, and distraction-free focus tools that turn any corner into a creative studio.": "Iluminación cálida, gestión limpia de cables y herramientas de enfoque que convierten cualquier rincón en un estudio.",
      "The Ultimate Carry-On Tech & Digital Privacy Packing Checklist": "Lista Definitiva de Tecnología de Cabina y Privacidad Digital",
      "One universal charger, slim power, zero tangled cables, and simple privacy essentials for flights and remote work.": "Un cargador universal, batería delgada, cero cables enredados y esenciales de privacidad para vuelos y trabajo remoto.",
      "Open Pro Masterclass": "Abrir Masterclass Pro",
      "Read Full Guide": "Leer Guía Completa",

      // Vlog (#vlog)
      "AI History": "Historia de la IA",
      "Studio Workflow": "Flujo de Estudio",
      "Creator Craft": "Arte Creativo",
      "1951: The Vacuum-Tube Neural Machine (SNARC)": "1951: La Máquina Neuronal de Tubos de Vacío (SNARC)",
      "Long before modern GPUs, Marvin Minsky & Dean Edmonds wired 40 artificial neurons out of vacuum tubes and surplus bomber parts. Every breakthrough starts scrappy.": "Mucho antes de las GPU modernas, Marvin Minsky y Dean Edmonds conectaron 40 neuronas artificiales con tubos de vacío y piezas recicladas. Todo gran avance empieza así.",
      "Local GPU vs Cloud GPU: When Each One Wins": "GPU Local vs GPU en la Nube: Cuándo Gana Cada Una",
      "Running Wan 2.2 locally with GGUF Q5_K_M + TeaCache is unbeatable for unlimited experimentation — but ComfyUI Cloud saves hours when you travel with a thin laptop.": "Ejecutar Wan 2.2 en local con GGUF Q5_K_M + TeaCache es imbatible para experimentar sin límites, pero ComfyUI Cloud ahorra horas cuando viajas con un portátil ligero.",
      "Why Audio Mixing Matters More Than 4K Video": "Por Qué Mezclar Bien el Audio Importa Más Que el Video 4K",
      "Viewers forgive soft video, never harsh audio. Mastering voice at -14 LUFS and ducking music to -20 LUFS immediately gives your videos a cinema-grade polish.": "La audiencia perdona un video suave, nunca un audio molesto. Masterizar voz a -14 LUFS y bajar la música a -20 LUFS da un acabado de cine al instante.",
      "📋 Copy for Facebook": "📋 Copiar para Facebook",
      "Watch Vlog →": "Ver Vlog →",
      "Read Guide →": "Leer Guía →",

      // Gumroad Kits & Services (#kits & #services)
      "€7.99 · Flagship (EN + PT)": "€7,99 · Curso Principal (EN + PT)",
      "€4.99 · Creator Pro (EN + PT)": "€4,99 · Creador Pro (EN + PT)",
      "€4.99 · 3 Templates + Pro Pass": "€4,99 · 3 Plantillas + Pro Pass",
      "€2.99 · Level 1 (EN + PT)": "€2,99 · Nivel 1 (EN + PT)",
      "€4.99 · Level 2 (EN + PT)": "€4,99 · Nivel 2 (EN + PT)",
      "€3.99 · Best Seller": "€3,99 · Más Vendido",
      "€2.99 · Instant ZIP": "€2,99 · ZIP Inmediato",
      "Build Your Own Local JARVIS (A to Z)": "Construye Tu Propio JARVIS Local (de la A a la Z)",
      "WSL2 Ubuntu + NVIDIA CUDA + Ollama + €0 Tailscale mobile VPN + Android ADB + Mobile PWA app + Skills & Video Quality Judge (0% coding needed — agent prompts included).": "WSL2 Ubuntu + NVIDIA CUDA + Ollama + VPN móvil Tailscale €0 + Android ADB + App PWA + Skills y Juez de Calidad de Video (0% código — prompts de agente incluidos).",
      "AI Content Factory: Reels, Shorts & Posts": "Fábrica de Contenido IA: Reels, Shorts y Posts",
      "1 Idea → 5 Formats: 2-phase scripts, consistent visuals, 9:16 FFmpeg auto-assembler, pre-publish quality gate, 30-day calendar & 60s Reel Generator.": "1 Idea → 5 Formatos: guiones en 2 fases, visuales consistentes, ensamblador FFmpeg 9:16 automático, control de calidad, calendario de 30 días y Generador de Reels 60s.",
      "3-in-1 €0-Hosting Website Templates Pack": "Pack 3-en-1 Plantillas Web (Hosting 0 €)",
      "3 mobile-first HTML sites (Creator Hub, Local Business + WhatsApp, Freelancer Portfolio) + EN/PT publish guide + Bonus 1-Month All-Apps Pro Pass!": "3 sitios HTML mobile-first (Hub Creador, Negocio Local + WhatsApp, Portafolio Freelancer) + guía de publicación + ¡Bono de 1 Mes Pro Pass para las 15 Apps!",
      "AI From Zero to Pro (Beginner Course)": "IA de Cero a Pro (Curso Principiante)",
      "Start from scratch: annotated screen maps (ChatGPT, Claude, Gemini, Grok), Before/After chats, 6 worked everyday guides, interactive Prompt Builder & Quiz.": "Empieza desde cero: mapas visuales anotados (ChatGPT, Claude, Gemini, Grok), chats Antes/Después, 6 guías prácticas, Constructor de Prompts y Quiz.",
      "Build Anything With AI Agents (Advanced)": "Construye Todo con Agentes IA (Avanzado)",
      "Build €0 websites, automated image/video/audio pipelines, Telegram bots & offline apps using Antigravity, Claude Code, Codex & Grok + 25 Blueprints.": "Crea webs a €0, flujos automáticos de imagen/video/audio, bots de Telegram y apps offline con Antigravity, Claude Code, Codex y Grok + 25 Blueprints.",
      "Local AI Video Starter Kit (Wan 2.2)": "Kit Inicial de Video IA Local (Wan 2.2)",
      "Ready-to-import ComfyUI Wan 2.2 GGUF + TeaCache JSON workflow, 8–24 GB VRAM guide & 40 director camera prompts.": "Flujo ComfyUI Wan 2.2 GGUF + TeaCache listo para importar, guía VRAM 8–24 GB y 40 prompts cinematográficos de cámara.",
      "Studio Narration & Audio Mastering Kit": "Kit de Narración y Masterización de Audio",
      "One-click Windows & Mac/Linux FFmpeg -14 LUFS ducking scripts, ElevenLabs pacing guide & 30 storytelling hooks.": "Scripts FFmpeg -14 LUFS con ducking en 1 clic (Windows y Mac/Linux), guía de ritmo ElevenLabs y 30 ganchos narrativos.",
      "Creator Traffic Flywheel (Pinterest SEO)": "Motor de Tráfico Orgánico (Pinterest SEO)",
      "5-niche evergreen Pinterest SEO blueprint, 30 high-CTR Pin titles/descriptions CSV & link-in-bio funnel checklist.": "Plan evergreen de Pinterest SEO en 5 nichos, CSV con 30 títulos/descripciones de alto CTR y lista de verificación de embudo link-in-bio.",
      "Consistent Character & Flux Prompt Bible": "Biblia de Personaje Consistente y Flux",
      "Character DNA Lock system, 50 editorial lifestyle & portrait prompts + ready-to-load ComfyUI Flux.1 portrait JSON.": "Sistema de bloqueo de ADN de personaje, 50 prompts editoriales y de retrato + flujo ComfyUI Flux.1 listo para cargar.",
      "Minimalist Desk & Smart Travel Blueprint": "Guía Escritorio Minimalista y Viaje",
      "Desk ergonomics & 3000K lighting guide, 1-bag carry-on tech/privacy packing checklist & 25 deep-work focus systems.": "Guía de ergonomía y luz 3000K, lista de equipaje de mano tecnológico/privacidad y 25 sistemas de enfoque profundo.",
      "💬 Honest Note & Personal Support / Nota Honesta & Apoio": "💬 Nota Honesta y Soporte Personal",

      // Services (#services)
      "€49 · 48h Delivery": "€49 · Entrega 48h",
      "€99 · Best Value": "€99 · Mejor Valor",
      "€149 · Done-For-You": "€149 · Llave en Mano",
      "5 Custom Reels / Shorts or Music Visualizers": "5 Reels / Shorts o Music Visualizers a Medida",
      "5 vertical 9:16 (or 16:9) studio-grade clips with -14 LUFS broadcast audio mastering, clean captions & custom visual theme. Ideal for musicians, brands & creators.": "5 clips verticales 9:16 (o 16:9) de estudio con masterización de audio -14 LUFS, subtítulos limpios y tema visual a medida. Ideal para músicos, marcas y creadores.",
      "12 Reels / Visualizers + Thumbnails Pack": "Pack 12 Reels / Visualizers + Miniaturas",
      "Full month of short-form video content (12 custom 9:16/16:9 clips), matching high-CTR thumbnails, mastered audio & ready-to-post captions (EN or PT).": "Un mes completo de video corto (12 clips 9:16/16:9 a medida), miniaturas de alto CTR, audio masterizado y textos listos para publicar.",
      "Custom AI Automation & €0-Hosting Website": "Automatización IA o Web a Medida (0 €/mes)",
      "We build your fast modern 1-page website (€0 hosting forever) OR set up your personal/business AI workflow (custom prompts, Telegram bot, or local AI assistant).": "Creamos tu web moderna de 1 página (hosting €0 para siempre) O configuramos tu flujo de IA personal/empresarial (prompts, bot de Telegram o asistente local).",
      "👁️ Want to preview our real work first?": "👁️ ¿Quieres ver primero ejemplos reales de nuestro trabajo?",
      "▶ Watch Mia AI Videos & Reels ↗": "▶ Ver Videos y Reels de Mia AI ↗",
      "🎵 Watch Studio Visualizers ↗": "🎵 Ver Visualizers de Estudio ↗",
      "📘 Read Free Bilingual Sample Guide →": "📘 Leer Guía Bilingüe Gratis →",

      // Gear Categories (#gear)
      "Minimalist Desk Setup": "Escritorio Minimalista",
      "Clean organizers, monitor light bars, USB-C docks & aluminum stands.": "Organizadores limpios, barras de luz para monitor, docks USB-C y soportes de aluminio.",
      "Cozy Ambient Lighting": "Iluminación Ambiental",
      "Warm 3000K lamps, LED bias strips & aesthetic studio glow.": "Lámparas cálidas 3000K, tiras LED y ambiente acogedor de estudio.",
      "Smart Travel Tech": "Tecnología de Viaje",
      "Universal GaN adapters, slim MagSafe power banks & tech pouches.": "Adaptadores GaN universales, baterías MagSafe delgadas y estuches organizadores.",
      "Privacy & Security": "Privacidad y Seguridad",
      "Privacy screen protectors, webcam slides, RFID wallets & FIDO2 keys.": "Protectores de privacidad, tapas de webcam, carteras RFID y llaves FIDO2.",
      "Focus & Productivity": "Enfoque y Productividad",
      "Visual Pomodoro desk timers, phone lock boxes & study tools.": "Temporizadores Pomodoro visuales, cajas de enfoque para móvil y herramientas de estudio.",
      "Smart Home Finds": "Hogar Inteligente",
      "Clever everyday lighting, wireless stations & cozy room upgrades.": "Iluminación inteligente, estaciones inalámbricas y mejoras acogedoras para el hogar.",

      // Music Worlds (#music)
      "Stories": "Historias",
      "Label Hub": "Hub del Sello",
      "Outlaw Country & Dark Americana for midnight highways.": "Outlaw Country y Dark Americana para carreteras de medianoche.",
      "Latin Urban, Reggaeton & fiery Flamenco guitar energy.": "Latin Urban, Reggaeton y energía vibrante de guitarra flamenca.",
      "Epic Viking anthems & dark Nordic cinematic worlds.": "Himnos épicos vikingos y mundos cinematográficos nórdicos.",
      "Hypnotic Afro House & Melodic House grooves.": "Grooves hipnóticos de Afro House y Melodic House.",
      "Modern sensual Bachata & late-night romantic rhythms.": "Bachata moderna sensual y ritmos románticos nocturnos.",
      "Authentic Portuguese Indie Pop with soul.": "Indie Pop portugués auténtico y con alma.",
      "Heartwarming 3D animated stories & soothing bedtime tales.": "Historias animadas en 3D entrañables y cuentos relajantes para dormir.",
      "The full official artist roster including Nexus Ambientum & VXID LAB.": "El catálogo oficial completo de artistas, incluyendo Nexus Ambientum y VXID LAB.",
      "Listen on Spotify": "Escuchar en Spotify",
      "Watch on YouTube": "Ver en YouTube",
      "Watch Lumi": "Ver Lumi",
      "Explore Roster": "Explorar Artistas",

      // Footer, Command Palette & Ask Mia
      "🚀 Built an AI tool or want to collaborate?": "🚀 ¿Creaste una herramienta IA o quieres colaborar?",
      "Submit your tool for a Featured Spot on Mia's Corner or reach out for sponsorships & partnerships.": "Envía tu herramienta para un espacio destacado en Mia's Corner o contáctanos para patrocinios y alianzas.",
      "✉️ Contact: miavirtual26@gmail.com": "✉️ Contacto: miavirtual26@gmail.com",
      "Type a command, tool, or guide (e.g. Wan 2.2, ElevenLabs, Desk)...": "Escribe un comando, herramienta o guía (ej. Wan 2.2, ElevenLabs, Escritorio)...",
      "Ask Mia ✨": "Pregunta a Mia ✨",
      "Mia · Quick Helper": "Mia · Asistente Rápida",
      "● Instant recommendations": "● Recomendaciones al instante",
      "Hey! I'm Mia ✨ Tell me what you're working on and I'll point you straight to the best tool or guide!": "¡Hola! Soy Mia ✨ Cuéntame en qué trabajas y te llevaré directo a la mejor herramienta o guía.",
      "Best local AI video model?": "¿Mejor modelo local de video IA?",
      "Best AI voice tool?": "¿Mejor herramienta de voz IA?",
      "How to write better prompts?": "¿Cómo escribir mejores prompts?",
      "Ask in EN or PT: Wan 2.2, ComfyUI, voice, desk...": "Pregunta en ES, PT o EN: Wan 2.2, ComfyUI, voz, escritorio...",
      "Send": "Enviar",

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

  // Rich-HTML translations for paragraphs containing inline links/strong tags so links remain clickable
  const HTML_MAP = {
    pt: {
      "Everything runs right in your browser — no account, no downloads, and your files stay on your device. Use all 15 tools free, or remove the small watermark across every tool with one Pro Pass →":
        'Tudo funciona diretamente no teu browser — sem conta, sem downloads, e os teus ficheiros ficam no teu dispositivo. Usa as 15 ferramentas grátis, ou remove a pequena marca de água em todas com um único <a href="https://miaaivirtual.gumroad.com/l/adgswa" target="_blank" rel="noopener noreferrer" style="color:#fbbf24;font-weight:700;">Pro Pass →</a>',
      "Zero-install creative & business web apps running 100% locally in your browser — no sign-up, no server uploads. Free with watermark, or unlock all 15 apps watermark-free with one shared Pro Pass →":
        'Apps criativas e de negócio sem instalação, a correr 100% localmente no teu browser — sem registo nem uploads para servidor. Grátis com marca de água, ou desbloqueia as 15 apps sem marca de água com um único <a href="https://miaaivirtual.gumroad.com/l/adgswa" target="_blank" rel="noopener noreferrer" style="color:#fbbf24;font-weight:700;">Pro Pass →</a>',
      "Need help after buying? If you purchased a course or starter kit and got stuck or have questions, email me at miavirtual26@gmail.com — I'm happy to help whenever I can! (PT: Compraste um curso ou kit e ficaste com dúvidas? Manda email para miavirtual26@gmail.com — faço sempre o possível para ajudar!)":
        '<strong>Precisas de ajuda após a compra?</strong> Se compraste um curso ou kit e ficaste com dúvidas, envia email para <a href="mailto:miavirtual26@gmail.com" style="color:#7dd3fc;font-weight:700;">miavirtual26@gmail.com</a> — faço sempre o possível para ajudar!',
      "Transparency & Requirements: These are concise, practical mini-courses and starter kits priced symbolically (€2.99–€4.99) as instant digital downloads — they do not include satisfaction guarantees or automatic refunds. While beginners can start on free tiers, for the best results across all workflows and AI agents we recommend having a top-tier subscription to at least one leading AI platform (such as ChatGPT, Claude, Gemini, or Grok). (PT: São tutoriais práticos e cursos diretos sem garantia de satisfação/reembolso automático; para melhores resultados em todos os guias recomenda-se uma subscrição de topo numa das principais IAs do mercado.)":
        '<strong>Transparência &amp; Requisitos:</strong> Estes são mini-cursos práticos e kits iniciais com preço simbólico (2,99 €–7,99 €) em download digital imediato — não incluem garantia de satisfação nem reembolso automático. Embora iniciantes possam começar nos planos gratuitos, para melhores resultados em todos os fluxos e agentes IA recomendamos uma subscrição de topo numa das principais plataformas (ChatGPT, Claude, Gemini ou Grok).',
      "Transparency & Affiliate Disclosure: As an Amazon Associate I earn from qualifying purchases. Some links on Mia's Corner (including ElevenLabs, ComfyUI @comfyui #Comfyui, Higgsfield AI, and Amazon) are affiliate links — I may earn a small commission at no extra cost to you.":
        '<strong>Transparência &amp; Divulgação de Afiliados:</strong> Como Associado da Amazon, recebo comissões por compras elegíveis. Alguns links no Mia\'s Corner (incluindo ElevenLabs, ComfyUI, Higgsfield AI e Amazon) são links de afiliado — posso receber uma pequena comissão sem qualquer custo extra para ti.',
      "© 2026 Mia's Corner · Tech, AI Tutorials & L81 Studio Lab · miavirtual26@gmail.com":
        '© 2026 Mia\'s Corner · Tecnologia, Tutoriais IA &amp; L81 Studio Lab · <a href="mailto:miavirtual26@gmail.com" style="color:var(--accent);text-decoration:none;">miavirtual26@gmail.com</a>'
    },
    es: {
      "Everything runs right in your browser — no account, no downloads, and your files stay on your device. Use all 15 tools free, or remove the small watermark across every tool with one Pro Pass →":
        'Todo funciona directamente en tu navegador — sin cuenta, sin descargas, y tus archivos se quedan en tu dispositivo. Usa las 15 herramientas gratis, o quita la pequeña marca de agua en todas con un solo <a href="https://miaaivirtual.gumroad.com/l/adgswa" target="_blank" rel="noopener noreferrer" style="color:#fbbf24;font-weight:700;">Pro Pass →</a>',
      "Zero-install creative & business web apps running 100% locally in your browser — no sign-up, no server uploads. Free with watermark, or unlock all 15 apps watermark-free with one shared Pro Pass →":
        'Apps creativas y de negocio sin instalación que funcionan 100% en tu navegador — sin registro ni subidas a servidor. Gratis con marca de agua, o desbloquea las 15 apps sin marca de agua con un solo <a href="https://miaaivirtual.gumroad.com/l/adgswa" target="_blank" rel="noopener noreferrer" style="color:#fbbf24;font-weight:700;">Pro Pass →</a>',
      "Need help after buying? If you purchased a course or starter kit and got stuck or have questions, email me at miavirtual26@gmail.com — I'm happy to help whenever I can! (PT: Compraste um curso ou kit e ficaste com dúvidas? Manda email para miavirtual26@gmail.com — faço sempre o possível para ajudar!)":
        '<strong>¿Necesitas ayuda tras tu compra?</strong> Si compraste un curso o kit y tienes dudas, escríbeme a <a href="mailto:miavirtual26@gmail.com" style="color:#7dd3fc;font-weight:700;">miavirtual26@gmail.com</a> — ¡haré todo lo posible por ayudarte!',
      "Transparency & Requirements: These are concise, practical mini-courses and starter kits priced symbolically (€2.99–€4.99) as instant digital downloads — they do not include satisfaction guarantees or automatic refunds. While beginners can start on free tiers, for the best results across all workflows and AI agents we recommend having a top-tier subscription to at least one leading AI platform (such as ChatGPT, Claude, Gemini, or Grok). (PT: São tutoriais práticos e cursos diretos sem garantia de satisfação/reembolso automático; para melhores resultados em todos os guias recomenda-se uma subscrição de topo numa das principais IAs do mercado.)":
        '<strong>Transparencia y Requisitos:</strong> Son minicursos prácticos y kits iniciales a precio simbólico (€2,99–€7,99) en descarga digital inmediata — no incluyen garantía de satisfacción ni reembolsos automáticos. Aunque los principiantes pueden empezar en planes gratuitos, para mejores resultados en todos los flujos y agentes IA recomendamos una suscripción de pago en al menos una plataforma líder (ChatGPT, Claude, Gemini o Grok).',
      "Transparency & Affiliate Disclosure: As an Amazon Associate I earn from qualifying purchases. Some links on Mia's Corner (including ElevenLabs, ComfyUI @comfyui #Comfyui, Higgsfield AI, and Amazon) are affiliate links — I may earn a small commission at no extra cost to you.":
        '<strong>Transparencia y Aviso de Afiliados:</strong> Como Afiliado de Amazon, obtengo ingresos por compras adscritas. Algunos enlaces en Mia\'s Corner (incluyendo ElevenLabs, ComfyUI, Higgsfield AI y Amazon) son enlaces de afiliado — puedo recibir una pequeña comisión sin coste adicional para ti.',
      "© 2026 Mia's Corner · Tech, AI Tutorials & L81 Studio Lab · miavirtual26@gmail.com":
        '© 2026 Mia\'s Corner · Tecnología, Tutoriales IA y L81 Studio Lab · <a href="mailto:miavirtual26@gmail.com" style="color:var(--accent);text-decoration:none;">miavirtual26@gmail.com</a>'
    }
  };

  function norm(str) {
    return String(str || "").replace(/\s+/g, " ").trim();
  }

  function collectNodes() {
    const selectors = [
      ".hud-chip",
      "nav a",
      "header a",
      ".eyebrow",
      "h1",
      "h2",
      "h3",
      ".hero-desc",
      ".hero-sub",
      ".hero-trust",
      ".float-badge",
      "#holo-sub",
      ".sec-kicker",
      ".sec-sub",
      ".pill",
      ".badge",
      ".mini-badge",
      ".card p",
      ".card-foot span",
      ".card-foot button",
      ".card-foot a",
      ".goal-chip",
      ".app-cat-btn",
      ".hero-actions a",
      "#pro-unlock-btn",
      "#pro-pill",
      "#pro-badge-pill",
      ".pro-link",
      ".finder-box > div:first-child",
      "#kits p",
      "#kits > div:last-child > div:first-child",
      "#services p",
      "#services > div:last-child span",
      "#services > div:last-child a",
      "#contact p",
      "#tools p",
      "#tutorials p",
      "#vlog p",
      "#gear p",
      "#music p",
      "#worlds p",
      "footer p",
      "footer strong",
      "footer span",
      "footer a",
      "#mia-orb span",
      ".drawer-head strong",
      ".drawer-head span",
      ".msg.mia",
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
      } else if (HTML_MAP[lang] && Object.prototype.hasOwnProperty.call(HTML_MAP[lang], orig)) {
        el.innerHTML = HTML_MAP[lang][orig];
        el.dataset.i18nTranslated = "1";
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
