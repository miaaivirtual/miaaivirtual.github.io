/* Mia's Corner v3 — Seamless EN / PT / ES Internationalization */
(function () {
  'use strict';

  const DICT = {
    pt: {
      // Top Nav
      'Home': 'Início',
      'Protect': 'Proteger',
      'Learn': 'Aprender',
      'Tools': 'Apps',
      'Vault': 'Cofre',
      'Optical Lens': 'A Lente',
      'Scam Shield': 'Escudo',
      'Academy': 'Academia',
      'Prompts': 'Prompts',
      'Apps': 'Apps',
      'AI Pulse': 'Radar IA',
      'Community': 'Comunidade',
      'Games': 'Jogos',
      '🎓 45+ Step-by-Step Guides': '🎓 45+ Guias Passo a Passo',
      '📋 32 Prompts & 28 Free Swaps': '📋 32 Prompts & 28 Trocas Grátis',
      '📈 Daily AI Pulse': '📈 Radar Diário de IA',
      'Daily Structured Intelligence · Free & Open': 'Inteligência Diária Estruturada · Grátis & Aberta',
      'AI & Tech ': 'Radar de IA & ',
      'Sentiment Pulse': 'Tendências Tech',
      'Unstructured AI, creator-economy, semiconductor, and regulatory headlines distilled into clean, high-signal briefings — built for creators, founders, and researchers.':
        'Notícias de IA, economia de criadores, semicondutores e regulação filtradas em briefings claros e objetivos — feito para criadores, fundadores e curiosos.',
      'Read Filtered Signals ↓': 'Ver Sinais Filtrados ↓',
      'Open Creator Calculators': 'Abrir Calculadoras Criador',
      'Composite Tech Sentiment': 'Sentimento Tech Composto',
      'Sector Momentum (0–100)': 'Ritmo por Setor (0–100)',
      'All Signals': 'Todos os Sinais',
      'Bullish': 'Em Alta',
      'Watch': 'A Vigiar',
      'Risk': 'Risco',
      'Loading...': 'A carregar...',
      'Prompt Vault': 'Cofre de Prompts',
      'Free Apps': 'Apps Grátis',
      'Free Vault': 'Cofre Grátis',
      'Creator Lab': 'Laboratório Criativo',
      '100% FREE': '100% GRÁTIS',
      'Download Free →': 'Descarregar Grátis →',
      'Download Free (€0) →': 'Descarregar Grátis (€0) →',
      'Explore 45+ Free Tutorials →': 'Explorar 45+ Tutoriais Grátis →',
      'Explore 45+ Free Guides →': 'Explorar 45+ Guias Grátis →',
      'Try Scam Shield 🛡️': 'Testar Escudo Anti-Burla 🛡️',
      'Join Community Forum': 'Entrar no Fórum da Comunidade',
      'About': 'Sobre',
      'Contact': 'Contacto',
      'Privacy Policy': 'Política de Privacidade',
      'Terms of Use': 'Termos de Utilização',
      'Studio Apps': 'Apps Studio',
      'Overlays': 'Overlays',
      'LUTs': 'LUTs',
      'Audio & SFX': 'Áudio & SFX',
      'Kits': 'Kits',
      'Gaming': 'Gaming',
      'Community Forum': 'Fórum da Comunidade',
      'Advertise / Sponsor': 'Publicidade / Patrocínios',
      'Terms': 'Termos',
      // t631u: links do rodapé que ficavam em inglês no modo PT
      'Calculators': 'Calculadoras',
      'Creator Calculators': 'Calculadoras para Criadores',
      'Privacy': 'Privacidade',
      'Prompts & Swaps': 'Prompts e trocas',
      'Scam Alerts': 'Alertas de burlas',
      'Sponsor': 'Patrocínio',
      'All Tools': 'Todas as ferramentas',
      'OBS Overlays': 'Overlays OBS',
      '79 OBS Overlays': '79 Overlays OBS',
      'Stream Extras': 'Extras para streaming',
      '3D LUTs': 'LUTs 3D',
      '49+ Free Guides': '49+ Guias Grátis',
      'Live · 22:00': 'Direto · 22:00',

      // Homepage Hero, Quick Scam Shield, Optical Lens Showcase & 3 Clear Doors
      'ZERO WATERMARKS': 'ZERO MARCAS DE ÁGUA',
      'SCAM SHIELD ACTIVE': 'ESCUDO ANTI-BURLA ATIVO',
      'DAILY LIVE': 'DIRETO DIÁRIO',
      'MIA FUTURE · Everyday Tech & Safety Hub': 'MIA FUTURE · Tecnologia & Segurança no Dia a Dia',
      'MIA FUTURE · Everyday Tech & Safety Hub · 100% Free': 'MIA FUTURE · Tecnologia & Segurança no Dia a Dia · 100% Grátis',
      'Mia AI · Everyday Tech & Safety Hub': 'MIA FUTURE · Tecnologia & Segurança no Dia a Dia',
      'Mia AI · Everyday Tech & Safety Hub · 100% Free': 'MIA FUTURE · Tecnologia & Segurança no Dia a Dia · 100% Grátis',
      'Technology made simple.': 'Tecnologia simples.',
      'Life made safer.': 'Vida digital mais segura.',
      'Your everyday companion to spot scams, learn AI without jargon, and use free tools.':
        'A tua companheira do dia a dia para detetar burlas, aprender IA sem jargão e usar ferramentas grátis.',
      '🛡️ Got a strange SMS, WhatsApp, or link? Paste it here':
        '🛡️ Recebeste uma SMS, WhatsApp ou link estranho? Cola aqui',
      'Paste a suspicious message, MB WAY text, or link...':
        'Cola aqui uma mensagem suspeita, texto MB WAY ou link...',
      'Check Now →': 'Analisar Agora →',
      '100% private · runs in your browser · nothing uploaded':
        '100% privado · corre no teu browser · nada é enviado',
      "Mia's Optical Lens · 2035 Optical X-Ray": 'A Lente da Mia · Raio-X Ótico 2035',
      'Drag optical glass over any SMS and see the lie unmasked in real time — with easy reading and Portuguese voice!':
        'Arrasta vidro ótico sobre qualquer SMS e vê a mentira desmascarada em tempo real — com leitura fácil e voz em Português!',
      "✨ Open Mia's Optical Lens (WebGL 60fps) →": '✨ Abrir A Lente da Mia (WebGL 60fps) →',
      '15 Free Browser Apps': '15 Apps Grátis no Browser',
      'MIA FUTURE · 100% Free': 'MIA FUTURE · 100% Grátis',
      'Mia AI · 100% Free': 'MIA FUTURE · 100% Grátis',
      'MIA FUTURE Academy': 'MIA FUTURE Academy',
      'Mia AI Academy': 'MIA FUTURE Academy',
      'MIA FUTURE Academy & Community Hub · 100% Free': 'MIA FUTURE Academy & Comunidade · 100% Grátis',
      'Mia AI Academy & Community Hub · 100% Free': 'MIA FUTURE Academy & Comunidade · 100% Grátis',
      'Learn AI, Stay Safe Online & Use ': 'Aprende IA, Protege-te Online & Usa ',
      '15+ Free Tools': '15+ Ferramentas Grátis',
      ' — 100% Free': ' — 100% Grátis',
      'Practical step-by-step AI guides for everyday people, Scam Shield to protect your family from phishing and deepfakes (EN & PT), 15 private browser studio apps with zero watermarks, and a welcoming community forum.':
        'Guias práticos passo a passo de IA para o dia a dia, Escudo Anti-Burla para proteger a tua família de burlas e deepfakes (EN & PT), 15 apps privadas no browser sem marcas de água e um fórum de entreajuda.',
      'MIA FUTURE Academy & Hub': 'MIA FUTURE Academy & Hub',
      'Mia AI Academy & Hub': 'MIA FUTURE Academy & Hub',
      'Zero Paywalls · Zero Watermarks · Built for Everyone': 'Sem Paywalls · Sem Marcas de Água · Feito para Todos',
      'Start Free →': 'Começar Grátis →',

      // 3 Clear Doors (Protect · Learn · Create)
      'Start Here · 3 Clear Paths · 100% Free': 'Começa Aqui · 3 Caminhos Simples · 100% Grátis',
      'Protect, Learn & Create — Without the Jargon': 'Proteger, Aprender & Criar — Sem Jargão',
      'No subscriptions, no hidden upsells. Pick the door you need right now.':
        'Sem subscrições nem truques escondidos. Escolhe a porta de que precisas agora.',
      '1. Protect': '1. Proteger',
      'Scam Shield Checker + 10 Anti-Scam Guides covering MB WAY, CTT, Olá Mãe, fake banks & AI voice cloning scams.':
        'Verificador Escudo Anti-Burla + 10 Guias Anti-Burla sobre MB WAY, CTT, Olá Mãe, bancos falsos e clonagem de voz por IA.',
      '10 Anti-Scam Guides →': '10 Guias Anti-Burla →',
      '45+ GUIDES': '45+ GUIAS',
      '2. Learn': '2. Aprender',
      '45+ Step-by-Step Guides (EN & PT-PT) for ChatGPT, Gemini, phone & PC basics, plus 32 Copy-Paste AI Prompts.':
        '45+ Guias Passo a Passo (EN & PT-PT) de ChatGPT, Gemini, telemóvel e PC, mais 32 Prompts de IA prontos a copiar.',
      'Explore 45+ Guides →': 'Explorar 45+ Guias →',
      '32 AI Prompts →': '32 Prompts de IA →',
      '3. Create': '3. Criar',
      'Free Browser Apps that run 100% privately on your device — CVs, Invoices, QR Codes, Banners, Logos & more.':
        'Apps Grátis no Browser que correm 100% em privado no teu dispositivo — CVs, Faturas, Códigos QR, Banners, Logótipos e mais.',
      'Community Forum →': 'Fórum da Comunidade →',

      // Stats Strip
      '45+ Guides': '45+ Guias',
      'Step-by-step tutorials for all ages': 'Tutoriais passo a passo para todas as idades',
      '15 Studios': '15 Estúdios',
      '15 Free Apps': '15 Apps Grátis',
      'Private Browser Tools': 'Ferramentas Privadas no Browser',
      'Free Browser Apps': 'Apps Grátis no Browser',
      '100% private · zero watermarks': '100% privado · zero marcas de água',
      'EN & PT Shield': 'Escudo EN & PT',
      'Scam & Deepfake Check': 'Verificador de Burlas',
      'MB WAY, SMS & WhatsApp protection': 'Proteção MB WAY, SMS & WhatsApp',
      'MB WAY, CTT, SMS & WhatsApp protection': 'Proteção MB WAY, CTT, SMS & WhatsApp',
      'Free Forum': 'Fórum Grátis',
      'Community Hub': 'Espaço da Comunidade',
      'Ask questions & share scam alerts': 'Tira dúvidas e partilha alertas de burlas',
      '€0 Free': '0 € Grátis',
      'Open Creative Vault': 'Biblioteca Criativa Aberta',
      'Overlays, 3D LUTs, SFX & Kits': 'Overlays, LUTs 3D, SFX & Kits',

      // Prompt Vault Spotlight
      '✨ Bookmark-Worthy Goldmine · EN & PT-PT · 100% Free':
        '✨ Tesouro Para Guardar nos Favoritos · EN & PT-PT · 100% Grátis',
      'AI Prompt Vault & Everyday Tech Cheat Sheets':
        'Cofre de Prompts de IA & Cábulas de Tecnologia',
      '32 real-life copy-paste AI prompts (work, study, contracts, Excel, meals & video), 16 free alternatives to expensive subscriptions (Photoshop, Office, Acrobat, 1Password), an emergency 5-minute scam action card, and 18 essential Windows/Mac shortcuts — all in one zero-paywall page.':
        '32 prompts de IA reais prontos a copiar (trabalho, estudo, contratos, Excel, receitas e vídeo), 16 alternativas grátis a subscrições caras (Photoshop, Office, Acrobat, 1Password), um cartão de emergência anti-burla de 5 minutos e 18 atalhos essenciais de Windows/Mac — tudo numa só página sem paywalls.',
      'Open Prompt Vault & Cheat Sheets →': 'Abrir Cofre de Prompts & Cábulas →',
      'Stop Paying Subscriptions 💸': 'Deixa de Pagar Subscrições 💸',
      '32 Prompts': '32 Prompts',
      '1-click copy · EN & PT-PT': 'Copiar com 1 clique · EN & PT-PT',
      '16 Free Swaps': '16 Alternativas Grátis',
      'Save €1,500+ / year': 'Poupa 1.500 €+ / ano',
      '5-Min Card': 'Cartão 5 Min',
      'Scam & MB WAY emergency': 'Emergência burlas & MB WAY',
      '18 Shortcuts': '18 Atalhos',
      'Windows, Mac & Browser': 'Windows, Mac & Browser',

      // Pillars (legacy compatibility)
      '4 Core Pillars · 100% Free': '4 Pilares · 100% Grátis',
      'Everything You Need to Learn, Protect & Create': 'Tudo o Que Precisas Para Aprender, Proteger & Criar',
      'No subscriptions, no hidden upsells. Every guide, safety check, and browser tool is open to everyone.':
        'Sem subscrições nem truques escondidos. Cada guia, verificador de burlas e ferramenta está aberta a toda a gente.',
      '45+ step-by-step guides covering ChatGPT, Claude, Gemini, local AI, prompting, image/video creation & daily workflows.':
        '45+ guias passo a passo de ChatGPT, Gemini, segurança digital, telemóvel/PC, criação visual e dicas práticas do dia a dia.',
      '45+ Free Guides →': 'Abrir 45+ Guias Grátis →',
      'Protect your family from MB WAY, WhatsApp, SMS phishing, fake banks & AI voice cloning scams with instant red-flag checks.':
        'Protege a tua família de burlas MB WAY, WhatsApp, SMS dos CTT/Via Verde, bancos falsos e clonagem de voz IA em segundos.',
      'Open Scam Shield →': 'Abrir Escudo Anti-Burla →',
      '15 Free Browser Studios': '15 Estúdios Grátis no Browser',
      'Audio Visualizer, Print Studio, QR Designer, Invoice PDF, Thumbnail Maker, Logo & CV builders — runs 100% locally.':
        'Visualizador de Áudio, Print Studio, QR Code, Faturas PDF, Capas, Logótipos e Currículos — corre 100% local e privado.',
      'Launch 15 Free Apps →': 'Abrir 15 Apps Grátis →',
      'GOOGLE LOGIN': 'LOGIN GOOGLE',
      'Sign in with Google to ask AI questions, share scam alerts, post helpful tips, and learn together with fellow members.':
        'Entra com o Google para tirar dúvidas de IA, partilhar alertas de burlas, trocar dicas e aprender em comunidade.',
      'Join the Forum →': 'Entrar no Fórum →',

      // Meet MIA FUTURE — Angel Mia vs Devil Mia
      "MIA FUTURE's Two Sides · Episodes & Shorts": 'Os Dois Lados da MIA FUTURE · Episódios & Shorts',
      'Meet MIA FUTURE — Angel Mia 😇 vs Devil Mia 😈': 'Conhece a MIA FUTURE — Anjo Mia 😇 vs Diabo Mia 😈',
      'Meet Mia AI — Angel Mia 😇 vs Devil Mia 😈': 'Conhece a MIA FUTURE — Anjo Mia 😇 vs Diabo Mia 😈',
      'Across daily Shorts & episodes, MIA FUTURE settles the clash between tempting shortcuts and real AI strategy.':
        'Nos Shorts diários e episódios, a MIA FUTURE decide o duelo entre atalhos tentadores e estratégias reais de IA.',
      'Team Devil · Chaos Mode': 'Equipa Diabo · Modo Caos',
      'Devil Mia 😈': 'Diabo Mia 😈',
      'Sarcastic, skeptical, and always tempting you with lazy shortcuts, viral hype, and zero-effort myths.':
        'Sarcástica, cética e sempre a tentar-te com atalhos preguiçosos, armadilhas e mitos fáceis.',
      'Team Angel · Strategy Mode': 'Equipa Anjo · Modo Estratégia',
      'Angel Mia 😇': 'Anjo Mia 😇',
      'Sharp, honest, and practical — cutting through the noise with real AI workflows, free tools, and steps that work.':
        'Direta, honesta e prática — corta o ruído com factos reais, ferramentas gratuitas e passos que funcionam.',

      // MIA FUTURE Creator Lab (Bonus Resources for Creators)
      'Bonus Resources · €0 Free': 'Recursos Bónus · 0 € Grátis',
      '🎨 MIA FUTURE Creator Lab (Bonus Resources for Creators)': '🎨 MIA FUTURE Creator Lab (Recursos Bónus para Criadores)',
      '🎨 Mia Creator Lab (Bonus Resources for Creators)': '🎨 MIA FUTURE Creator Lab (Recursos Bónus para Criadores)',
      'Streaming, editing videos, or building a channel? Every overlay pack, 3D LUT, DMCA-safe audio track, and creator kit below is 100% free.':
        'A fazer streams, editar vídeos ou criar um canal? Todos os packs de overlays, LUTs 3D, faixas de áudio sem direitos e kits de criador abaixo são 100% grátis.',
      'MIA FUTURE Creator Lab · 100% Free': 'MIA FUTURE Creator Lab · 100% Grátis',
      'Mia Creator Lab · 100% Free': 'MIA FUTURE Creator Lab · 100% Grátis',
      'Switch your stream vibe anytime: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports & Sakura Anime — 16 animated 60fps OBS scenes, 10 PNG webcam frames, 24 panels & 21 WAV alert SFX. Now 100% free in MIA FUTURE Creator Lab.':
        'Muda o estilo da tua live quando quiseres: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports e Sakura Anime — 16 cenas OBS 60fps, 10 molduras PNG, 24 painéis e 21 alertas WAV. Agora 100% grátis no MIA FUTURE Creator Lab.',
      'Switch your stream vibe anytime: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports & Sakura Anime — 16 animated 60fps OBS scenes, 10 PNG webcam frames, 24 panels & 21 WAV alert SFX. Now 100% free in Mia Creator Lab.':
        'Muda o estilo da tua live quando quiseres: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports e Sakura Anime — 16 cenas OBS 60fps, 10 molduras PNG, 24 painéis e 21 alertas WAV. Agora 100% grátis no MIA FUTURE Creator Lab.',
      'Free Community Vault · €0': 'Biblioteca Gratuita da Comunidade · 0 €',
      'Free Creative Vault for Creators & Learners': 'Biblioteca Criativa Grátis para Criadores & Estudantes',
      'Every overlay pack, 3D LUT, DMCA-safe audio track, and creator course in our vault is 100% free to download for the community.':
        'Todos os packs de overlays, LUTs 3D, faixas de áudio sem direitos e cursos da nossa biblioteca são 100% grátis para a comunidade.',
      '10 Digital Kits': '10 Kits Digitais',
      'Courses & Creator Kits': 'Cursos & Kits de Criador',
      'Open Free Vault →': 'Abrir Biblioteca Grátis →',
      'Preview & Download →': 'Ver & Descarregar →',
      'Compare Before / After →': 'Comparar Antes / Depois →',
      'Listen & Download →': 'Ouvir & Descarregar →',
      'Free Community Vault · 100% Free': 'Biblioteca da Comunidade · 100% Grátis',
      'All-4-Themes Streamer Overlay Mega Bundle': 'Mega Pack de Overlays para Stream (4 Temas)',
      'Live Interactive Preview': 'Pré-Visualização Interativa',
      'MIA FUTURE · Technology Made Simple, Life Made Safer · 100% Free':
        'MIA FUTURE · Tecnologia Simples, Vida Digital Mais Segura · 100% Grátis',
      'Mia AI · Technology Made Simple, Life Made Safer · 100% Free':
        'MIA FUTURE · Tecnologia Simples, Vida Digital Mais Segura · 100% Grátis',
      'MIA FUTURE Academy & Community Hub · 100% Free · Learn AI, Stay Safe Online & Create Without Limits':
        'MIA FUTURE Academy & Comunidade · 100% Grátis · Aprende IA, Protege-te Online & Cria Sem Limites',
      'Mia AI Academy & Community Hub · 100% Free · Learn AI, Stay Safe Online & Create Without Limits':
        'MIA FUTURE Academy & Comunidade · 100% Grátis · Aprende IA, Protege-te Online & Cria Sem Limites',

      // Sponsor Page
      'Sponsor MIA FUTURE': 'Patrocinar a MIA FUTURE',
      'Sponsor Mia AI Academy': 'Patrocinar a MIA FUTURE',
      'Put Your Brand in Front of a ': 'Coloca a Tua Marca Perante um Público de ',
      'High-Trust Tech & Safety': 'Tecnologia & Segurança Digital',
      ' Audience': ' de Alta Confiança',
      'Direct Sponsorship Inquiries': 'Contactos Diretos de Patrocínio',
      'Want to Sponsor a Tool, Guide, or Live Episode?': 'Queres Patrocinar uma Ferramenta, Guia ou Direto?',
      'Email Partnerships →': 'Enviar Email de Parceria →',
      'Contact Page': 'Página de Contacto',

      // Home Hero
      "Mia's Corner · Creator Studio & Store": "Mia's Corner · Estúdio & Loja de Criadores",
      'Everything You Need to ': 'Tudo o Que Precisas Para ',
      'Stream, Edit & Create': 'Fazer Stream, Editar & Criar',
      '15 free browser design tools, animated OBS overlay packs, 3D cinema LUTs, DMCA-safe audio vaults, and curated OLED setups — built for modern creators.':
        '15 ferramentas gratuitas no browser, packs de overlays animados para OBS, LUTs 3D de cinema, áudio sem direitos de autor e setups OLED — feitos para criadores modernos.',
      'Explore Streamer Overlays →': 'Explorar Overlays de Stream →',
      'Open 15 Free Apps': 'Abrir 15 Apps Grátis',
      "Mia's Digital Studio": 'Estúdio Digital da Mia',
      '6 Independent Departments · Instant Access': '6 Secções Independentes · Acesso Imediato',
      'Browse All →': 'Ver Tudo →',

      // Home Departments
      'Browse by Department': 'Explorar por Secção',
      'Pick Your Creative Workspace': 'Escolhe a Tua Área Criativa',
      'Every category has its own dedicated page with live visual previews and instant downloads.':
        'Cada categoria tem a sua página dedicada com pré-visualizações ao vivo e download imediato.',
      '4 Themes + Bundle': '4 Temas + Bundle',
      '100% Free': '100% Grátis',
      'Twitch & OBS Overlays': 'Overlays Twitch & OBS',
      'Cyber-Neon, Cozy Lo-Fi, Tactical FPS & Sakura Anime — 60fps HTML5 scenes, cam frames & alert SFX.':
        'Cyber-Neon, Cozy Lo-Fi, Tactical FPS e Sakura Anime — cenas HTML5 a 60fps, molduras de câmara e alertas WAV.',
      'Open Overlays Store →': 'Abrir Loja de Overlays →',

      '100% Browser · No Sign-Up': '100% Browser · Sem Registo',
      'FREE': 'GRÁTIS',
      '15 Free Studio Apps': '15 Apps Studio Grátis',
      'Audio Visualizer, Print Studio, QR Designer, Invoice PDF, Thumbnail Maker, Logo & CV builders.':
        'Visualizador de Música, Print Studio, QR Code, Faturas PDF, Capas/Thumbnails, Logótipos e Currículos.',
      'Launch Free Apps →': 'Abrir Apps Grátis →',

      '24 LUTs + 24 Presets': '24 LUTs + 24 Presets',
      'LUTs & Photo Presets': 'LUTs & Presets de Foto',
      'Real 33×33×33 .cube LUTs & Lightroom .xmp packs with interactive Before/After sliders.':
        'LUTs 3D .cube 33×33×33 reais e presets Lightroom .xmp com comparador interativo Antes/Depois.',
      'Compare Before / After →': 'Comparar Antes / Depois →',

      'DMCA-Safe · WAV + MP3': 'Sem Copyright · WAV + MP3',
      'Free Pack': 'Pack Grátis',
      'Audio, Music & SFX Vault': 'Cofre de Áudio, Música & SFX',
      '25 stream/reel WAV sound effects + 10 stream-safe Lo-Fi & Synthwave background tracks.':
        '25 efeitos sonoros WAV para streams/reels + 10 faixas Lo-Fi & Synthwave 100% livres de direitos.',
      'Listen to Previews →': 'Ouvir Amostras →',

      '10 Digital Kits': '10 Kits Digitais',
      'Free Kits': 'Kits Grátis',
      'Courses & Creator Kits': 'Cursos & Kits de Criador',
      'Local JARVIS A-Z, AI Content Factory, Website Templates, Flux Prompt Bible & Pinterest SEO.':
        'JARVIS Local A-Z, Fábrica de Conteúdo IA, Templates de Sites, Bíblia de Prompts Flux e Pinterest SEO.',
      'View All 10 Kits →': 'Ver Todos os 10 Kits →',

      'PS5 · Xbox · OLED PC': 'PS5 · Xbox · PC OLED',
      'Curated': 'Selecionado',
      'Gaming & Desk Gear': 'Gaming & Setup de Secretária',
      'Hand-picked PlayStation 5, Xbox Series X, 4K OLED monitors, stream mics & minimalist desk gear.':
        'Seleção de PlayStation 5, Xbox Series X, monitores 4K OLED, microfones de estúdio e equipamento minimalista.',
      'Explore Gear Picks →': 'Explorar Equipamento →',

      // Home Community Vault & Free Access
      'Best Value · Save 50%': 'Melhor Valor · Poupa 50%',
      'All-4-Themes Streamer Overlay Mega Bundle': 'Mega Bundle 4 Temas de Overlays de Stream',
      'Switch your stream vibe anytime: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports & Sakura Anime — 16 animated 60fps OBS scenes, 10 PNG webcam frames, 24 panels & 21 WAV alert SFX.':
        'Muda o estilo da tua live quando quiseres: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports e Sakura Anime — 16 cenas OBS 60fps, 10 molduras PNG, 24 painéis e 21 alertas WAV.',
      'Download All 4 Packs — FREE →': 'Descarregar os 4 Packs — GRÁTIS →',
      'Live Interactive Preview': 'Pré-Visualização ao Vivo',
      'Mia Studio · 100% Free Access': 'Mia Studio · Acesso 100% Grátis',
      'Remove watermarks & unlock 4K/300 DPI across all 15 Browser Apps':
        'Remove marcas de água e desbloqueia 4K/300 DPI em todas as 15 Apps',
      'Instant unique license key · Works on up to 3 devices · Cancel anytime.':
        'Chave de licença única instantânea · Funciona até 3 dispositivos · Cancela quando quiseres.',
      'Open Free Studios →': 'Abrir Estúdios Grátis →',
      'Try Apps Free First': 'Experimentar Grátis Primeiro',

      // Apps page
      '100% Browser · Private · Zero Sign-Up': '100% no Browser · Privado · Sem Registo',
      '15 Free ': '15 ',
      'Creator Studio Apps': 'Apps Studio Grátis',
      'Every tool runs locally in your browser — your files never leave your device. Use all 15 tools 100% free with watermark-free 4K/300 DPI exports.':
        'Todas as ferramentas correm localmente no teu browser — os teus ficheiros nunca saem do teu dispositivo. Usa as 15 ferramentas 100% grátis e sem marca de água.',
      'Open All 15 Free Apps →': 'Abrir as 15 Apps Grátis →',
      'All 15 Apps': 'Todas as 15 Apps',
      'Social & Music': 'Redes Sociais & Música',
      'Business & Print': 'Negócios & Impressão',
      'Career & Everyday': 'Carreira & Dia-a-Dia',
      'Launch Free →': 'Abrir Grátis →',
      'Music Video Visualizer': 'Visualizador de Vídeo Musical',
      'Print Studio (300 DPI)': 'Estúdio de Impressão (300 DPI)',
      'Branded QR Code Studio': 'Estúdio de QR Code',
      'Instant Invoice PDF Studio': 'Gerador de Faturas PDF',
      'Pin & Thumbnail Studio': 'Estúdio de Pins & Thumbnails',
      'Carousel Post Studio': 'Estúdio de Carrosséis',
      'Social Banner Studio': 'Estúdio de Banners Sociais',
      'Minimalist Logo Studio': 'Estúdio de Logótipos',
      'Device Mockup Studio': 'Estúdio de Mockups',
      'Café & Restaurant Menu': 'Menus de Café & Restaurante',
      'ATS-Clean CV Studio': 'Criador de Currículo (CV)',
      'Link-in-Bio Builder': 'Criador de Link-in-Bio',
      'Email Signature Studio': 'Assinatura de Email HTML',
      'Certificate Studio': 'Criador de Certificados',
      'Event Invite Studio': 'Criador de Convites',

      // Overlays page
      'All 4 Themes · Save 50%': 'Todos os 4 Temas · Poupa 50%',
      'Pro Twitch & OBS ': 'Overlays Pro ',
      'Streamer Overlays': 'Twitch & OBS',
      '60fps HTML5 Browser Source scenes, transparent 1920×1080 PNG webcam frames, matching channel panels & WAV alert SFX. Zero heavy video bloat — works in OBS, Streamlabs, Twitch, YouTube & Kick.':
        'Cenas HTML5 a 60fps para OBS, molduras PNG transparentes 1920×1080, painéis de canal e alertas sonoros WAV. Sem ficheiros pesados — compatível com OBS, Streamlabs, Twitch, YouTube e Kick.',
      'Download All-4-Themes Pack (FREE) →': 'Descarregar Pack 4 Temas (GRÁTIS) →',
      'Test Live Preview ↓': 'Testar ao Vivo ↓',
      '4 Distinct Aesthetics': '4 Estilos Distintos',
      'Choose Your Stream Identity': 'Escolhe a Identidade do Teu Canal',
      'Every pack is a complete instant ZIP with commercial license and 2-minute OBS setup guide.':
        'Cada pack é um ZIP completo com licença comercial e guia de instalação no OBS em 2 minutos.',
      'Best Seller': 'Mais Vendido',
      'Download Cyber-Neon Pack — FREE →': 'Descarregar Pack Cyber-Neon — GRÁTIS →',
      'Download Cozy Lo-Fi Pack — FREE →': 'Descarregar Pack Cozy Lo-Fi — GRÁTIS →',
      'Download Tactical FPS Pack — FREE →': 'Descarregar Pack Tactical FPS — GRÁTIS →',
      'Download Sakura Anime Pack — FREE →': 'Descarregar Pack Sakura Anime — GRÁTIS →',
      'Interactive Live Preview': 'Pré-Visualização Interativa',
      'Test All 4 OBS Themes in Real Time': 'Testa os 4 Temas OBS em Tempo Real',

      // LUTs page
      'Cinema & Film ': 'LUTs 3D de Cinema ',
      '3D LUTs + Presets': '& Presets Lightroom',
      'Download Cyber Cinema Pack — FREE →': 'Descarregar Pack Cyber Cinema — GRÁTIS →',
      'Download Moody Film Pack — FREE →': 'Descarregar Pack Moody Film — GRÁTIS →',
      'Interactive Comparison': 'Comparação Interativa',
      'Drag to Compare Ungraded vs Graded': 'Arrasta Para Comparar Original vs Com LUT',

      // Audio page
      '100% DMCA-Safe · Commercial License Included': '100% Livre de Copyright · Licença Comercial Incluída',
      'Creator ': 'Áudio, Música ',
      'Audio, Music & SFX Vault': '& Cofre de SFX',
      'Studio-mastered 44.1 kHz WAV sound effects and 320 kbps Lo-Fi / Synthwave background tracks. Zero copyright strikes on Twitch, YouTube, TikTok & Instagram Reels.':
        'Efeitos sonoros WAV 44.1 kHz e faixas Lo-Fi / Synthwave a 320 kbps masterizadas em estúdio. Zero avisos de copyright no Twitch, YouTube, TikTok e Reels.',
      'Download 25 SFX + Loops Pack — FREE →': 'Descarregar Pack 25 SFX + Loops — GRÁTIS →',
      'Download 10 Music Tracks — FREE →': 'Descarregar 10 Faixas Musicais — GRÁTIS →',

      // Kits page
      '10 Digital Kits & Bilingual Courses (EN + PT)': '10 Kits Digitais & Cursos Bilingues (EN + PT)',
      'Courses, Templates & ': 'Cursos, Templates & ',
      'Creator Kits': 'Kits de Criador',
      'Step-by-step blueprints, prompt bibles, and zero-hosting website templates — instant PDF & ZIP download.':
        'Guias passo a passo, bíblias de prompts e templates de sites sem custos de alojamento — download imediato.',
      'Download Course (FREE) →': 'Descarregar Curso (GRÁTIS) →',
      'Download Guide (FREE) →': 'Descarregar Guia (GRÁTIS) →',
      'Download Templates (FREE) →': 'Descarregar Templates (GRÁTIS) →',
      'Download Kit (FREE) →': 'Descarregar Kit (GRÁTIS) →',
      'Download Mini-Course (FREE) →': 'Descarregar Mini-Curso (GRÁTIS) →',
      'Download Bible (FREE) →': 'Descarregar Bíblia (GRÁTIS) →',
      'Download Starter Kit (FREE) →': 'Descarregar Kit Inicial (GRÁTIS) →',
      'Download Blueprint (FREE) →': 'Descarregar Guia (GRÁTIS) →',
      'Click "Preview Demo" on any kit to inspect the exact files, chapters & sample excerpts before buying.':
        'Clica em "Ver Demo" em qualquer kit para veres os ficheiros exatos, capítulos e exemplos antes de comprar.',
      '👁 Preview Demo': '👁 Ver Demo',
      '▶ Live Demo': '▶ Demo ao Vivo',
      '👁 Live Demo': '👁 Ver Demo',
      'Download FREE →': 'Descarregar GRÁTIS →',
      'Get FREE →': 'Obter GRÁTIS →',
      'Free Download →': 'Download Grátis →',
      'Free Access →': 'Acesso Grátis →',
      'Open Free →': 'Abrir Grátis →',

      // Gaming page
      'Curated Hardware · PlayStation · Xbox · OLED PC': 'Hardware Selecionado · PlayStation · Xbox · PC OLED',
      'Gaming & ': 'Gaming & ',
      'OLED Creator Gear': 'Setup OLED',
      'Hand-picked consoles, true-black OLED displays, capture cards, and broadcast microphones — tested for zero-clutter gaming and streaming desks.':
        'Consolas, monitores OLED de preto verdadeiro, placas de captura e microfones broadcast selecionados para setups limpos de gaming e stream.',
      'PlayStation 5 Essentials': 'Essenciais PlayStation 5',
      'Xbox Series X|S & Game Pass': 'Xbox Series X|S & Game Pass',
      'OLED Monitors & Minimalist Desk': 'Monitores OLED & Secretária Minimalista',
      'Streaming Mics, Lights & Capture': 'Microfones, Luzes & Placas de Captura',
      'PS5 Consoles →': 'Consolas PS5 →',
      'OLED Monitors →': 'Monitores OLED →',
      'Desk Lighting →': 'Iluminação →',
      'Capture & Deck →': 'Captura & Deck →',
      'Studio Mics →': 'Microfones →'
    },

    es: {
      // Top Nav
      'Home': 'Inicio',
      'Optical Lens': 'La Lente',
      'Scam Shield': 'Escudo',
      'Academy': 'Academia',
      'Prompts': 'Prompts',
      'Apps': 'Apps',
      'Community': 'Comunidad',
      'Games': 'Juegos',
      'Free Apps': 'Apps Gratis',
      'Free Vault': 'Bóveda Gratis',
      '100% FREE': '100% GRATIS',
      'Download Free →': 'Descargar Gratis →',
      'Download Free (€0) →': 'Descargar Gratis (€0) →',
      'Explore 45+ Free Tutorials →': 'Explorar 45+ Tutoriales Gratis →',
      'Try Scam Shield 🛡️': 'Probar Escudo Anti-Estafas 🛡️',
      'Join Community Forum': 'Unirse al Foro Comunitario',
      'About': 'Acerca de',
      'Contact': 'Contacto',
      'Privacy Policy': 'Política de Privacidad',
      'Terms of Use': 'Términos de Uso',
      'Studio Apps': 'Apps Studio',
      'Overlays': 'Overlays',
      'LUTs': 'LUTs',
      'Audio & SFX': 'Audio & SFX',
      'Kits': 'Kits',
      'Gaming': 'Gaming',
      'Live · 21:45': 'Directo · 21:45',

      // Home Hero
      "Mia's Corner · Creator Studio & Store": "Mia's Corner · Estudio & Tienda de Creadores",
      'Everything You Need to ': 'Todo Lo Que Necesitas Para ',
      'Stream, Edit & Create': 'Hacer Stream, Editar & Crear',
      '15 free browser design tools, animated OBS overlay packs, 3D cinema LUTs, DMCA-safe audio vaults, and curated OLED setups — built for modern creators.':
        '15 herramientas gratuitas en el navegador, packs de overlays animados para OBS, LUTs 3D de cine, audio sin copyright y setups OLED — hechos para creadores modernos.',
      'Explore Streamer Overlays →': 'Explorar Overlays de Stream →',
      'Open 15 Free Apps': 'Abrir 15 Apps Gratis',
      "Mia's Digital Studio": 'Estudio Digital de Mia',
      '6 Independent Departments · Instant Access': '6 Secciones Independientes · Acceso Inmediato',
      'Browse All →': 'Ver Todo →',

      // Home Departments
      'Browse by Department': 'Explorar por Sección',
      'Pick Your Creative Workspace': 'Elige Tu Espacio Creativo',
      'Every category has its own dedicated page with live visual previews and instant downloads.':
        'Cada categoría tiene su propia página con vistas previas en vivo y descarga inmediata.',
      '4 Themes + Bundle': '4 Temas + Bundle',
      '100% Free': '100% Grátis',
      'Twitch & OBS Overlays': 'Overlays Twitch & OBS',
      'Cyber-Neon, Cozy Lo-Fi, Tactical FPS & Sakura Anime — 60fps HTML5 scenes, cam frames & alert SFX.':
        'Cyber-Neon, Cozy Lo-Fi, Tactical FPS y Sakura Anime — escenas HTML5 a 60fps, marcos de cámara y alertas WAV.',
      'Open Overlays Store →': 'Abrir Tienda de Overlays →',

      '100% Browser · No Sign-Up': '100% Navegador · Sin Registro',
      'FREE': 'GRATIS',
      '15 Free Studio Apps': '15 Apps Studio Gratis',
      'Audio Visualizer, Print Studio, QR Designer, Invoice PDF, Thumbnail Maker, Logo & CV builders.':
        'Visualizador Musical, Print Studio, Códigos QR, Facturas PDF, Miniaturas, Logos y Currículums.',
      'Launch Free Apps →': 'Abrir Apps Gratis →',

      '24 LUTs + 24 Presets': '24 LUTs + 24 Presets',
      'LUTs & Photo Presets': 'LUTs & Presets de Foto',
      'Real 33×33×33 .cube LUTs & Lightroom .xmp packs with interactive Before/After sliders.':
        'LUTs 3D .cube 33×33×33 reales y presets Lightroom .xmp con comparador interactivo Antes/Después.',
      'Compare Before / After →': 'Comparar Antes / Después →',

      'DMCA-Safe · WAV + MP3': 'Sin Copyright · WAV + MP3',
      'Free Pack': 'Pack Grátis',
      'Audio, Music & SFX Vault': 'Bóveda de Audio, Música & SFX',
      '25 stream/reel WAV sound effects + 10 stream-safe Lo-Fi & Synthwave background tracks.':
        '25 efectos de sonido WAV para streams/reels + 10 pistas Lo-Fi y Synthwave 100% libres de derechos.',
      'Listen to Previews →': 'Escuchar Muestras →',

      '10 Digital Kits': '10 Kits Digitales',
      'Free Kits': 'Kits Grátis',
      'Courses & Creator Kits': 'Cursos & Kits de Creador',
      'Local JARVIS A-Z, AI Content Factory, Website Templates, Flux Prompt Bible & Pinterest SEO.':
        'JARVIS Local A-Z, Fábrica de Contenido IA, Plantillas Web, Biblia de Prompts Flux y Pinterest SEO.',
      'View All 10 Kits →': 'Ver Los 10 Kits →',

      'PS5 · Xbox · OLED PC': 'PS5 · Xbox · PC OLED',
      'Curated': 'Seleccionado',
      'Gaming & Desk Gear': 'Gaming & Setup de Escritorio',
      'Hand-picked PlayStation 5, Xbox Series X, 4K OLED monitors, stream mics & minimalist desk gear.':
        'Selección de PlayStation 5, Xbox Series X, monitores 4K OLED, micrófonos de estudio y equipo minimalista.',
      'Explore Gear Picks →': 'Explorar Equipamiento →',

      // Home Community Vault & Free Access
      'Best Value · Save 50%': 'Mejor Valor · Ahorra 50%',
      'All-4-Themes Streamer Overlay Mega Bundle': 'Mega Bundle 4 Temas de Overlays de Stream',
      'Switch your stream vibe anytime: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports & Sakura Anime — 16 animated 60fps OBS scenes, 10 PNG webcam frames, 24 panels & 21 WAV alert SFX.':
        'Cambia el estilo de tu directo cuando quieras: Cyber-Neon OLED, Cozy Lo-Fi Café, Tactical FPS Esports y Sakura Anime — 16 escenas OBS 60fps, 10 marcos PNG, 24 paneles y 21 alertas WAV.',
      'Download All 4 Packs — FREE →': 'Descargar Los 4 Packs — GRATIS →',
      'Live Interactive Preview': 'Vista Previa Interactiva',
      'Mia Studio · 100% Free Access': 'Mia Studio · Acceso 100% Gratis',
      'Remove watermarks & unlock 4K/300 DPI across all 15 Browser Apps':
        'Elimina marcas de agua y desbloquea 4K/300 DPI en las 15 Apps',
      'Instant unique license key · Works on up to 3 devices · Cancel anytime.':
        'Clave de licencia única al instante · Funciona hasta en 3 dispositivos · Cancela cuando quieras.',
      'Open Free Studios →': 'Abrir Estudios Gratis →',
      'Try Apps Free First': 'Probar Gratis Primero',

      // Apps page
      '100% Browser · Private · Zero Sign-Up': '100% Navegador · Privado · Sin Registro',
      '15 Free ': '15 ',
      'Creator Studio Apps': 'Apps Studio Gratis',
      'Every tool runs locally in your browser — your files never leave your device. Use all 15 tools 100% free with watermark-free 4K/300 DPI exports.':
        'Todas las herramientas funcionan localmente en tu navegador — tus archivos nunca salen de tu dispositivo. Usa las 15 gratis o desbloquea exportación 4K/300 DPI sin marca de agua.',
      'Open All 15 Free Apps →': 'Abrir las 15 Apps Gratis →',
      'All 15 Apps': 'Todas las 15 Apps',
      'Social & Music': 'Redes Sociales & Música',
      'Business & Print': 'Negocios & Impresión',
      'Career & Everyday': 'Carrera & Día a Día',
      'Launch Free →': 'Abrir Gratis →',
      'Music Video Visualizer': 'Visualizador de Video Musical',
      'Print Studio (300 DPI)': 'Estudio de Impresión (300 DPI)',
      'Branded QR Code Studio': 'Estudio de Códigos QR',
      'Instant Invoice PDF Studio': 'Generador de Facturas PDF',
      'Pin & Thumbnail Studio': 'Estudio de Pins & Miniaturas',
      'Carousel Post Studio': 'Estudio de Carruseles',
      'Social Banner Studio': 'Estudio de Banners Sociales',
      'Minimalist Logo Studio': 'Estudio de Logotipos',
      'Device Mockup Studio': 'Estudio de Mockups',
      'Café & Restaurant Menu': 'Menús de Café & Restaurante',
      'ATS-Clean CV Studio': 'Creador de Currículum (CV)',
      'Link-in-Bio Builder': 'Creador de Link-in-Bio',
      'Email Signature Studio': 'Firma de Email HTML',
      'Certificate Studio': 'Creador de Certificados',
      'Event Invite Studio': 'Creador de Invitaciones',

      // Overlays page
      'All 4 Themes · Save 50%': 'Los 4 Temas · Ahorra 50%',
      'Pro Twitch & OBS ': 'Overlays Pro ',
      'Streamer Overlays': 'Twitch & OBS',
      '60fps HTML5 Browser Source scenes, transparent 1920×1080 PNG webcam frames, matching channel panels & WAV alert SFX. Zero heavy video bloat — works in OBS, Streamlabs, Twitch, YouTube & Kick.':
        'Escenas HTML5 a 60fps para OBS, marcos PNG transparentes 1920×1080, paneles de canal y alertas WAV. Sin archivos pesados — compatible con OBS, Streamlabs, Twitch, YouTube y Kick.',
      'Download All-4-Themes Pack (FREE) →': 'Descargar Pack 4 Temas (GRATIS) →',
      'Test Live Preview ↓': 'Probar en Vivo ↓',
      '4 Distinct Aesthetics': '4 Estilos Distintos',
      'Choose Your Stream Identity': 'Elige La Identidad de Tu Canal',
      'Every pack is a complete instant ZIP with commercial license and 2-minute OBS setup guide.':
        'Cada pack es un ZIP completo con licencia comercial y guía de instalación en OBS en 2 minutos.',
      'Best Seller': 'Más Vendido',
      'Download Cyber-Neon Pack — FREE →': 'Descargar Pack Cyber-Neon — GRATIS →',
      'Download Cozy Lo-Fi Pack — FREE →': 'Descargar Pack Cozy Lo-Fi — GRATIS →',
      'Download Tactical FPS Pack — FREE →': 'Descargar Pack Tactical FPS — GRATIS →',
      'Download Sakura Anime Pack — FREE →': 'Descargar Pack Sakura Anime — GRATIS →',
      'Interactive Live Preview': 'Vista Previa Interactiva',
      'Test All 4 OBS Themes in Real Time': 'Prueba Los 4 Temas OBS en Tiempo Real',

      // LUTs page
      'Cinema & Film ': 'LUTs 3D de Cine ',
      '3D LUTs + Presets': '& Presets Lightroom',
      'Download Cyber Cinema Pack — FREE →': 'Descargar Pack Cyber Cinema — GRATIS →',
      'Download Moody Film Pack — FREE →': 'Descargar Pack Moody Film — GRATIS →',
      'Interactive Comparison': 'Comparación Interactiva',
      'Drag to Compare Ungraded vs Graded': 'Arrastra Para Comparar Original vs Con LUT',

      // Audio page
      '100% DMCA-Safe · Commercial License Included': '100% Libre de Copyright · Licencia Comercial Incluida',
      'Creator ': 'Audio, Música ',
      'Audio, Music & SFX Vault': '& Bóveda de SFX',
      'Studio-mastered 44.1 kHz WAV sound effects and 320 kbps Lo-Fi / Synthwave background tracks. Zero copyright strikes on Twitch, YouTube, TikTok & Instagram Reels.':
        'Efectos de sonido WAV 44.1 kHz y pistas Lo-Fi / Synthwave a 320 kbps masterizadas en estudio. Cero reclamos de copyright en Twitch, YouTube, TikTok y Reels.',
      'Download 25 SFX + Loops Pack — FREE →': 'Descargar Pack 25 SFX + Loops — GRATIS →',
      'Download 10 Music Tracks — FREE →': 'Descargar 10 Pistas Musicales — GRATIS →',

      // Kits page
      '10 Digital Kits & Bilingual Courses (EN + PT)': '10 Kits Digitales & Cursos Bilingües (EN + PT)',
      'Courses, Templates & ': 'Cursos, Plantillas & ',
      'Creator Kits': 'Kits de Creador',
      'Step-by-step blueprints, prompt bibles, and zero-hosting website templates — instant PDF & ZIP download.':
        'Guías paso a paso, biblias de prompts y plantillas web sin costos de hosting — descarga inmediata.',
      'Download Course (FREE) →': 'Descargar Curso (GRATIS) →',
      'Download Guide (FREE) →': 'Descargar Guía (GRATIS) →',
      'Download Templates (FREE) →': 'Descargar Plantillas (GRATIS) →',
      'Download Kit (FREE) →': 'Descargar Kit (GRATIS) →',
      'Download Mini-Course (FREE) →': 'Descargar Mini-Curso (GRATIS) →',
      'Download Bible (FREE) →': 'Descargar Biblia (GRATIS) →',
      'Download Starter Kit (FREE) →': 'Descargar Kit Inicial (GRATIS) →',
      'Download Blueprint (FREE) →': 'Descargar Guía (GRATIS) →',
      'Click "Preview Demo" on any kit to inspect the exact files, chapters & sample excerpts before buying.':
        'Haz clic en "Ver Demo" en cualquier kit para ver los archivos exactos, capítulos y ejemplos antes de comprar.',
      '👁 Preview Demo': '👁 Ver Demo',
      '▶ Live Demo': '▶ Demo en Vivo',
      '👁 Live Demo': '👁 Ver Demo',
      'Download FREE →': 'Descarregar GRÁTIS →',
      'Get FREE →': 'Obter GRÁTIS →',
      'Free Download →': 'Download Grátis →',
      'Free Access →': 'Acesso Grátis →',
      'Open Free →': 'Abrir Grátis →',

      // Gaming page
      'Curated Hardware · PlayStation · Xbox · OLED PC': 'Hardware Seleccionado · PlayStation · Xbox · PC OLED',
      'Gaming & ': 'Gaming & ',
      'OLED Creator Gear': 'Setup OLED',
      'Hand-picked consoles, true-black OLED displays, capture cards, and broadcast microphones — tested for zero-clutter gaming and streaming desks.':
        'Consolas, monitores OLED de negro puro, capturadoras y micrófonos profesionales seleccionados para setups limpios de gaming y streaming.',
      'PlayStation 5 Essentials': 'Esenciales PlayStation 5',
      'Xbox Series X|S & Game Pass': 'Xbox Series X|S & Game Pass',
      'OLED Monitors & Minimalist Desk': 'Monitores OLED & Escritorio Minimalista',
      'Streaming Mics, Lights & Capture': 'Micrófonos, Luces & Capturadoras',
      'PS5 Consoles →': 'Consolas PS5 →',
      'OLED Monitors →': 'Monitores OLED →',
      'Desk Lighting →': 'Iluminación →',
      'Capture & Deck →': 'Captura & Deck →',
      'Studio Mics →': 'Micrófonos →'
    }
  };

  // Store original English text nodes once
  const ORIG = new Map();
  function collectTextNodes() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || ['SCRIPT', 'STYLE', 'CODE', 'NOSCRIPT'].includes(parent.tagName)) continue;
      if (parent.closest('.v3-lang-switch')) continue;
      const raw = node.nodeValue;
      const trimmed = raw.replace(/\s+/g, ' ').trim();
      if (!trimmed) continue;
      if (!ORIG.has(node)) {
        ORIG.set(node, { raw, trimmed, lead: raw.match(/^\s*/)[0], trail: raw.match(/\s*$/)[0] });
      }
    }
  }

  function applyLang(lang) {
    if (!['en', 'pt', 'es'].includes(lang)) lang = 'en';
    localStorage.setItem('mia_lang', lang);
    document.documentElement.lang = lang;
    // t631u: academy.html / scam-shield.html têm o seu próprio estado de idioma; acompanhar a escolha do menu
    try { document.querySelectorAll('.lang-btn[data-lang="' + lang + '"]').forEach(function (b) { if (!b.classList.contains('active')) b.click(); }); } catch (e) {}
    collectTextNodes();
    const map = DICT[lang] || {};
    ORIG.forEach((info, node) => {
      if (lang === 'en') {
        node.nodeValue = info.raw;
      } else {
        const hit = map[info.raw] || map[info.trimmed];
        if (hit) {
          node.nodeValue = info.lead + hit + info.trail;
        } else {
          node.nodeValue = info.raw;
        }
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const orig = el.getAttribute('data-i18n-placeholder');
      if (!orig) return;
      el.setAttribute('placeholder', lang === 'en' ? orig : (map[orig] || orig));
    });
    document.querySelectorAll('.v3-lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
    // Auto-route Amazon Affiliate links: PT/ES -> amazon.es (miaaivirtual-21), EN -> amazon.com (miaaivirtual-20)
    const useES = (lang === 'pt' || lang === 'es');
    document.querySelectorAll('a[href*="amazon."]').forEach(a => {
      let href = a.getAttribute('href') || '';
      if (useES) {
        href = href.replace('https://www.amazon.com/', 'https://www.amazon.es/').replace('tag=miaaivirtual-20', 'tag=miaaivirtual-21');
      } else {
        href = href.replace('https://www.amazon.es/', 'https://www.amazon.com/').replace('tag=miaaivirtual-21', 'tag=miaaivirtual-20');
      }
      a.setAttribute('href', href);
    });
    document.querySelectorAll('code').forEach(c => {
      if (/^miaaivirtual-2[01]/.test(c.textContent)) {
        c.textContent = useES ? 'miaaivirtual-21 (Amazon.es)' : 'miaaivirtual-20 (Amazon.com)';
      }
    });
  }

  function mountSwitcher() {
    const navInner =
      document.querySelector('.v3-nav-inner') ||
      document.querySelector('header.topbar, header.studio-header, header, .topbar');
    if (!navInner || document.querySelector('.v3-lang-switch')) return;
    const style = document.createElement('style');
    style.textContent = `
      .v3-nav-right{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin-left:auto}
      .v3-lang-switch{display:inline-flex;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:3px}
      .v3-lang-btn{background:transparent;border:0;color:#8a8b8e;font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;cursor:pointer;transition:all .15s ease}
      .v3-lang-btn:hover{color:#f7f9fa}
      .v3-lang-btn.active{background:#f7f9fa;color:#090909}
      html[data-theme="porcelain"] .v3-lang-switch{background:rgba(16,19,28,0.05);border-color:rgba(16,19,28,0.16)}
      html[data-theme="porcelain"] .v3-lang-btn.active{background:#090909;color:#ffffff}
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.className = 'v3-nav-right';
    const live = navInner.querySelector('.v3-live');
    const sw = document.createElement('div');
    sw.className = 'v3-lang-switch';
    sw.setAttribute('aria-label', 'Language Selector');
    ['en', 'pt'].forEach(code => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v3-lang-btn';
      btn.dataset.lang = code;
      btn.textContent = code.toUpperCase();
      btn.addEventListener('click', () => {
        applyLang(code);
        // Sync with native EN/PT buttons on pages like scam-shield.html & academy.html
        document.querySelectorAll('button[data-lang="' + code + '"]:not(.v3-lang-btn)').forEach(b => {
          if (!b.classList.contains('active')) b.click();
        });
      });
      sw.appendChild(btn);
    });
    wrap.appendChild(sw);
    if (live) wrap.appendChild(live);
    navInner.appendChild(wrap);
  }

  function lisbon22ToLocal() {
    try {
      const now = new Date();
      // Compute Europe/Lisbon offset dynamically (handles WET UTC+0 and WEST UTC+1 automatically)
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Lisbon',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(now);
      const get = t => Number((parts.find(p => p.type === t) || {}).value || 0);
      const lisbonNowAsUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
      const offsetMs = lisbonNowAsUtc - Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), now.getUTCMinutes());
      const targetUtcMs = Date.UTC(get('year'), get('month') - 1, get('day'), 22, 0) - offsetMs;
      const d = new Date(targetUtcMs);
      const hhmm = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return { hhmm, tz };
    } catch (e) {
      return { hhmm: '22:00', tz: 'Europe/Lisbon' };
    }
  }

  function updateLiveBadges(lang) {
    const info = lisbon22ToLocal();
    const label = lang === 'pt' ? 'Direto' : (lang === 'es' ? 'En vivo' : 'Live');
    document.querySelectorAll('.v3-live').forEach(el => {
      el.textContent = `${label} · ${info.hhmm}`;
      el.title = `22:00 Europe/Lisbon → ${info.hhmm}${info.tz ? ' (' + info.tz + ')' : ''}`;
    });
  }

  function init() {
    mountSwitcher();
    const saved = localStorage.getItem('mia_lang');
    const urlLang = new URLSearchParams(location.search).get('lang');
    let initial = urlLang || saved;
    if (!initial || (initial !== 'en' && initial !== 'pt')) {
      const nav = (navigator.language || 'en').toLowerCase();
      initial = nav.startsWith('pt') ? 'pt' : 'en';
    }
    applyLang(initial);
    updateLiveBadges(initial);
    document.querySelectorAll('.v3-lang-btn').forEach(btn => {
      btn.addEventListener('click', () => updateLiveBadges(btn.dataset.lang || 'en'));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
