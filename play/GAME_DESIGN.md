# OCEAN FRONTIER — Game Design Document & Studio Phased Plan (V2)

> **Projeto:** Ocean Frontier (Three.js / WebGL2 · 60 FPS no browser · `https://miafuture.com/play/`)
> **Versão:** Story Survival Edition (Evolução sobre a base do Episódio 1 — **não recomeça do zero!**)
> **Foco imediato:** **Capítulo 1 (A Praia — 1.ª hora completa e polida com qualidade de estúdio)**. Capítulos 2–4 desenhados na arquitetura de dados para expansão limpa sem refazer o motor.
> **Regra de ouro:** Zero formas geométricas cruas (cubos, cilindros, esferas) como objetos finais; zero itens-quadrado no chão; zero texto misturado entre línguas; 60 FPS estáveis com opção de qualidade baixa.

---

## 1. Visão & Direção de Arte (Fortnite Estilizado × ARK × Subnautica)

### 1.1 Identidade Visual
Mistura coesa entre:
- **Fortnite (formas & leitura):** silhuetas cheias, proporções heróicas e legíveis, paleta vibrante mas controlada, sombras coloridas em azul-índigo frio (nunca preto sujo) e transições suaves de luz (*Half-Lambert / Wrap Diffuse*).
- **ARK: Survival Ascended (ilha & sobrevivência):** praia em curva suave com espuma animada, palmeiras em aglomerados com clareiras abertas, penhascos calcários meio enterrados com cascatas e rio de água turquesa, machado de pedra artesanal, fogueira com luz tremeluzente e sombras reais na noite densa, e um **obelisco/torre alienígena colossal** recortado no horizonte enevoado.
- **Subnautica (oceano & mistério):** destroços da nave-mãe **Vésper** semi-submersos a arder com coluna de fumo negro na baía, água turquesa translúcida com cáusticas solares dançantes no fundo, florestas de algas ondulantes, corais variados, raios de luz volumétricos suaves e fauna marinha viva.

### 1.2 Arquitetura Gráfica de Estúdio em Three.js (Pesquisa Técnica 2025/2026)
Mantemos o pipeline já verificado a **60 FPS** (`ACESFilmicToneMapping`, `sRGB`, HDRI CC0 via `PMREMGenerator`, `CSM` 2 cascatas, `GTAOPass` half-res, `UnrealBloomPass` calibrado, `ColorGradeShader`, `SMAAPass`) e aplicamos **6 saltos visuais decisivos**:
1. **Iluminação Estilizada (Wrap / Half-Lambert + Sombras Coloridas):** ajuste no `HemisphereLight` e gradiente por hora do dia (Amanhecer dourado → Meio-dia turquesa vibrante → Pôr-do-sol âmbar-coral → **Noite verdadeiramente escura** com luar azul-prata, bioluminescência e fogo quente).
2. **Canopy Normal Transfer + Subsurface Scattering + Vento GPU nas Árvores & Folhagem:** no Blender 4.5 transferimos normais esféricas suaves para as copas das palmeiras e árvores tropicais (eliminando o aspeto «ruidoso/fragmentado» das folhas), adicionamos translucidez solar pelas costas (`dot(-V, L)`) e deslocamento por vento em GPU com `customDepthMaterial` sincronizado (sombras acompanham o vento!).
3. **Splatmap de Terreno Macro + Relevo Orgânico:** clareiras naturais, dunas suaves de praia, margens de rio húmidas mais escuras e brilhantes, rochas meio enterradas com blend de areia/musgo e *contact shadows* junto ao solo.
4. **Oceano com Espuma Dinâmica de Margem + Cáusticas no Fundo + Bolhas Transparentes:** espuma orgânica junto à praia e rochedos salientes (baseada na profundidade real do terreno), projeção de cáusticas animadas no fundo arenoso, raios solares suaves debaixo de água, nevoeiro progressivo por profundidade e **zero bordas do terreno visíveis** no horizonte subaquático.
5. **Orçamento Inteligente de Luzes Dinâmicas (60 FPS à Noite):** pool máximo de **2 luzes locais com sombras reais** (a Fogueira acesa mais próxima com tremor orgânico de cor/intensidade + a Lanterna `[F]` do exofato) + bioluminescência emissiva gratuita via bloom.
6. **Passagem Única `stylizeMaterial()` no Loader (`assets.js`):** normaliza saturação, rugosidade (`0.34–0.86`), `anisotropy = 8` e resposta ambiente em TODOS os modelos (reaproveitados + CC0 + Blender), garantindo uma direção de arte 100 % unificada.

