# OCEAN FRONTIER V2 — Registo de Assets 3D, 2D & Texturas (`ASSETS.md`)

> **Orçamento Fase 0:** **`0 €` e `0 créditos Tripo`** — 100 % reaproveitamento dos melhores modelos existentes + **Poly Haven CC0** + **Blender 5.2 LTS (Draco + WebP PBR)** + **Nano Banana (2D)**.
> **Regra de ouro:** Zero primitivas cruas (cubos/cilindros/esferas) como objetos finais; zero itens-quadrado no chão; todas as peças do Cap. 1 têm cópia de segurança local preservada.

---

## 1. Modelos 3D Reaproveitados do Projeto Atual (Mantidos e Harmonizados via `stylizeMaterial()`)

| Asset | Ficheiro em `/play/models/` | Uso em Ocean Frontier V2 | Estado |
|---|---|---|---|
| Exofato Piloto `M1A-09` | `hero_robot.glb` | Protagonista jogável (c/ animações esqueléticas) | **PRONTO** |
| Destroços da Nave *Vésper* | `mothership_wreck.glb` | Carcaça semi-submersa a arder na baía do Cap. 1 | **PRONTO** |
| Drone Companheiro **ECHO** | `drone_companion.glb` | Avariado na praia → Companheiro operacional | **PRONTO** |
| Cápsula / Base de Emergência | `drop_pod.glb` | Destroços da queda / cápsula na praia | **PRONTO** |
| Nave de Expedição | `starship.glb` | Objetivo final / reconstrução (Cap. 4) | **PRONTO** |
| Veado / Criatura Costeira | `lumina_critter.glb` | Fauna terrestre passiva (Cap. 1–3) | **PRONTO** |
| Palmeira Original | `palm_tree.glb` | Variedade secundária de costa | **PRONTO** |
| Árvore Alienígena | `alien_tree_a.glb` | Selva interior / Cap. 3 | **PRONTO** |
| Arco Submerso & Recife | `reef_arch.glb`, `reef_coral.glb`, `coral_sponge.glb` | Baía rasa e recife visível (Cap. 1–2) | **PRONTO** |
| Fauna Marinha | `reef_fish.glb`, `sea_turtle.glb`, `reef_manta.glb`, `reef_shark.glb`, `glow_jellyfish.glb`, `abyss_whale.glb` | Oceano vivo + Cap. 2–4 | **PRONTO** |

---

## 2. Novos Modelos 3D do Capítulo 1 — *A Praia* (37 Modelos · Blender 5.2 + Poly Haven CC0 + Draco/WebP)

> **Pasta ativa:** `/play/models/ch1/` · **Total:** 37 `.glb` (~12,96 MB comprimidos Draco + WebP) · **Validação visual:** 100 % inspecionados em grelha de estúdio e verificados ao vivo no browser a 60 FPS.

### 2.1 Árvores com Canopy Normal Transfer, Tocos & Flora (7)
| Chave (`CH1_ASSET_MANIFEST`) | Ficheiro | Detalhe Técnico | Estado |
|---|---|---|---|
| `ch1_palm_tree` | `palm_tree_stylized.glb` | Tronco curvo segmentado (`bark` CC0), 4 cocos sob a copa, 16 frondes com **Canopy Normal Transfer** | **PRONTO & VERIFICADO** |
| `ch1_stump_palm` | `tree_stump_palm.glb` | Toco com raízes e corte de machado exposto (fica quando a palmeira cai) | **PRONTO & VERIFICADO** |
| `ch1_jungle_tree` | `jungle_tree_stylized.glb` | Tronco nodoso + 8 massas folhosas estilizadas Fortnite c/ **Canopy Normal Transfer** | **PRONTO & VERIFICADO** |
| `ch1_stump_jungle` | `tree_stump_jungle.glb` | Toco largo de árvore da selva | **PRONTO & VERIFICADO** |
| `ch1_bush_fiber` | `bush_fiber.glb` | Roseta de fetos tropicais + bagas corais (fonte de fibra vegetal) | **PRONTO & VERIFICADO** |
| `ch1_flower_tropical` | `flower_tropical.glb` | Hibiscos tropicais estilizados para quebrar planícies | **PRONTO & VERIFICADO** |
| `ch1_mushroom_biolum` | `mushroom_biolum.glb` | Cogumelos bioluminescentes ciano (noite escura & gruta costeira) | **PRONTO & VERIFICADO** |