---

## 2. História — *O Sinal do Fundo* (Ano 2341)

- **Protagonista:** Piloto humano/sintético no exofato **M1A-09** a bordo da nave de expedição **Vésper**.
- **Incidente:** Ao aproximar-se de um planeta oceânico não cartografado, um pulso energético vindo das profundezas abate a *Vésper*, que se despenha na baía junto à costa.
- **Companheiro Inicial — ECHO:** Drone de reconhecimento da *Vésper*, inicialmente avariado e a faiscar na areia. Quando reparado, ilumina a noite, faz scans 3D, avisa perigos e descodifica inscrições e registos.
- **O Grande Mistério:** O que abateu a *Vésper* não foi um meteorito — foi uma **máquina alienígena adormecida no fundo do mar**, protegida por ruínas monumentais da civilização que a construiu.
- **Objetivo Final (Arco dos 4 Capítulos):** Sobreviver, decifrar a máquina, e decidir o desfecho: **reconstruir a nave de fuga** ou **desligar a máquina abissal** (salvando futuras expedições).
- **Como a história é contada:** cenas curtas em tempo real, falas diegéticas do **ECHO** (com retrato 2D + som de rádio), registos da tripulação da *Vésper* espalhados pelos destroços e inscrições gravadas nas ruínas.

---

## 3. Abertura Cinematográfica (Intro 60–90 s, com Botão «Saltar [ESC / Espaço]»)

1. **0–20 s — Cockpit da *Vésper* (Ano 2341):** painel com alarmes vermelhos a piscar, voz/texto da IA de bordo e do ECHO, janela do cockpit mostrando o planeta oceânico lá em baixo; subitamente um **feixe turquesa-esmeralda** dispara do oceano e atinge o casco.
2. **20–45 s — Queda em Tempo Real:** câmara treme violentamente, faíscas e fumo no cockpit, queda atmosférica através de nuvens iluminadas, sirene de impacto iminente.
3. **45–58 s — Impacto na Água & Ecrã Preto:** estrondo grave subaquático, bolhas a subir, batimento cardíaco abafado, rádio cortado (*«…M1A-09… responde…»*).
4. **58–75 s — Acordar na Praia (Sem Menus!):** olhos abrem-se lentamente (`vignette` a abrir) na areia dourada molhada; ondas a rebentar à esquerda, a carcaça da **Vésper a arder com fumo negro** na baía ao fundo, e **ECHO a faiscar** a 12 metros na praia. A câmara recua suavemente para 3.ª pessoa atrás de `M1A-09` e **o controlo passa imediatamente para o jogador — zero menus ou pop-ups bloqueantes!**

---

## 4. Ciclo de Jogo & Ritmo de Recompensas (Regra dos 5 Minutos)

> **Ciclo central:** `Explorar → Recolher → Construir/Fabricar → Desbloquear zona/ferramenta nova → História → Desafio maior`
> **Regra de pacing:** Nunca mais de **5 minutos** sem um desbloqueio tangível, descoberta visual ou acontecimento narrativo.

### 4.1 Início «Zero-to-Hero»
- O jogador acorda **SEM NADA**: sem armas, sem base construída, sem jetpack, sem inventário cheio.
- Apenas possui a **Ferramenta de Feixe de Emergência** (fraca, alcance curto `5 m`, recolha lenta) no Slot `1`.
- Todos os restantes slots da barra rápida (`2–0`), mapas, receitas e módulos de HUD só aparecem à medida que são desbloqueados.

### 4.2 Progressão Completa do Capítulo 1 — *A Praia* (Primeira Hora, 100 % Polida)

| Tempo | Missão / Marco | O que o jogador faz | Desbloqueio imediato |
|---|---|---|---|
| **0–3 min** | **1. Sinal na Areia** | Acorda na praia, aproxima-se do **ECHO** avariado nos destroços de praia, apanha madeira à deriva, pedras soltas e fibras de palmeira. | HUD de objetivos + Recolha rápida `[E]` + Diário `[J]` |
| **3–8 min** | **2. Primeiras Ferramentas** | Abre o painel de fabrico `[V]` e cria **Machado de Pedra** (corta árvores rápido) e **Picareta de Pedra** (parte rochas e minério). | Slots `2` (Machado) e `3` (Picareta) + recolha física de árvores/rochas! |
| **8–15 min** | **3. Fogo & Primeiro Alimento** | Derruba palmeiras/árvores e parte rochas, constrói a **Fogueira** (com luz tremeluzente + sombras), caça um caranguejo/veado costeiro, esquarteja (`[E]`) para obter bife/pele/ossos em 3D, e **cozinha na fogueira**. | Fogueira funcional (luz, calor, cozinha, afasta predadores) + Slot `4` (Bife Assado) + Coconuts/Água fervida! |
| **15–25 min** | **4. O Primeiro Abrigo** | Recolhe madeira, fibra e pedra, ativa construção `[B]` (encaixe em grelha com pré-visualização **verde/vermelha**) e constrói **Abrigo de Praia** (Fundação + Paredes + Porta + Telhado + Cama/Saco de Dormir). | **Dormir & Gravar** na cama + ponto de renascimento + proteção contra frio noturno! |
| **25–35 min** | **5. Sobreviver à Primeira Noite** | Cai a **primeira noite escura** (ciclo 16 min: 10 min dia / 6 min noite). Predadores noturnos (Rastejadores das Sombras) rondam a linha de árvores fora da luz da fogueira. O jogador defende-se com **Lança de Pedra** + **Lanterna `[F]`** + calor da fogueira até ao amanhecer (ou dorme no abrigo). | Lança de Pedra (Slot `5`) + Lanterna `[F]` + sobreviver à Noite 1! |
| **35–50 min** | **6. Reparar o ECHO** | Ao amanhecer, segue os sinais de socorro nos destroços ardentes da *Vésper* e numa gruta costeira de maré baixa para recuperar **3 Módulos de Diagnóstico** + **3 Registos da Tripulação**. Repara o ECHO na praia. | **ECHO operacional** (ilumina, faz scan 3D de recursos/fauna, avisa perigos, ativa Minimapa + Mapa `[M]` + menu de comandos `[T]`) + **Cena de revelação da Máquina Submersa** → Gancho para o Capítulo 2 (O Recife)! |

### 4.3 Visão dos Capítulos Futuros (Arquitetura Preparada, Implementação Posterior)
- **Capítulo 2 — O Recife:** Máscara de O₂ e barbatanas → pesca, algas, cristais → bancada → arpão → 1.ª ruína monumental. **Boss:** *Caranguejo de Coral Gigante* (carapaça blindada — só vulnerável no ventre depois de investir e chocar contra uma rocha!).
- **Capítulo 3 — Selva e Grutas:** Lanterna melhorada, armadura leve, 1.º companheiro animal domesticável (com comida + ordens `[T]`: Seguir / Ficar / Atacar / Carregar). **Boss:** *Predador Noturno da Selva* (caça pelo som dos passos e pela luz da lanterna!).
- **Capítulo 4 — As Profundezas:** Veículo subaquático, labirinto abissal e ruínas alienígenas com puzzles de energia, luz e pressão. **Boss:** *Guardião Mecânico* em 3 fases + escolha final (Reconstruir a Nave vs Desligar a Máquina).