### 2.2 Ferramentas & Armas de Mão (+Z Frente · 5)
| Chave | Ficheiro | Detalhe Técnico | Estado |
|---|---|---|---|
| `ch1_tool_beam` | `tool_salvage_beam.glb` | Feixe de Emergência inicial (Slot `1`) — laranja/branco sci-fi + núcleo ciano | **PRONTO & VERIFICADO** |
| `ch1_tool_hatchet` | `tool_stone_hatchet.glb` | Machado de Pedra estilo ARK (cabo entalhado, lâmina de sílex lascado, corda cruzada) | **PRONTO & VERIFICADO** |
| `ch1_tool_pickaxe` | `tool_stone_pickaxe.glb` | Picareta de Pedra de ponta curva dupla + amarração de fibra | **PRONTO & VERIFICADO** |
| `ch1_tool_spear` | `tool_stone_spear.glb` | Lança de Pedra com ponta lascada + amarração + penas | **PRONTO & VERIFICADO** |
| `ch1_tool_torch` | `tool_torch.glb` | Tocha artesanal com pano oleado e chama estilizada | **PRONTO & VERIFICADO** |

### 2.3 Fogueira & Rochas com Fendas Progressivas (4)
| Chave | Ficheiro | Detalhe Técnico | Estado |
|---|---|---|---|
| `ch1_campfire` | `campfire.glb` | Anel de 11 pedras costeiras, leito de brasas, lenha cruzada + espeto de madeira | **PRONTO & VERIFICADO** |
| `ch1_rock_0` | `rock_stage_0.glb` | Rocha costeira intacta (`rock` CC0 PBR) | **PRONTO & VERIFICADO** |
| `ch1_rock_1` | `rock_stage_1.glb` | Estágio intermédio com fendas profundas + estilhaços laterais | **PRONTO & VERIFICADO** |
| `ch1_rock_2` | `rock_stage_2.glb` | Estágio crítico partido em 3 blocos inclinados + veio de quartzo interno | **PRONTO & VERIFICADO** |

### 2.4 Drops Físicos 3D — ZERO Quadrados no Chão! (9)
| Chave | Ficheiro | Descrição | Estado |
|---|---|---|---|
| `ch1_drop_log` | `drop_log.glb` | Molho de 3 toros cortados atados com corda | **PRONTO & VERIFICADO** |
| `ch1_drop_stone` | `drop_stone.glb` | Conjunto de 3 pedras costeiras lascadas | **PRONTO & VERIFICADO** |
| `ch1_drop_fiber` | `drop_fiber.glb` | Feixe de fibras verdes de palmeira atado | **PRONTO & VERIFICADO** |
| `ch1_drop_coconut` | `drop_coconut.glb` | Coco aberto com polpa branca/água + coco inteiro | **PRONTO & VERIFICADO** |
| `ch1_drop_meat_raw` | `drop_meat_raw.glb` | Bife cru com osso em T e borda de gordura | **PRONTO & VERIFICADO** |
| `ch1_drop_meat_cooked` | `drop_meat_cooked.glb` | Bife assado com marcas de grelha na brasa | **PRONTO & VERIFICADO** |
| `ch1_drop_hide` | `drop_hide.glb` | Rolo de pele curtida atado com cordel | **PRONTO & VERIFICADO** |
| `ch1_drop_bone` | `drop_bone.glb` | Fémur estilizado marfim | **PRONTO & VERIFICADO** |
| `ch1_drop_echo_shard` | `drop_echo_shard.glb` | Módulo hexagonal de diagnóstico ciano do ECHO | **PRONTO & VERIFICADO** |