---

## 5. Sistemas de Sobrevivência, Recolha Física, Fauna & Companheiros

### 5.1 Sobrevivência (5 Barras Reais, Justas e Legíveis)
- **Vida (HP):** dano de quedas, predadores, afogamento ou hipotermia/fome severa; regenera com comida boa + descanso perto da fogueira/abrigo.
- **Fome:** desce gradualmente ao correr/trabalhar; recupera com frutas/cocos (pouco) ou carne/peixe cozinhados na fogueira (muito + bónus temporário de vigor).
- **Sede:** desce mais depressa ao sol do meio-dia; beber água salgada do mar prejudica! Recupera com **Cocos das palmeiras**, **Água doce do rio** (melhor fervida na fogueira) ou **Coletor de Orvalho**.
- **Oxigénio (O₂):** barra circular limpa que **só aparece dentro de água** (escondida em terra!).
- **Temperatura:** confortável de dia (`~26 °C`), desce fortemente à noite (`~8 °C`) e na água funda; **Fogueira** e **Abrigo** aquecem imediatamente com feedback visual subtil (calor âmbar / geada azulada nas bordas quando em perigo).

### 5.2 Ciclo Dia/Noite de 16 Minutos (10 min Dia + 6 min Noite REALMENTE Escura)
- **Dia (10 min):** manhã clara → meio-dia tropical vibrante → pôr-do-sol cinematográfico quente sobre o oceano.
- **Noite (6 min):** céu estrelado + lua crescente, luz ambiente propositadamente baixa para criar **tensão real de sobrevivência** — só iluminada por luar frio nas silhuetas, corais/fungos bioluminescentes, lanterna `[F]` do exofato, ECHO e a luz quente tremeluzente da Fogueira (com sombras dinâmicas projetadas nas árvores e paredes!).
- **Fauna Noturna Distinta:** criaturas passivas recolhem-se; surgem predadores noturnos com olhos brilhantes que hesitam perto do fogo mas emboscam no escuro.

### 5.3 Recolha com Sensação Física de Conquista (ZERO Desaparecimentos Instantâneos!)
- **Árvore / Palmeira:** cada golpe de machado dispara micro-hitstop (`45 ms`), tremor direcional do tronco, explosão de lascas de madeira + som seco; no golpe final, a árvore **tomba fisicamente na direção oposta ao jogador** com aceleração gravitacional e estrondo ao bater no chão, deixando um **toco esculpido** e libertando **3–4 toros 3D + cocos/fibras** que rolam ligeiramente!
- **Rocha / Veio de Minério:** cada golpe de picareta abre **fendas progressivas visuais** (3 estágios), liberta nuvem de poeira + faíscas metálicas, e no golpe final **estilhaça-se em pedaços 3D de pedra/minério** que saltam no chão!
- **Animal (Caça & Esquartejar):** cada animal tem comportamento real (foge se passivo, avisa e investe se territorial), reage ao impacto com recuo e animação, tomba com animação de morte (não desaparece!), e ao pressionar `[E]` junto ao corpo **esquarteja-se** libertando **bifes 3D, pele e ossos 3D**!
- **Itens no Chão (PROIBIDO quadrados!):** cada drop tem **modelo 3D próprio**, aura luminosa suave no chão, física de pequeno salto, **íman suave** para o jogador ao aproximar-se (`< 2,8 m`) e texto flutuante limpo (`+3 Madeira` / `+3 Wood`).

### 5.4 Fauna, Flora & Companheiros
- **Fauna & Flora (Prioridade Debaixo de Água + Costa Viva):**
  - *Capítulo 1 (Costa & Baía Rasa):* palmeiras em grupos, arbustos de fibra, fetos, flores silvestres, rochas meio enterradas, caranguejos costeiros, veados/criaturas da ilha (esqueléticas com idle/andar/correr/atacar/levar dano/morrer — **zero deslizar!**), predadores noturnos, cardumes que fogem, tartarugas, raias, corais variados, algas ondulantes e anémonas/plantas luminosas junto ao recife da baía.
- **ECHO (Drone Companheiro):**
  - Começa avariado na praia; depois de reparado voa junto ao ombro de `M1A-09`, liga holofote à noite/grutas, projeta feixe de scan 3D em recursos/registos, alerta de predadores próximos e obedece ao menu radial `[T]`.
- **Companheiros Animais (Arquitetura pronta no Cap. 1, domesticação completa no Cap. 3):** comando unificado `[T]` (Seguir / Ficar / Atacar / Carregar recursos).

---

## 6. Controlos, HUD Limpo & Registo de Quests

### 6.1 Teclas Exatas (100 % Alinhadas com o Teu Pedido)
| Tecla | Ação |
|---|---|
| `W A S D` | Mover / Nadar 3D |
| `Shift` | Correr / Nadar rápido |
| `Espaço` | Saltar / Subir na água |
| `C` | Agachar / Mergulhar na água |
| `E` (toque) | Interagir / Apanhar / Esquartejar / Cozinhar / Dormir |
| `E` (manter `0,35 s`) | **Menu Radial Rápido** (Comer, Beber, Fogueira, ECHO Scan, Repousar) |
| `1 – 0` | Barra rápida (só mostra slots já desbloqueados!) |
| `I` | Inventário (com ícones 2D próprios!) |
| `V` | Fabricar (Crafting) |
| `B` | Construir (Peças com encaixe em grelha, pré-visualização **Verde / Vermelha**, `R` roda, `T` troca peça, `X` desmonta 75 %) |
| `M` | Mapa progressivo (Fog-of-War — desbloqueado com ECHO) |
| `J` | Diário (Missões, Registos da Tripulação da *Vésper*, Inscrições) |
| `F` | Lanterna do exofato (desbloqueável/ativa à noite) |
| `T` | Comandos de Companheiro (ECHO / Animais: Seguir, Ficar, Atacar, Carregar) |

### 6.2 HUD Minimalista e Progressivo (Legível num Relance)
- **Topo Centro:** Bússola limpa com pontos cardeais e marcadores de objetivo/destroços/abrigo.
- **Topo Direito:** **Objetivo Ativo** compacto com passos e contadores exatos (ex.: `Madeira 3/10`, `Pedra 2/6`) + marcador 3D no mundo + banner elegante *«Missão Concluída»* com recompensa clara.
- **Baixo Esquerda:** Barras de sobrevivência minimalistas (Vida, Fome, Sede, Temperatura; O₂ só dentro de água) — **discretas quando saudáveis**, só ganham pulso/destaque visual quando abaixo de `30 %`!
- **Baixo Centro:** Barra rápida `1–0` limpa com **ícones 2D gerados (Nano Banana)** — escondendo slots bloqueados até serem conquistados.
- **Baixo Direita:** Minimapa compacto (escondido até reparar o ECHO!).

---

## 7. Melhorias que Proponho às Tuas Ideias (Para o Teu OK!)

Antes de tocar numa única linha de código, proponho **7 melhorias de engenharia e design** que elevam drasticamente a qualidade sem desviar da tua visão:

1. **Evolução Direta em `/play/` Protegida por Tag de Rollback (`backup-ep1-live`):**
   - Por decisão do Pedro, trabalhamos diretamente em `/play/` (mantendo a tag git `backup-ep1-live` intacta para rollback instantâneo caso algo precise de recuar), com entregas faseadas e validação visual + FPS antes de cada avanço.