### 2.5 Peças Modulares de Abrigo do Capítulo 1 (Grelha 4 m × Piso 3 m · 8)
| Chave | Ficheiro | Dimensão & Acabamento | Estado |
|---|---|---|---|
| `ch1_foundation` | `ch1_foundation.glb` | `4×4×0,7 m` estacas de madeira em sapatas de pedra + tábuas biseladas | **PRONTO & VERIFICADO** |
| `ch1_wall` | `ch1_wall.glb` | `4×3 m` pilares, tábuas inferiores, painéis de bambu + escoras em X | **PRONTO & VERIFICADO** |
| `ch1_doorway` | `ch1_doorway.glb` | `4×3 m` com vão livre real `1,6×2,35 m` | **PRONTO & VERIFICADO** |
| `ch1_window` | `ch1_window.glb` | `4×3 m` com janela panorâmica + portadas de bambu abertas | **PRONTO & VERIFICADO** |
| `ch1_roof` | `ch1_roof.glb` | `4,2×4,2 m` telhado inclinado de palha em 3 camadas + vigas cruzadas | **PRONTO & VERIFICADO** |
| `ch1_floor` | `ch1_floor.glb` | `4×4 m` piso de tábuas com vigamento estrutural | **PRONTO & VERIFICADO** |
| `ch1_ramp` | `ch1_ramp.glb` | `4×3 m` escada/rampa com 12 degraus, corrimãos e pilares no solo | **PRONTO & VERIFICADO** |
| `ch1_bedroll` | `ch1_bedroll.glb` | Saco de dormir sobre estrado de madeira + almofada enrolada | **PRONTO & VERIFICADO** |

### 2.6 Landmarks Hero, Eventos Dinâmicos & Fauna Esquelética Animada (10)
| Chave | Ficheiro | Detalhe Técnico | Estado |
|---|---|---|---|
| `ch1_vesper_hero` | `vesper_wreck_hero.glb` | Fuselagem espacial reconstruída em Blender 5.2 (ponte, nervuras blindadas, motores triplos, casco titânio PBR meio submerso a arder) | **PRONTO & VERIFICADO** |
| `ch1_vesper_debris` | `vesper_debris_shard.glb` | Estilhaços de fuselagem e vigas retorcidas espalhados pela praia/baía | **PRONTO & VERIFICADO** |
| `ch1_coastal_cave` | `coastal_cave.glb` | Gruta costeira monumental incrustada na falésia (2 saídas, estalactites, cristais hexagonais translúcidos e runas alienígenas ciano no chão) | **PRONTO & VERIFICADO** |
| `ch1_orbital_pod` | `orbital_supply_pod.glb` | Cápsula orbital hexagonal com escudo térmico, travões aerodinâmicos abertos e feixe de resgate ciano | **PRONTO & VERIFICADO** |
| `ch1_sunken_crate` | `sunken_supply_crate.glb` | Arca impermeável submersa da Vésper com fechadura luminosa ciano | **PRONTO & VERIFICADO** |
| `ch1_horizon_obelisk` | `horizon_obelisk.glb` | Obelisco alienígena monumental estilo ARK (3 lâminas + núcleo flutuante + 2 anéis luminosos) | **PRONTO & VERIFICADO** |
| `ch1_shore_crab` | `fauna_shore_crab.glb` | Caranguejo costeiro **rigged** com 6 animações esqueléticas + telegraph de ataque (`0,42 s`) + knockback | **PRONTO & VERIFICADO** |
| `ch1_night_prowler` | `fauna_night_prowler.glb` | Predador noturno **rigged** com 6 animações + olhos violeta brilhantes + telegraph (`0,52 s`) + reação a fogo/tocha | **PRONTO & VERIFICADO** |
| *(Foliage Atlases)* | `play/textures/foliage/kelp_vine_diff.png`, `coral_fan_diff.png`, `sea_anemone_diff.png` | 3 atlases botânicos subaquáticos alpha-cutout Subnautica (kelp ondulante c/ sementes douradas, gorgónias rosa, anémonas bioluminescentes ciano) | **PRONTO & VERIFICADO** |
| *(Terrestrial Atlases)* | `play/textures/foliage/` (`palm_frond`, `jungle_canopy`, `tropical_fern`, `coastal_shrub`, `grass_tuft`, `wildflower_tuft`) | 6 atlases botânicos alpha-cutout + normal maps (ARK coastal ecosystem) | **PRONTO & VERIFICADO** |