2. **Sistema Bilingue Limpo `PT-PT / EN` (`i18n.js`) — ZERO Mistura de Idiomas:**
   - Todos os textos vivem em `data/lang_pt.json` e `data/lang_en.json` com um seletor no menu. Tu testas 100 % em **PT-PT** (exactamente como escreveste: *«Madeira 3/10»*, *«Missão concluída»*), e para o vídeo global da Mia no YouTube gravamos 100 % em **EN** com um clique — nunca misturado!
3. **Hidratação Orgânica (Cocos de Palmeira + Água Doce do Rio + Fervura na Fogueira):**
   - Em vez de uma barra de sede frustrante, bater/derrubar palmeiras faz cair **Cocos 3D** que matam sede + pequena fome logo nos primeiros 3 minutos; depois enches cantil no rio de água doce e ferves na fogueira!
4. **Hitstop (`45 ms`) + Queda Física Direcional das Árvores + Fendas Progressivas nas Rochas:**
   - Cada golpe dá feedback tátil real (micro-pausa de impacto, abanão no eixo certo, lascas direcionais, árvore cai *para longe* do jogador com aceleração e som de madeira a estalar, deixando toco + toros rolantes).
5. **ECHO Diegético Real (Scanner Volumétrico + Voz Sintética/Rádio + Dicas Contextuais):**
   - ECHO não é só texto: quando reparado, aponta fisicamente um cone de luz/scan para recursos raros, registos da tripulação escondidos e perigos noturnos, com efeito de rádio limpo.
6. **Gruta Costeira de Maré & Ruína Monumental no Horizonte (Logo no Capítulo 1!):**
   - Mesmo focando 100 % da jogabilidade no Capítulo 1 (Praia), colocamos já: (a) uma **gruta costeira orgânica com 2 saídas**, cristais bioluminescentes e 1 módulo do ECHO; e (b) a **silhueta monumental da torre/ruína alienígena** lá ao fundo e o **recife raso vivo** visível na baía — criando desejo imediato de explorar (efeito *Subnautica* / *ARK* das tuas imagens de referência!).
7. **Arquitetura 100 % Modular (Quebrar o Monólito `main.js`):**
   - Manter a engenharia limpa separando `intro.js`, `survival.js`, `harvesting.js`, `campfire_daynight.js`, `companion_echo.js`, `hud.js`, `i18n.js` e ficheiros `data/ch1_*.json` — assim corrigimos qualquer bug numa fase em minutos sem quebrar o resto!

---

## 8. Plano de Implementação por Fases (Parar, Testar e Aguardar OK no Fim de Cada Fase!)

> **Compromisso:** Em cada fase: (1) backup/commit antes, (2) implementação limpa, (3) verificação real ao vivo no Chrome + medição de FPS + inspeção visual crítica (`read_file`) de capturas antes/depois, (4) gravação automática de material/capturas para o **Episódio 2 da Mia**, e (5) **PARAR**, dizer-te exatamente o que testar e esperar pelo teu OK!

### Fase 0 — Fundação Modular, Assets CC0 & Direção de Arte Estilizada
- Criar tag `backup-ep1-live` no repositório e montar estrutura limpa diretamente em `/play/` (`i18n.js` PT/EN, `models/ch1/`, `assets_2d/`, `textures/cc0/`).
- Descarregar e converter (Blender 4.5 Draco + normal transfer + `stylizeMaterial()`) os modelos **100 % CC0** gratuitos (Quaternius *Stylized Nature MegaKit*, *Survival Pack*, *Animated Animals*, Kenney *Survival/Nature*) + gerar os **ícones 2D e painéis da intro** (Nano Banana) + atualizar `ASSETS.md`.
- **Critério de saída:** Todos os modelos do Cap. 1 validados em grelha de inspeção (escala, +Z frente, pivô no chão, zero primitivas cruas) + relatório visual para ti.