---

## 3. Texturas PBR & HDRIs CC0 (`/play/textures/cc0/` — Poly Haven CC0 1.0)

| Conjunto | Fonte Poly Haven (CC0) | Mapas / Ficheiro | Estado |
|---|---|---|---|
| HDRI Dia Tropical | `blue_lagoon_sunny` | `tropical_day_1k.hdr` | **PRONTO** |
| HDRI Pôr-do-Sol | `coastal_sunset` | `coastal_sunset_1k.hdr` | **PRONTO** |
| HDRI Noite Escura | `blue_lagoon_night` | `tropical_night_1k.hdr` | **PRONTO** |
| Casca de Árvore | `bark_brown_02` | `bark_diff/nor/rough/ao.jpg` | **PRONTO** |
| Tábuas de Madeira | `brown_planks_04` | `wood_planks_diff/nor/rough/ao.jpg` | **PRONTO** |
| Palha / Bambu | `bamboo_wall_02` | `thatch_diff/nor/rough/ao.jpg` | **PRONTO** |
| Areia, Rocha, Relva, Metal | `coast_sand_01`, `rock_face`, `aerial_grass_rock`, `metal_plate` | `sand_*`, `rock_*`, `grass_*`, `metal_*` | **PRONTO** |

---

## 4. Arte 2D — Ícones, Retratos & Painéis da Intro (`/play/assets_2d/` — Nano Banana)

- **4 Painéis Cinematográficos 16:9 da Intro (`1280×720`):** `intro_01_cockpit.jpg`, `intro_02_beam.jpg`, `intro_03_crash.jpg`, `intro_04_impact.jpg` — **PRONTOS & VERIFICADOS**.
- **3 Retratos de Diálogo (`512×512`):** `portrait_m1a09.jpg`, `portrait_echo_damaged.jpg`, `portrait_echo_repaired.jpg` — **PRONTOS & VERIFICADOS**.
- **18 Ícones de Inventário/Hotbar (`128×128` PNG em `assets_2d/icons/`):** `salvage_beam`, `stone_hatchet`, `stone_pickaxe`, `stone_spear`, `torch`, `campfire`, `wood`, `stone`, `fiber`, `coconut`, `meat_raw`, `meat_cooked`, `hide`, `bone`, `canteen`, `shelter`, `bedroll`, `echo_shard` — **PRONTOS & VERIFICADOS**.

---

## 5. Assets Reservados para Capítulos Futuros (Fora do Escopo do Cap. 1)

| Capítulo | O que faltará criar/escolher mais tarde | Estado |
|---|---|---|
| **Cap. 2 (O Recife)** | Máscara de O₂, Barbatanas, Boss Caranguejo de Coral Gigante (ventre vulnerável), Bancada de Recife, Ruína Monumental Submersa com portal de mecanismo | *Planeado (Cap. 2)* |
| **Cap. 3 (Selva & Grutas)** | Armadura Leve, Lanterna Melhorada, Boss Predador de Som/Luz, Companheiro Animal Domesticável | *Planeado (Cap. 3)* |
| **Cap. 4 (Profundezas)** | Labirinto Abissal multi-puzzle + Boss Guardião Mecânico 3 Fases | *Planeado (Cap. 4)* |