### Fase 1 — Ilha Estilizada de Estúdio, Oceano Vivo & Iluminação Dia/Noite 16 min
- Elevar a Praia, Clareiras, Penhascos, Rio turquesa, Destroços ardentes da **Vésper** (fumo + fogo + faíscas), Gruta Costeira orgânica (2 saídas + cristais), Recife raso vivo (corais, algas ondulantes, cardumes, tartarugas, raias, cáusticas e raios de luz) e silhueta monumental da Ruína no horizonte.
- Implementar **Ciclo Dia/Noite de 16 min** (10 min dia / 6 min noite **realmente escura** com luar + bioluminescência + Lanterna `[F]`).
- **Critério de saída:** 60 FPS medidos (High & Low), capturas antes/depois do mesmo ângulo (Dia, Pôr-do-sol, Noite Escura, Debaixo de Água) + teste de navegação/colisões + câmara suave sem atravessar paredes.

### Fase 2 — Intro Cinematográfica (60–90 s), Início «Sem Nada» & Recolha Física Juicy
- Implementar a **Intro Cinematográfica 60–90 s** (cockpit da *Vésper* → alarme → feixe alienígena → queda a tremer → impacto na água → ecrã preto → acordar na praia sem menus, com botão **Saltar**).
- Arranque **Zero-to-Hero** (só Feixe Fraco no Slot `1`), recolha física de **Árvores** (abanão, lascas, queda física + toco + toros 3D), **Rochas** (3 estágios de fendas, poeira, estilhaços 3D) e **Drops 3D físicos** com brilho suave, íman e `+3 Madeira`.
- **Critério de saída:** Testar intro completa + saltar intro, cortar 3 árvores, partir 3 rochas, confirmar 0 quadrados no chão e 60 FPS.

### Fase 3 — Sobrevivência (5 Barras), Fogueira Dinâmica, Caça/Esquartejar & Construção Verde/Vermelha
- Implementar as 5 barras (Vida, Fome, Sede, Oxigénio só na água, Temperatura), **Fogueira construível** com luz tremeluzente + sombras reais + cozinha + calor + repelir predadores, **Fauna terrestre animada com esqueleto** (reage, foge/ataca, morre com animação, esquarteja com `[E]` → bifes/pele/ossos 3D), **Inventário `[I]`**, **Fabrico `[V]`** (Machado, Picareta, Lança, Fogueira, Cantil, Cama) e **Construção `[B]`** com encaixe em grelha (peças estilizadas CC0/Blender, pré-visualização Verde/Vermelha) + **Dormir & Gravar no Abrigo**.
- **Critério de saída:** Ciclo completo da 1.ª hora: fabricar ferramentas → construir fogueira → caçar/esquartejar/cozinhar → construir abrigo com porta/telhado/cama → dormir/gravar/recarregar.

### Fase 4 — Primeira Noite Real, ECHO Companheiro, Quests, Menu Radial `[E]`/`[T]` & Polimento Final do Cap. 1
- Implementar **Predadores Noturnos** (comportamento distinto à noite, recuam da fogueira), **Missão de Reparar o ECHO** (3 fragmentos nos destroços/gruta + 5 registos da tripulação da *Vésper*), **ECHO Companheiro completo** (luz, scan 3D, aviso de perigos, ordens `[T]`), **Menu Radial** (manter `[E]`), **Diário `[J]`**, **Mapa `[M]`** (desbloqueado com ECHO), **HUD progressivo completo** (barras só destacam <30 %, slots escondidos até desbloquear, banner *«Missão Concluída»*).
- **Critério de saída:** Playthrough completo do Capítulo 1 (0 → ECHO reparado + 1.ª noite sobrevivida + cena final de gancho para o Capítulo 2), 60 FPS verificados, Cloud Save OK, captura completa de vídeo para o **Episódio 2 da Mia**, e promoção para produção (`/play/`) após o teu OK final!
