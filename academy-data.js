/* Mia AI Academy — 45 Complete Bilingual Tutorials (EN + PT-PT) */
(function (global) {
  'use strict';

  const ACADEMY_CATEGORIES = [
    {
      id: 'all',
      icon: '✨',
      name: { en: 'All Guides', pt: 'Todos os Guias' },
      desc: {
        en: 'Browse all 49 practical step-by-step guides across digital safety, everyday tech, AI models (Claude, ChatGPT/Codex, Grok, Antigravity), and creator tools.',
        pt: 'Explore todos os 49 guias passo a passo sobre segurança digital, tecnologia, modelos de IA (Claude, ChatGPT/Codex, Grok, Antigravity) e ferramentas criativas.'
      }
    },
    {
      id: 'scam_shield',
      icon: '🛡️',
      name: { en: 'Scam Shield & Safety', pt: 'Escudo Anti-Burlas' },
      desc: {
        en: 'Protect yourself, your parents, and your bank account from modern AI voice scams, MB Way fraud, and fake SMS.',
        pt: 'Proteja-se a si, aos seus pais e à sua conta bancária contra burlas de voz com IA, MB Way e SMS falsos.'
      }
    },
    {
      id: 'everyday_tech',
      icon: '📱',
      name: { en: 'Phone & PC Mastery', pt: 'Telemóvel & PC' },
      desc: {
        en: 'Simple, stress-free habits for passwords, storage cleanup, safe online shopping, and backing up family photos.',
        pt: 'Hábitos simples e sem stress para palavras-passe, limpeza de memória, compras seguras e cópias de fotos.'
      }
    },
    {
      id: 'ai_simple',
      icon: '🤖',
      name: { en: 'AI Made Simple', pt: 'IA Sem Complicações' },
      desc: {
        en: 'Master ChatGPT & Codex, Claude & Claude Code, Grok, and Google Antigravity — learn which model to pick, when to switch, and how to save time every day.',
        pt: 'Domine ChatGPT & Codex, Claude & Claude Code, Grok e Google Antigravity — aprenda para que serve cada modelo, quando mudar e como trabalhar muito mais depressa.'
      }
    },
    {
      id: 'creator_tools',
      icon: '🎨',
      name: { en: 'Free Creator Tools', pt: 'Ferramentas Criativas' },
      desc: {
        en: 'Zero-cost workflows for logos, social carousels, standout CVs, QR codes, audio visualizers, and OBS setups.',
        pt: 'Fluxos gratuitos para logótipos, carrosséis, currículos de destaque, códigos QR, visualizadores de áudio e OBS.'
      }
    },
    {
      id: 'digital_skills',
      icon: '💼',
      name: { en: 'Digital Skills & Saving', pt: 'Competências & Poupança' },
      desc: {
        en: 'Honest, practical ways to cut hidden subscriptions, build clean local sites, and publish useful digital resources.',
        pt: 'Formas honestas e práticas de cancelar subscrições escondidas, criar sites locais e publicar recursos digitais úteis.'
      }
    }
  ];

  const ACADEMY_TUTORIALS = [
    /* =====================================================================
       1. SCAM SHIELD & DIGITAL SAFETY (10 TUTORIALS)
    ===================================================================== */
    {
      id: 'ai-voice-clone-scam',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'AI Voice Clone Family Scam: How to Stop It in 10 Seconds',
        pt: 'Burla da Clonagem de Voz com IA: Como Parar em 10 Segundos'
      },
      summary: {
        en: 'Scammers now copy a loved one’s voice from a 5-second social media video and call pretending there is an emergency. Learn the 1-word family defense.',
        pt: 'Os burlões já conseguem copiar a voz de um familiar a partir de 5 segundos de vídeo nas redes sociais e ligar a fingir uma emergência. Aprenda a defesa de 1 palavra.'
      },
      devilTrap: {
        en: 'Panic! A crying voice sounding just like your child or grandchild begs you to send money immediately for a car crash, hospital, or bail—and begs you NOT to tell anyone.',
        pt: 'Pânico! Uma voz a chorar igual à do seu filho ou neto pede-lhe dinheiro imediato para um acidente, hospital ou fiança — e pede-lhe para NÃO contar a ninguém.'
      },
      angelTruth: {
        en: 'Modern AI can clone any public voice in under a minute, but it cannot know private family memories or answer a callback on your real saved phone number.',
        pt: 'A IA moderna consegue clonar qualquer voz pública em menos de um minuto, mas não conhece memórias privadas da família nem atende uma chamada feita para o número verdadeiro.'
      },
      miaRule: {
        en: 'Hang up immediately, take one deep breath, and call your loved one back on their saved number—or ask your secret Family Safe Word.',
        pt: 'Desligue imediatamente, respire fundo e ligue de volta para o número guardado do seu familiar — ou pergunte a vossa Palavra-Passe Familiar secreta.'
      },
      steps: [
        {
          title: { en: 'Recognize the emotional trigger', pt: 'Reconheça o gatilho emocional' },
          text: {
            en: 'Voice-clone calls always sound slightly noisy or rushed, with crying, sirens, or a second "lawyer/police officer" taking over the phone. The goal is to shut down your logical thinking.',
            pt: 'As chamadas com voz clonada têm quase sempre ruído de fundo, choro, sirenes ou um suposto "advogado/polícia" a assumir a chamada. O objetivo é bloquear o seu raciocínio.'
          }
        },
        {
          title: { en: 'Do NOT keep talking—hang up', pt: 'NÃO continue a conversar — desligue' },
          text: {
            en: 'Say "Hold on, I will call you right back" and end the call. Never negotiate, never read bank details, and never follow instructions to buy gift cards or send instant transfers.',
            pt: 'Diga "Espera aí, já te ligo de volta" e termine a chamada. Nunca negoceie, nunca dê dados bancários e nunca faça transferências imediatas ou compre cartões-presente.'
          }
        },
        {
          title: { en: 'Verify through a separate channel', pt: 'Confirme por outro canal' },
          text: {
            en: 'Open your contacts and call the person’s real saved number (or message the family WhatsApp group). In 99.9% of cases, they are completely safe at home or work.',
            pt: 'Abra os seus contactos e ligue para o número verdadeiro guardado (ou mande mensagem no grupo de WhatsApp da família). Em 99,9% dos casos, a pessoa está perfeitamente segura.'
          }
        },
        {
          title: { en: 'Create a Family Safe Word today', pt: 'Crie hoje uma Palavra-Passe Familiar' },
          text: {
            en: 'Pick a simple, funny word only your family knows (for example, the name of a childhood pet or a favorite street). Agree that NO money is ever sent without that word.',
            pt: 'Escolha uma palavra simples e memorável que só a família conheça (por exemplo, o nome de um animal de infância ou um prato favorito). Combinem que NUNCA se envia dinheiro sem essa palavra.'
          }
        },
        {
          title: { en: 'Reduce public voice exposure', pt: 'Reduza a exposição pública da voz' },
          text: {
            en: 'Set family Instagram, TikTok, and Facebook accounts to Private where possible, and avoid answering unknown numbers with a clear "Yes, speaking" (say "Hello, who is calling?").',
            pt: 'Coloque contas familiares de Instagram, TikTok e Facebook em modo Privado sempre que possível e evite atender números desconhecidos a dizer "Sim, sou eu" (prefira "Estou, quem fala?").'
          }
        }
      ],
      checklist: [
        { en: 'We agreed on a secret Family Safe Word and shared it in person.', pt: 'Combinámos uma Palavra-Passe Familiar secreta e partilhámo-la pessoalmente.' },
        { en: 'I know to hang up and call back on the real saved number during any emergency call.', pt: 'Sei que devo desligar e ligar de volta para o número verdadeiro em qualquer chamada de emergência.' },
        { en: 'I never send money, MB Way, or gift cards under time pressure.', pt: 'Nunca envio dinheiro, MB Way ou cartões-presente sob pressão de tempo.' }
      ]
    },
    {
      id: 'mbway-olx-scam',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'MB Way & OLX / Marketplace Scam (Portugal Guide)',
        pt: 'Burla do MB Way e OLX / Marketplace (Guia Portugal)'
      },
      summary: {
        en: 'Selling a sofa, bike, or phone on OLX or Facebook Marketplace? Learn why a "buyer" asking you to go to an ATM or share a code is actually draining your account.',
        pt: 'Está a vender um sofá, bicicleta ou telemóvel no OLX ou Facebook Marketplace? Saiba porque é que um "comprador" que pede para ir ao Multibanco ou dar um código lhe vai esvaziar a conta.'
      },
      devilTrap: {
        en: 'A super-polite buyer agrees immediately without bargaining, says they are sending money via MB Way, and asks you to go to a Multibanco ATM—or enter a 6-digit code—to "receive" the payment.',
        pt: 'Um comprador super simpático aceita o preço sem regatear, diz que vai pagar por MB Way e pede-lhe para ir ao Multibanco — ou introduzir um código de 6 dígitos — para "receber" o dinheiro.'
      },
      angelTruth: {
        en: 'To RECEIVE money via MB Way, you NEVER go to an ATM, you NEVER type your PIN, and you NEVER accept a payment request. Receiving money is 100% automatic.',
        pt: 'Para RECEBER dinheiro por MB Way, NUNCA vai ao Multibanco, NUNCA digita o seu PIN e NUNCA aceita um pedido de pagamento. Receber dinheiro é 100% automático.'
      },
      miaRule: {
        en: 'If someone gives you instructions at a Multibanco ATM to "receive" money, they are linking YOUR card to THEIR phone. Walk away immediately.',
        pt: 'Se alguém lhe der instruções no Multibanco para "receber" dinheiro, está a associar o SEU cartão ao telemóvel DELE. Afaste-se imediatamente.'
      },
      steps: [
        {
          title: { en: 'Know how real MB Way receiving works', pt: 'Saiba como funciona receber no MB Way' },
          text: {
            en: 'All a real buyer needs is your phone number. They send the transfer, and you simply receive a notification saying "+€XX received". You do not have to tap "Accept" or enter a PIN.',
            pt: 'Um comprador verdadeiro só precisa do seu número de telemóvel. Ele envia a transferência e você apenas recebe uma notificação "+XX € recebidos". Não precisa de carregar em "Aceitar" nem colocar PIN.'
          }
        },
        {
          title: { en: 'Spot the "Pedir Dinheiro" (Request Money) trick', pt: 'Detete o truque do "Pedir Dinheiro"' },
          text: {
            en: 'Scammers send a "Money Request" instead of a transfer. If you blindly approve it with your MB Way PIN, YOU are paying THEM. Always read the screen slowly: "Pedido de pagamento" means money leaves YOUR account.',
            pt: 'Os burlões enviam um "Pedido de Dinheiro" em vez de uma transferência. Se aprovar à pressa com o seu PIN MB Way, é VOCÊ quem lhes paga. Leia sempre o ecrã com calma: "Pedido de pagamento" tira dinheiro da SUA conta.'
          }
        },
        {
          title: { en: 'Never add someone else’s phone number at an ATM', pt: 'Nunca associe o número de outra pessoa no Multibanco' },
          text: {
            en: 'If a buyer claims they have a "company account" and tells you to press MB Way > Adhesion at a Multibanco and type THEIR phone number, stop! That gives them full remote control over your bank card.',
            pt: 'Se um comprador disser que tem "conta empresarial" e pedir para ir ao Multibanco > MB Way > Adesão e escrever o número DELE, pare! Isso dá-lhe controlo total sobre o seu cartão bancário.'
          }
        },
        {
          title: { en: 'Beware fake "CTT / DPD Courier" links on OLX', pt: 'Cuidado com links falsos de "Estafeta CTT / DPD" no OLX' },
          text: {
            en: 'Another common variation: the buyer sends a link claiming "I already paid via OLX/CTT, enter your card details to collect the funds." Real couriers never ask for your card CVV or bank login to pay you.',
            pt: 'Outra variante comum: o comprador envia um link a dizer "Já paguei pelo OLX/CTT, coloque os dados do cartão para receber". Nenhuma transportadora pede o código CVV do cartão ou acesso ao banco para lhe pagar.'
          }
        }
      ],
      checklist: [
        { en: 'I know I NEVER need an ATM or my PIN to receive an MB Way transfer.', pt: 'Sei que NUNCA preciso de ir ao Multibanco nem usar o PIN para receber um MB Way.' },
        { en: 'I read every MB Way notification carefully to ensure it is NOT a "Pedido de Dinheiro".', pt: 'Leio sempre as notificações do MB Way com atenção para confirmar que NÃO é um "Pedido de Dinheiro".' },
        { en: 'I keep OLX/Marketplace chats inside the app and prefer cash in person or verified IBAN transfers.', pt: 'Mantenho a conversa dentro do OLX/Marketplace e prefiro dinheiro em mão ou transferência IBAN confirmada.' }
      ]
    },
    {
      id: 'ola-mae-whatsapp-scam',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 4,
      title: {
        en: '"Olá Mãe / Hi Mom" WhatsApp Scam: Why It Works & How to Block It',
        pt: 'Burla do "Olá Mãe / Olá Pai" no WhatsApp: Como Identificar e Bloquear'
      },
      summary: {
        en: 'An unknown number messages "Hi Mom, my phone broke, this is my new number" and soon asks for an urgent bill payment. Here is the exact playbook to spot it.',
        pt: 'Um número desconhecido escreve "Olá mãe, o meu telemóvel avariou, este é o meu número novo" e pouco depois pede para pagar uma conta urgente. Veja como detetar.'
      },
      devilTrap: {
        en: 'They keep it warm and casual ("How are you?"), avoid voice calls because "my microphone is broken," and then ask you to pay an urgent invoice or Multibanco reference right now.',
        pt: 'Começam de forma carinhosa ("Tudo bem?"), evitam chamadas porque "o microfone avariou" e depois pedem para pagar uma fatura urgente ou uma referência Multibanco na hora.'
      },
      angelTruth: {
        en: 'Scammers send this exact same message to thousands of random numbers every morning. They do not even know your name—they wait for YOU to reveal it.',
        pt: 'Os burlões enviam exatamente a mesma mensagem para milhares de números aleatórios todas as manhãs. Nem sequer sabem o seu nome — esperam que seja VOCÊ a dizê-lo.'
      },
      miaRule: {
        en: 'Never transfer money to a "new number" until you hear their real voice on their OLD number or see them on a live video call.',
        pt: 'Nunca transfira dinheiro para um "número novo" sem primeiro ouvir a voz real no número ANTIGO ou fazer uma videochamada ao vivo.'
      },
      steps: [
        {
          title: { en: 'Do not say your child’s name first', pt: 'Não diga o nome do seu filho primeiro' },
          text: {
            en: 'If the message says "Olá mãe, este é o meu novo número", do not reply "Oh João, what happened?". That gives the scammer the name to impersonate.',
            pt: 'Se a mensagem disser "Olá mãe, este é o meu novo número", não responda "Ai João, o que aconteceu?". Isso dá ao burlão o nome exato para fingir ser ele.'
          }
        },
        {
          title: { en: 'Call the OLD saved number immediately', pt: 'Ligue imediatamente para o número ANTIGO' },
          text: {
            en: 'Even if they claim their old phone fell in water, call the old number anyway. Almost always, your son or daughter picks up right away with their working phone.',
            pt: 'Mesmo que digam que o telemóvel antigo caiu à água, ligue para o número antigo na mesma. Quase sempre o seu filho ou filha atende logo com o telemóvel a funcionar.'
          }
        },
        {
          title: { en: 'Ask a quick personal trick question', pt: 'Faça uma pergunta pessoal simples' },
          text: {
            en: 'If you cannot reach them yet, ask something only they know: "What is the name of Aunt Maria’s dog?" Scammers will dodge the question or get angry.',
            pt: 'Se ainda não conseguir falar com eles, pergunte algo que só eles sabem: "Como se chama o cão da tia Maria?" O burlão vai desviar a conversa ou ficar irritado.'
          }
        },
        {
          title: { en: 'Block & Report inside WhatsApp', pt: 'Bloqueie e Denuncie no WhatsApp' },
          text: {
            en: 'Tap the unknown number at the top of the chat, scroll to the bottom, and tap "Report & Block". This helps WhatsApp shut down the scammer’s account faster.',
            pt: 'Toque no número desconhecido no topo da conversa, deslize até ao fundo e toque em "Denunciar e Bloquear". Isto ajuda o WhatsApp a desativar a conta do burlão.'
          }
        }
      ],
      checklist: [
        { en: 'I never save a "new number" or pay a bill based on WhatsApp text alone.', pt: 'Nunca guardo um "número novo" nem pago contas apenas por mensagens de WhatsApp.' },
        { en: 'I always verify by calling the old number or doing a quick video call.', pt: 'Confirmo sempre ligando para o número antigo ou fazendo uma videochamada rápida.' },
        { en: 'I block and report suspicious numbers instead of arguing with them.', pt: 'Bloqueio e denuncio números suspeitos em vez de discutir com eles.' }
      ]
    },
    {
      id: 'fake-ctt-viaverde-sms',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 4,
      title: {
        en: 'Fake CTT, Via Verde & Delivery SMS: Spot the €1.99 Trap',
        pt: 'SMS Falsos dos CTT, Via Verde e Entregas: Detete a Armadilha de 1,99 €'
      },
      summary: {
        en: 'A text claims your package is stuck in customs or you owe €1.99 in Via Verde tolls. Clicking that link can hand over your entire credit card.',
        pt: 'Um SMS diz que a sua encomenda está retida na alfândega ou que deve 1,99 € à Via Verde. Carregar nesse link pode entregar o seu cartão bancário inteiro.'
      },
      devilTrap: {
        en: 'Because the fee is tiny (€1.99 or €2.50), people think "I’ll just pay it quickly." The fake page steals your card number AND asks for the 3D-Secure SMS code to authorize a €1,500 charge.',
        pt: 'Como o valor é pequeno (1,99 € ou 2,50 €), muita gente pensa "vou despachar isto". A página falsa rouba o cartão E pede o código SMS do banco para autorizar uma compra de 1.500 €.'
      },
      angelTruth: {
        en: 'Real CTT, DHL, DPD, and Via Verde never send random links with weird domains like ".top", ".xyz", or "ctt-entrega-pt.info" demanding immediate card payment.',
        pt: 'Os CTT, DHL, DPD e Via Verde verdadeiros nunca enviam links estranhos como ".top", ".xyz" ou "ctt-entrega-pt.info" a exigir pagamento imediato por cartão.'
      },
      miaRule: {
        en: 'Never tap a payment link inside an SMS. Close the message and open the official app or type the official website yourself.',
        pt: 'Nunca carregue num link de pagamento dentro de um SMS. Feche a mensagem e abra a aplicação oficial ou escreva o site oficial manualmente.'
      },
      steps: [
        {
          title: { en: 'Inspect the web address (domain) closely', pt: 'Olhe com atenção para o endereço (domínio)' },
          text: {
            en: 'Look at the part right before the first single slash "/". Official sites are `ctt.pt` or `viaverde.pt`—NOT `ctt-alfandega-taxa.com` or `viaverde-pagamentos.xyz`.',
            pt: 'Olhe para o texto logo antes da primeira barra "/". Os sites oficiais são `ctt.pt` ou `viaverde.pt` — NÃO `ctt-alfandega-taxa.com` nem `viaverde-pagamentos.xyz`.'
          }
        },
        {
          title: { en: 'Check if you even ordered anything', pt: 'Confirme se encomendou mesmo alguma coisa' },
          text: {
            en: 'Scammers blast these SMS randomly, hoping you happened to order online this week. If you want to check a real parcel, open the store where you bought it or the official CTT app.',
            pt: 'Os burlões enviam estes SMS ao acaso, esperando que tenha feito uma compra esta semana. Para verificar uma encomenda real, abra a loja onde comprou ou a app oficial dos CTT.'
          }
        },
        {
          title: { en: 'Test suspicious SMS in our free Scam Shield', pt: 'Teste SMS suspeitos no nosso Escudo Anti-Burlas grátis' },
          text: {
            en: 'Copy the text (without clicking the link!) and paste it into Mia’s Scam Shield page. It checks for fake domains and scam wording 100% locally in your browser.',
            pt: 'Copie o texto (sem carregar no link!) e cole-o na página Escudo Anti-Burlas da Mia. Ele analisa domínios falsos e frases de burla 100% localmente no seu navegador.'
          }
        },
        {
          title: { en: 'What to do if you already typed your card', pt: 'O que fazer se já colocou os dados do cartão' },
          text: {
            en: 'Do not feel embarrassed—act fast! Open your banking app immediately, freeze or cancel that card, and call the number on the back of your physical card.',
            pt: 'Não tenha vergonha — aja depressa! Abra logo a app do banco, bloqueie ou cancele esse cartão e ligue para o número que está no verso do seu cartão físico.'
          }
        }
      ],
      checklist: [
        { en: 'I never tap links in unexpected delivery, toll, or tax SMS messages.', pt: 'Nunca carrego em links de SMS inesperados de entregas, portagens ou Finanças.' },
        { en: 'I always check packages or tolls directly inside the official app or website.', pt: 'Verifico sempre encomendas ou portagens diretamente na app ou site oficial.' },
        { en: 'I read bank 3D-Secure SMS codes carefully to see the REAL amount being charged.', pt: 'Leio sempre o SMS de confirmação do banco para ver o valor REAL que vai ser cobrado.' }
      ]
    },
    {
      id: 'fake-bank-fraud-call',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Fake Bank Fraud Call: Never Share One-Time SMS Codes',
        pt: 'Chamada Falsa do Banco ("Fraude na Conta"): Nunca Dê Códigos SMS'
      },
      summary: {
        en: 'Someone calls with your bank’s exact name on caller ID claiming a €900 hacker transfer is happening right now. Learn why hanging up saves your savings.',
        pt: 'Alguém liga a aparecer o nome exato do seu banco no ecrã, dizendo que está a decorrer uma transferência fraudulenta de 900 €. Saiba porque desligar salva as suas poupanças.'
      },
      devilTrap: {
        en: 'They sound calm and professional, know your full name, and say: "To cancel this hacker transfer, read me the 6-digit SMS code we just sent you" or "move your money to a safe account."',
        pt: 'Falam de forma calma e profissional, sabem o seu nome completo e dizem: "Para cancelar esta fraude, leia-me o código de 6 dígitos que recebeu por SMS" ou "passe o dinheiro para uma conta segura".'
      },
      angelTruth: {
        en: 'Caller ID can be spoofed in seconds. A real bank employee will NEVER ask for your SMS authorization code, your PIN, or for you to transfer money to a "safe account."',
        pt: 'O número que aparece no ecrã pode ser falsificado em segundos. Um funcionário real do banco NUNCA pede códigos SMS de autorização, o seu PIN, nem que transfira dinheiro para uma "conta segura".'
      },
      miaRule: {
        en: 'A 6-digit bank SMS code is your digital signature. Reading it out loud on the phone is the exact same as handing over your wallet.',
        pt: 'Um código SMS de 6 dígitos do banco é a sua assinatura digital. Lê-lo em voz alta ao telefone é exatamente o mesmo que entregar a sua carteira.'
      },
      steps: [
        {
          title: { en: 'Do not trust Caller ID alone', pt: 'Não confie apenas no nome que aparece no ecrã' },
          text: {
            en: 'Scammers use software that makes their call show up as your real bank’s phone number—even inside the same SMS thread. Appearance does not equal identity.',
            pt: 'Os burlões usam software que faz a chamada aparecer com o número real do seu banco — e até no mesmo histórico de SMS. A aparência não garante a identidade.'
          }
        },
        {
          title: { en: 'Hang up politely without apologizing', pt: 'Desligue com firmeza e sem pedir desculpa' },
          text: {
            en: 'Say: "Thank you, I will call the number on the back of my bank card to verify." If the caller gets pushy or says "it will be too late!", that proves 100% it is a scam.',
            pt: 'Diga: "Obrigado, vou ligar para o número no verso do meu cartão bancário para confirmar." Se a pessoa insistir ou disser "vai ser tarde demais!", isso prova a 100% que é burla.'
          }
        },
        {
          title: { en: 'Call your bank using the card in your hand', pt: 'Ligue para o banco usando o cartão na sua mão' },
          text: {
            en: 'Flip your physical debit/credit card over and dial the official support number printed there—or check your banking app directly.',
            pt: 'Vire o seu cartão físico de débito ou crédito e marque o número oficial de apoio impresso no verso — ou verifique diretamente na app do banco.'
          }
        },
        {
          title: { en: 'Protect your login & SMS codes', pt: 'Proteja o seu acesso e os códigos SMS' },
          text: {
            en: 'Real banks cancel suspicious transactions on their own system without needing you to read them a code or install any "security app".',
            pt: 'Os bancos verdadeiros cancelam transações suspeitas no sistema interno deles, sem precisar que você leia códigos nem instale nenhuma "app de segurança".'
          }
        }
      ],
      checklist: [
        { en: 'I never read 6-digit SMS codes, PINs, or card numbers to anyone who calls me.', pt: 'Nunca leio códigos SMS de 6 dígitos, PINs ou números de cartão a quem me liga.' },
        { en: 'I know there is no such thing as a bank "safe account" to transfer money into.', pt: 'Sei que não existe nenhuma "conta segura" do banco para onde transferir dinheiro.' },
        { en: 'I always hang up and call the official number printed on the back of my bank card.', pt: 'Desligo sempre e ligo de volta para o número oficial impresso no verso do meu cartão.' }
      ]
    },
    {
      id: 'fake-virus-remote-access',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 4,
      title: {
        en: 'Fake Virus Pop-up & Remote Access Trap (AnyDesk / TeamViewer)',
        pt: 'Alerta Falso de Vírus e Armadilha de Acesso Remoto (AnyDesk / TeamViewer)'
      },
      summary: {
        en: 'Your computer screen suddenly screams "CRITICAL VIRUS! CALL MICROSOFT NOW!" Relax—it is just a noisy web page, not a real infection. Here is how to close it safely.',
        pt: 'O ecrã do computador começa de repente a apitar "VÍRUS CRÍTICO! LIGUE JÁ PARA A MICROSOFT!" Calma — é apenas uma página web barulhenta, não um vírus real. Saiba como fechar.'
      },
      devilTrap: {
        en: 'A full-screen red alarm locks your browser with a phone number. If you call, a fake "technician" tells you to install AnyDesk or TeamViewer—and then opens your bank account while blacking out your screen.',
        pt: 'Um alarme vermelho em ecrã inteiro bloqueia o navegador com um número de telefone. Se ligar, um falso "técnico" pede para instalar AnyDesk ou TeamViewer — e entra no seu banco enquanto apaga o ecrã.'
      },
      angelTruth: {
        en: 'Microsoft, Apple, and Google NEVER show a phone number in a browser pop-up and NEVER call you to fix a virus. It is simply a malicious advertisement.',
        pt: 'A Microsoft, a Apple e a Google NUNCA mostram um número de telefone num aviso do navegador e NUNCA ligam para reparar vírus. É apenas um anúncio malicioso.'
      },
      miaRule: {
        en: 'NEVER call a phone number on a virus pop-up and NEVER install AnyDesk, TeamViewer, or QuickSupport for a stranger.',
        pt: 'NUNCA ligue para um número de um aviso de vírus e NUNCA instale AnyDesk, TeamViewer ou QuickSupport a pedido de um estranho.'
      },
      steps: [
        {
          title: { en: 'Mute the sound and stay calm', pt: 'Tire o som e mantenha a calma' },
          text: {
            en: 'The loud beeping siren is designed to make you panic. Turn down your speaker volume first. Your files are NOT being deleted.',
            pt: 'O som estridente serve apenas para o assustar. Baixe primeiro o volume das colunas. Os seus ficheiros NÃO estão a ser apagados.'
          }
        },
        {
          title: { en: 'Exit full-screen and force-close the browser', pt: 'Saia do ecrã inteiro e feche o navegador' },
          text: {
            en: 'Hold the `Esc` key for 2 seconds. On Windows, press `Ctrl + Shift + Esc`, click your browser (Chrome/Edge), and click "End Task". On Mac, press `Cmd + Option + Esc` and Force Quit.',
            pt: 'Mantenha a tecla `Esc` premida 2 segundos. No Windows, prima `Ctrl + Shift + Esc`, selecione o navegador (Chrome/Edge) e clique em "Terminar tarefa". No Mac, prima `Cmd + Option + Esc` e Forçar Saída.'
          }
        },
        {
          title: { en: 'Reopen without restoring tabs', pt: 'Reabra sem restaurar os separadores' },
          text: {
            en: 'When you reopen your browser, if it asks "Restore previous pages?", click NO (X). Otherwise the noisy ad page will pop back up.',
            pt: 'Quando voltar a abrir o navegador, se perguntar "Restaurar páginas anteriores?", clique em NÃO (X). Caso contrário o anúncio barulhento volta a abrir.'
          }
        },
        {
          title: { en: 'Run a quick built-in scan for peace of mind', pt: 'Faça uma verificação rápida incorporada para descansar' },
          text: {
            en: 'On Windows, open "Windows Security" > "Virus & threat protection" > "Quick scan". It is 100% free and built right into your PC.',
            pt: 'No Windows, abra "Segurança do Windows" > "Proteção contra vírus e ameaças" > "Verificação rápida". É 100% grátis e já vem no computador.'
          }
        }
      ],
      checklist: [
        { en: 'I know real tech companies never display virus phone numbers in a web browser.', pt: 'Sei que empresas tecnológicas reais nunca mostram números de telefone em avisos de vírus.' },
        { en: 'I know how to force-close a stuck browser tab without clicking inside the pop-up.', pt: 'Sei fechar à força um navegador bloqueado sem clicar dentro do aviso falso.' },
        { en: 'I will never install AnyDesk or TeamViewer for someone I do not personally know.', pt: 'Nunca vou instalar AnyDesk ou TeamViewer para alguém que não conheço pessoalmente.' }
      ]
    },
    {
      id: 'emergency-clicked-scam-link',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Emergency 5-Minute Checklist: "I Clicked a Scam Link — What Now?"',
        pt: 'Checklist de Emergência de 5 Minutos: "Carreguei num Link Falso — E Agora?"'
      },
      summary: {
        en: 'Heart racing because you tapped a sketchy SMS link or typed your details on a fake page? Stay calm—follow these exact 5 steps in order to stop any damage.',
        pt: 'Coração acelerado porque carregou num link suspeito de SMS ou colocou dados numa página falsa? Mantenha a calma — siga estes 5 passos por ordem para travar qualquer dano.'
      },
      devilTrap: {
        en: 'Freezing in panic or feeling too embarrassed to tell anyone for hours—giving scammers time to drain your card or change your email password.',
        pt: 'Ficar paralisado em pânico ou com vergonha de contar a alguém durante horas — dando tempo aos burlões para usar o cartão ou mudar a palavra-passe do email.'
      },
      angelTruth: {
        en: 'Merely tapping a link without typing anything or installing an app rarely compromises a modern updated phone. Even if you DID type details, acting within 5 minutes blocks 95% of theft.',
        pt: 'Apenas tocar num link sem escrever nada nem instalar apps raramente compromete um telemóvel atualizado. Mesmo que TENHA escrito dados, agir em 5 minutos trava 95% dos roubos.'
      },
      miaRule: {
        en: 'Zero shame, fast action: Close the tab → Freeze the card → Change the password → Turn on 2FA → Report.',
        pt: 'Zero vergonha, ação rápida: Fechar separador → Bloquear cartão → Mudar palavra-passe → Ativar 2FA → Denunciar.'
      },
      steps: [
        {
          title: { en: 'Minute 1: Close the tab and do NOT install anything', pt: 'Minuto 1: Feche o separador e NÃO instale nada' },
          text: {
            en: 'Immediately close the browser tab. If a file started downloading (like `.apk` on Android or `.exe` on Windows), delete it from your Downloads folder without opening it.',
            pt: 'Feche imediatamente o separador do navegador. Se começou a transferir um ficheiro (como `.apk` no Android ou `.exe` no Windows), apague-o da pasta Transferências sem o abrir.'
          }
        },
        {
          title: { en: 'Minute 2: If you entered card details, freeze the card NOW', pt: 'Minuto 2: Se colocou dados do cartão, bloqueie-o JÁ' },
          text: {
            en: 'Open your official banking app and tap "Freeze / Cancel Card", then call the emergency line on the back of your physical card. Ask them to cancel any pending authorizations and issue a replacement card.',
            pt: 'Abra a app oficial do seu banco e toque em "Bloquear / Cancelar Cartão", depois ligue para a linha de emergência no verso do cartão físico. Peça para cancelar autorizações pendentes e emitir novo cartão.'
          }
        },
        {
          title: { en: 'Minute 3: If you entered a password, change it everywhere you reused it', pt: 'Minuto 3: Se colocou uma palavra-passe, mude-a onde a repetiu' },
          text: {
            en: 'Go to the real website (type it manually!) and set a brand-new unique password. If you used that same password on your email or Facebook, change those immediately too and click "Sign out of all other devices".',
            pt: 'Vá ao site verdadeiro (escreva o endereço à mão!) e defina uma palavra-passe nova e única. Se usava essa mesma senha no email ou Facebook, mude-as já e clique em "Terminar sessão noutros dispositivos".'
          }
        },
        {
          title: { en: 'Minute 4: Check your email forwarding rules & SMS alerts', pt: 'Minuto 4: Verifique regras de reencaminhamento de email e alertas' },
          text: {
            en: 'If your email login was exposed, check Gmail/Outlook Settings > Forwarding to make sure the scammer did not set up silent email forwarding to steal future bank codes.',
            pt: 'Se o acesso ao email foi exposto, verifique Definições do Gmail/Outlook > Reencaminhamento para garantir que o burlão não ativou cópias silenciosas dos seus emails.'
          }
        },
        {
          title: { en: 'Minute 5: Save evidence and file a quick report', pt: 'Minuto 5: Guarde provas e faça denúncia' },
          text: {
            en: 'Take screenshots of the SMS, phone number, and fake URL before blocking. If money was taken, file a police report (PSP/GNR or Polícia Judiciária `queixaselectronicas.mai.gov.pt` in Portugal) so your bank can process a dispute.',
            pt: 'Tire capturas de ecrã do SMS, número e link falso antes de bloquear. Se houve dinheiro retirado, apresente queixa na PSP/GNR ou em `queixaselectronicas.mai.gov.pt` para o banco poder abrir reclamação.'
          }
        }
      ],
      checklist: [
        { en: 'I closed the suspicious page and deleted any accidental downloads without opening them.', pt: 'Fechei a página suspeita e apaguei qualquer transferência acidental sem a abrir.' },
        { en: 'I froze/canceled any bank card whose numbers I typed into the fake page.', pt: 'Bloqueei/cancelei qualquer cartão cujos dados tenham sido escritos na página falsa.' },
        { en: 'I changed any exposed password and signed out of unknown devices.', pt: 'Mudei qualquer palavra-passe exposta e terminei sessão em dispositivos desconhecidos.' }
      ]
    },
    {
      id: 'fake-job-task-whatsapp-scam',
      cat: 'scam_shield',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Fake Job & Crypto "Task" Scams on WhatsApp and Telegram',
        pt: 'Burlas de Emprego Falso e "Tarefas" Pagas no WhatsApp e Telegram'
      },
      summary: {
        en: 'Got a random WhatsApp message offering €50–€300/day just to "like YouTube videos" or "rate hotels"? Learn how the sneaky "pay to unlock your salary" trap drains thousands.',
        pt: 'Recebeu um WhatsApp inesperado a oferecer 50 € a 300 €/dia só para "meter gosto em vídeos" ou "avaliar hotéis"? Saiba como a armadilha de pagar para desbloquear ganhos rouba milhares.'
      },
      devilTrap: {
        en: 'They actually send you €10–€20 on day one to earn your trust! Then they move you to a Telegram group full of fake bots cheering their profits and demand €100, €500, then €2,000 in "VIP deposits" to unlock your frozen balance.',
        pt: 'No primeiro dia até lhe enviam 10 € ou 20 € para ganhar a sua confiança! Depois levam-no para um grupo Telegram cheio de contas falsas e exigem depósitos "VIP" de 100 €, 500 € e 2.000 € para desbloquear o saldo.'
      },
      angelTruth: {
        en: 'No real employer in the world ever pays €200/day to tap "Like" on videos, and NO legitimate job ever asks you to transfer your own money or crypto to "unlock" earnings.',
        pt: 'Nenhuma empresa real paga 200 €/dia para carregar em "Gosto" em vídeos, e NENHUM emprego legítimo pede que transfira dinheiro seu ou criptomoedas para "desbloquear" salários.'
      },
      miaRule: {
        en: 'Real jobs pay YOU. The moment a "recruiter" asks you to deposit even €1 to unlock a bigger payout, it is 100% a scam—block immediately.',
        pt: 'Empregos verdadeiros pagam-lhe a SI. No segundo em que um "recrutador" pede 1 € que seja para desbloquear ganhos, é 100% burla — bloqueie já.'
      },
      steps: [
        {
          title: { en: 'Spot the classic opening script', pt: 'Reconheça a mensagem clássica de abertura' },
          text: {
            en: 'Watch for: "Hello! I am an HR recruiter from YouTube/Booking/Temu. Earn €80–€350/day part-time from your phone, only 30 minutes a day." Real companies never cold-message strangers on WhatsApp from foreign numbers.',
            pt: 'Atenção a frases como: "Olá! Sou recrutadora do YouTube/Booking/Temu. Ganhe 80 € a 350 €/dia a partir do telemóvel, só 30 minutos por dia." Empresas reais não recrutam desconhecidos assim no WhatsApp.'
          }
        },
        {
          title: { en: 'Understand the "€15 Bait" psychology', pt: 'Perceba a psicologia do "Isco de 15 €"' },
          text: {
            en: 'Scammers happily lose €15 on day one because it lowers your guard. The dashboard showing "Your balance: €1,480" is completely fake numbers typed by the scammer.',
            pt: 'Os burlões perdem de bom grado 15 € no início para baixar a sua guarda. O painel que mostra "O seu saldo: 1.480 €" são apenas números falsos inventados por eles.'
          }
        },
        {
          title: { en: 'Watch out for "Recovery Scammers" afterward', pt: 'Cuidado com falsos "Recuperadores de Dinheiro" depois' },
          text: {
            en: 'If you lost money, never pay strangers on Instagram, Telegram, or email claiming to be "ethical hackers who can recover your crypto". They are the exact same scam ring trying to rob you twice.',
            pt: 'Se perdeu dinheiro, nunca pague a estranhos no Instagram, Telegram ou email que dizem ser "hackers éticos para recuperar o dinheiro". São burlões a tentar roubá-lo uma segunda vez.'
          }
        },
        {
          title: { en: 'Block, report, and warn your group chats', pt: 'Bloqueie, denuncie e avise os seus grupos' },
          text: {
            en: 'Do not reply "Who are you?"—just tap Report & Block in WhatsApp/Telegram. Also set WhatsApp Settings > Privacy > Groups > "My Contacts" so strangers cannot add you to scam groups.',
            pt: 'Não responda "Quem é?" — toque logo em Denunciar e Bloquear. Vá também a WhatsApp > Definições > Privacidade > Grupos > "Os meus contactos" para estranhos não o meterem em grupos falsos.'
          }
        }
      ],
      checklist: [
        { en: 'I know no real job asks me to deposit money or crypto to unlock a salary.', pt: 'Sei que nenhum emprego verdadeiro pede depósitos de dinheiro ou cripto para libertar salários.' },
        { en: 'I set WhatsApp Groups privacy to "My Contacts" so scammers cannot add me.', pt: 'Configurei a privacidade de Grupos do WhatsApp para "Os meus contactos".' },
        { en: 'I block and report unsolicited "easy daily income" messages without replying.', pt: 'Bloqueio e denuncio mensagens não solicitadas de "dinheiro fácil diário" sem responder.' }
      ]
    },
    {
      id: 'fake-vinted-marketplace-buyer',
      cat: 'scam_shield',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Fake Vinted, Wallapop & Facebook Marketplace Buyer Scams',
        pt: 'Burlas na Vinted, Wallapop e Marketplace: Falsos Compradores e Envios'
      },
      summary: {
        en: 'Posted an item for sale and within 2 minutes a buyer asks for your email or WhatsApp to "complete the courier payment"? Here is how to sell secondhand safely.',
        pt: 'Publicou um artigo à venda e em 2 minutos um comprador pede o seu email ou WhatsApp para "concluir o pagamento da transportadora"? Saiba como vender usados em segurança.'
      },
      devilTrap: {
        en: 'The buyer sends a realistic-looking screenshot or QR code claiming "I already paid on Vinted/DPD! Tap this link and enter your bank card & balance to receive your €45."',
        pt: 'O comprador envia uma captura de ecrã ou código QR realista a dizer "Já paguei na Vinted/DPD! Carregue neste link e coloque os dados do cartão e saldo para receber os 45 €."'
      },
      angelTruth: {
        en: 'On Vinted and Wallapop, real buyers pay INSIDE the official app and NEVER need your email, phone number, or bank card CVV. All shipping labels appear automatically inside the app.',
        pt: 'Na Vinted e Wallapop, compradores reais pagam DENTRO da aplicação oficial e NUNCA precisam do seu email, telemóvel ou CVV do cartão. As etiquetas de envio aparecem automaticamente na app.'
      },
      miaRule: {
        en: 'Keep 100% of chat and payments inside the official app—never click external "receive funds" links or scan buyer QR codes.',
        pt: 'Mantenha 100% da conversa e pagamentos dentro da app oficial — nunca abra links externos para "receber dinheiro" nem leia códigos QR de compradores.'
      },
      steps: [
        {
          title: { en: 'Refuse requests to move to WhatsApp or email', pt: 'Recuse pedidos para passar para WhatsApp ou email' },
          text: {
            en: 'Scammers immediately ask "Send me your email, Vinted is asking for it to verify my payment." That is a lie—they only want to send you a fake phishing email outside Vinted’s safety filters.',
            pt: 'Os burlões pedem logo "Dá-me o teu email, a Vinted está a pedir para confirmar o pagamento." É mentira — só querem enviar-lhe um email falso fora dos filtros de segurança da Vinted.'
          }
        },
        {
          title: { en: 'Never enter your card number or account balance to "get paid"', pt: 'Nunca escreva dados de cartão nem o saldo da conta para "receber"' },
          text: {
            en: 'Phishing pages disguised as CTT, DPD, InPost, or Vinted ask for your 16-digit card number, expiry, CVV, and even your current bank balance. No courier ever needs those details to pay a seller.',
            pt: 'Páginas falsas disfarçadas de CTT, DPD, InPost ou Vinted pedem os 16 dígitos do cartão, validade, CVV e até o saldo atual da conta. Nenhuma transportadora precisa disso para lhe pagar.'
          }
        },
        {
          title: { en: 'Verify real sales only inside your official app balance', pt: 'Confirme vendas reais apenas dentro da app oficial' },
          text: {
            en: 'If a buyer truly paid on Vinted, a green "Download shipping label" button appears right inside your Vinted chat automatically—never via an external link or SMS.',
            pt: 'Se um comprador pagou mesmo na Vinted, aparece automaticamente o botão oficial "Obter etiqueta de envio" na conversa da app — nunca por link externo ou SMS.'
          }
        },
        {
          title: { en: 'Film expensive items while packing & meet in public for local sales', pt: 'Filme artigos caros ao embalar e combine entregas em locais públicos' },
          text: {
            en: 'For items over €50, record a 15-second video showing the working item going into the parcel. For Facebook Marketplace/OLX local handoffs, meet in a busy daytime spot and accept cash or verified instant IBAN.',
            pt: 'Em artigos acima de 50 €, grave um vídeo de 15 segundos a mostrar o artigo a funcionar a entrar na caixa. Em entregas presenciais (OLX/Marketplace), combine num local movimentado de dia e prefira dinheiro em mão.'
          }
        }
      ],
      checklist: [
        { en: 'I never give my email or phone number to Vinted/Wallapop buyers who claim the app needs it.', pt: 'Nunca dou o meu email ou telemóvel a compradores na Vinted/Wallapop que dizem que a app precisa.' },
        { en: 'I never type my bank card CVV or scan a QR code to "receive" a payment.', pt: 'Nunca coloco o CVV do cartão nem leio um código QR para "receber" um pagamento.' },
        { en: 'I verify all shipping labels and payouts directly inside the official app.', pt: 'Confirmo todas as etiquetas de envio e saldos diretamente dentro da aplicação oficial.' }
      ]
    },
    {
      id: 'family-password-manager-2fa-setup',
      cat: 'scam_shield',
      badge: '50+ Friendly',
      readMin: 6,
      title: {
        en: 'Setting Up a Free Password Manager (Bitwarden) + 2FA App for the Family',
        pt: 'Configurar um Gestor de Palavras-Passe Grátis (Bitwarden) + App 2FA para a Família'
      },
      summary: {
        en: 'Tired of clicking "Forgot Password" every week or worrying about family accounts getting hacked? Set up Bitwarden (100% free, open-source) and an Authenticator app in 10 minutes.',
        pt: 'Cansado de clicar em "Esqueci-me da palavra-passe" todas as semanas ou preocupado com contas da família? Configure o Bitwarden (100% grátis) e uma app 2FA em 10 minutos.'
      },
      devilTrap: {
        en: 'Saving passwords in an unprotected Word file called `passwords.txt` on the desktop—or relying on SMS codes alone when SIM-swap scams are rising.',
        pt: 'Guardar palavras-passe num ficheiro Word desprotegido chamado `senhas.txt` no ambiente de trabalho — ou usar sempre a mesma senha por medo de esquecer.'
      },
      angelTruth: {
        en: 'Bitwarden encrypts all your logins with ONE strong Master Passphrase, syncs free across phone and PC, and automatically refuses to autofill passwords on fake phishing websites!',
        pt: 'O Bitwarden encripta todos os acessos com UMA só Frase-Mestra forte, sincroniza grátis entre telemóvel e PC e recusa-se automaticamente a preencher senhas em sites falsos de phishing!'
      },
      miaRule: {
        en: 'A password manager is also a built-in scam detector: if Bitwarden does not offer to autofill your bank login, STOP—you are probably on a fake lookalike domain.',
        pt: 'Um gestor de palavras-passe é também um detetor de burlas: se o Bitwarden não oferecer preenchimento automático no site do banco, PARE — pode estar num domínio falso.'
      },
      steps: [
        {
          title: { en: 'Create your free Bitwarden vault', pt: 'Crie o seu cofre gratuito no Bitwarden' },
          text: {
            en: 'Go to `bitwarden.com` (official site) and create a free personal account using a strong 4-word Master Passphrase like `Praia-Cafe-Nuvem-84!`. Write this ONE master phrase on paper and store it safely at home.',
            pt: 'Aceda a `bitwarden.com` (site oficial) e crie uma conta pessoal gratuita com uma Frase-Mestra de 4 palavras como `Praia-Cafe-Nuvem-84!`. Aponte esta ÚNICA frase em papel e guarde-a em segurança em casa.'
          }
        },
        {
          title: { en: 'Install the browser extension and phone app', pt: 'Instale a extensão no navegador e a app no telemóvel' },
          text: {
            en: 'Add the official Bitwarden extension to Chrome, Edge, Firefox, or Safari, and install Bitwarden from the App Store / Play Store. Turn on Face ID / Fingerprint unlock on your phone for 1-second sign-ins.',
            pt: 'Adicione a extensão oficial Bitwarden ao Chrome, Edge, Firefox ou Safari, e instale a app oficial no telemóvel. Ative desbloqueio por Face ID ou impressão digital para entrar num segundo.'
          }
        },
        {
          title: { en: 'Upgrade your top 5 accounts first', pt: 'Atualize primeiro as suas 5 contas mais importantes' },
          text: {
            en: 'Do not try to change 100 passwords today. Start with just 5: (1) Main Email, (2) Bank, (3) Apple/Google Account, (4) Portal das Finanças / Gov, (5) WhatsApp/Social. Use Bitwarden’s Generator to give each a unique 16-character password.',
            pt: 'Não tente mudar 100 senhas hoje. Comece apenas pelas 5 críticas: (1) Email principal, (2) Banco, (3) Conta Apple/Google, (4) Portal das Finanças / Gov, (5) Redes Sociais. Use o Gerador do Bitwarden para criar senhas únicas de 16 caracteres.'
          }
        },
        {
          title: { en: 'Install a free 2FA Authenticator app (Ente Auth or 2FAS)', pt: 'Instale uma app gratuita de códigos 2FA (Ente Auth ou 2FAS)' },
          text: {
            en: 'App-based 6-digit codes are safer than SMS because they work offline and cannot be intercepted. Install free `Ente Auth` or `2FAS` (both support encrypted cloud backup so you never lose codes if you change phones).',
            pt: 'Códigos de 6 dígitos numa app são mais seguros do que SMS porque funcionam offline. Instale `Ente Auth` ou `2FAS` (ambas grátis e com cópia de segurança encriptada caso troque de telemóvel).'
          }
        }
      ],
      checklist: [
        { en: 'I created a free Bitwarden vault with a unique 4-word Master Passphrase saved on paper at home.', pt: 'Criei um cofre gratuito Bitwarden com uma Frase-Mestra de 4 palavras guardada em papel seguro em casa.' },
        { en: 'My top 5 critical accounts now have unique generated passwords.', pt: 'As minhas 5 contas mais críticas têm agora palavras-passe únicas geradas automaticamente.' },
        { en: 'I turned on 2FA using an Authenticator app (with backup enabled) on my main email.', pt: 'Ativei 2FA com uma app autenticadora (com cópia de segurança ativa) no meu email principal.' }
      ]
    },

    /* =====================================================================
       2. SMARTPHONE & PC EVERYDAY MASTERY (9 TUTORIALS)
    ===================================================================== */
    {
      id: 'strong-passwords-2fa',
      cat: 'everyday_tech',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Strong, Easy-to-Remember Passwords & 2-Step Security (2FA)',
        pt: 'Palavras-Passe Fortes e Fáceis de Lembrar + Verificação em 2 Passos (2FA)'
      },
      summary: {
        en: 'Stop using "123456" or the same password everywhere. Learn the 3-Word Passphrase trick and turn on 2FA in 3 minutes so hackers stay locked out.',
        pt: 'Deixe de usar "123456" ou a mesma palavra-passe em todo o lado. Aprenda o truque das 3 Palavras e ative a verificação em 2 passos em 3 minutos.'
      },
      devilTrap: {
        en: 'Reusing one simple password (like your birth year) across email, Facebook, and shopping sites means one small website leak hands hackers the keys to your whole digital life.',
        pt: 'Reutilizar a mesma palavra-passe simples (como o ano de nascimento) no email, Facebook e lojas faz com que uma pequena fuga de dados dê aos hackers acesso a toda a sua vida digital.'
      },
      angelTruth: {
        en: 'Length beats complexity! A 3-word phrase like `Cafe-Lisboa-42!` is 100x harder for computers to crack than `P@ss1`—and 10x easier for humans to remember.',
        pt: 'O comprimento vence a complexidade! Uma frase de 3 palavras como `Cafe-Lisboa-42!` é 100x mais difícil de decifrar por computadores do que `P@ss1` — e 10x mais fácil de lembrar.'
      },
      miaRule: {
        en: 'Protect your main email first with a unique passphrase + 2FA, because your email can reset every other account you own.',
        pt: 'Proteja primeiro o seu email principal com uma frase única + 2FA, porque o email permite recuperar todas as outras contas.'
      },
      steps: [
        {
          title: { en: 'Build a 3-Word Passphrase', pt: 'Crie uma Frase-Passe de 3 Palavras' },
          text: {
            en: 'Pick three unrelated words you can picture, separate them with dashes, and add a number and symbol—for example `Gato-Montanha-87!`. Never use your name or birthday.',
            pt: 'Escolha três palavras sem relação que consiga imaginar, separe-as com hífenes e junte um número e símbolo — por exemplo `Gato-Montanha-87!`. Nunca use o seu nome ou data de nascimento.'
          }
        },
        {
          title: { en: 'Use a free built-in Password Manager', pt: 'Use um Gestor de Palavras-Passe gratuito' },
          text: {
            en: 'You do not need to memorize 40 passwords. Apple Passwords (iPhone/Mac), Google Password Manager (Android/Chrome), or Bitwarden (free & open-source) safely remember them for you.',
            pt: 'Não precisa de decorar 40 palavras-passe. O Apple Passwords (iPhone/Mac), o Gestor da Google (Android/Chrome) ou o Bitwarden (grátis e seguro) guardam tudo por si.'
          }
        },
        {
          title: { en: 'Turn on 2-Step Verification (2FA) on email & banking', pt: 'Ative a Verificação em 2 Passos (2FA) no email e banco' },
          text: {
            en: 'Go to your Google/Apple/Outlook Security settings and enable "2-Step Verification". Even if a thief guesses your password, they cannot log in without your phone.',
            pt: 'Vá às definições de Segurança da sua conta Google/Apple/Outlook e ative a "Verificação em 2 passos". Mesmo que alguém descubra a palavra-passe, não consegue entrar sem o seu telemóvel.'
          }
        },
        {
          title: { en: 'Keep a paper backup in a safe drawer at home', pt: 'Guarde uma cópia em papel numa gaveta segura em casa' },
          text: {
            en: 'For your 3 most critical accounts (email, phone PIN, password manager master key), writing them in a private notebook hidden at home is much safer than getting locked out forever.',
            pt: 'Para as suas 3 contas críticas (email, PIN do telemóvel, chave mestra), apontar num caderno privado bem guardado em casa é muito mais seguro do que ficar bloqueado para sempre.'
          }
        }
      ],
      checklist: [
        { en: 'My main email has a unique, strong password not used anywhere else.', pt: 'O meu email principal tem uma palavra-passe única e forte que não uso em mais lado nenhum.' },
        { en: 'I turned on 2-Step Verification (2FA) on my email and social accounts.', pt: 'Ativei a Verificação em 2 Passos (2FA) no meu email e redes sociais.' },
        { en: 'I use a trusted password manager (or safe home notebook) instead of reusing passwords.', pt: 'Uso um gestor de palavras-passe de confiança (ou caderno seguro em casa) em vez de repetir senhas.' }
      ]
    },
    {
      id: 'clean-phone-speed-pc',
      cat: 'everyday_tech',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Clean Phone Storage & Speed Up a Slow PC (Zero Paid Apps)',
        pt: 'Limpar a Memória do Telemóvel e Acelerar um PC Lento (Sem Apps Pagas)'
      },
      summary: {
        en: 'Seeing "Storage Almost Full" or waiting 3 minutes for your laptop to boot? Free up gigabytes safely using built-in tools—never install shady "PC Booster" apps.',
        pt: 'Aparece "Armazenamento Quase Cheio" ou o portátil demora 3 minutos a arrancar? Liberte gigabytes com ferramentas já incluídas — nunca instale apps duvidosas de "limpeza".'
      },
      devilTrap: {
        en: 'Fake "Super Phone Cleaner" and "PC Speed Booster" apps slow your device down even more, spam you with ads, and charge €9.99/week hidden subscriptions.',
        pt: 'Apps falsas como "Super Cleaner" ou "PC Speed Booster" deixam o dispositivo ainda mais lento, enchem o ecrã de anúncios e cobram subscrições escondidas de 9,99 €/semana.'
      },
      angelTruth: {
        en: 'WhatsApp forwarded videos, forgotten Downloads folders, and 15 apps launching at PC startup cause 90% of slowdowns—and you can fix them free in 10 minutes.',
        pt: 'Vídeos reencaminhados no WhatsApp, a pasta Transferências esquecida e 15 programas a abrir no arranque causam 90% da lentidão — e resolve tudo de graça em 10 minutos.'
      },
      miaRule: {
        en: 'Clean with the tools already built into Android, iPhone, and Windows—never pay for a "magic cleaner" app.',
        pt: 'Limpe sempre com as ferramentas já incluídas no Android, iPhone e Windows — nunca pague por apps de "limpeza mágica".'
      },
      steps: [
        {
          title: { en: 'Clear WhatsApp’s hidden video pile', pt: 'Limpe a montanha escondida de vídeos do WhatsApp' },
          text: {
            en: 'Open WhatsApp > Settings > Storage and Data > Manage Storage. Tap "Larger than 5 MB" and delete old forwarded memes and videos you do not need. This alone often frees 3–10 GB!',
            pt: 'Abra o WhatsApp > Definições > Armazenamento e dados > Gerir armazenamento. Toque em "Mais de 5 MB" e apague vídeos reencaminhados antigos. Só isto liberta muitas vezes 3 a 10 GB!'
          }
        },
        {
          title: { en: 'Empty the "Recently Deleted" photo trash', pt: 'Esvazie o lixo das fotos "Eliminadas recentemente"' },
          text: {
            en: 'Deleting photos moves them to Trash for 30 days—they still use storage! Open your Photos app > Albums > Recently Deleted > Empty Trash (only after checking you do not need them).',
            pt: 'Apagar fotos move-as para o Lixo durante 30 dias — continuam a ocupar espaço! Abra Fotos > Álbuns > Eliminadas recentemente > Esvaziar (depois de confirmar que não precisa delas).'
          }
        },
        {
          title: { en: 'Disable heavy PC startup apps (Windows)', pt: 'Desative programas pesados no arranque do PC (Windows)' },
          text: {
            en: 'Press `Ctrl + Shift + Esc` to open Task Manager, click "Startup apps", and disable apps you do not need the second Windows starts (like Spotify, Teams, Steam, or updaters).',
            pt: 'Prima `Ctrl + Shift + Esc` para abrir o Gestor de Tarefas, clique em "Aplicações de arranque" e desative programas que não precisa logo ao ligar (como Spotify, Teams ou Steam).'
          }
        },
        {
          title: { en: 'Run Windows Storage Sense & restart weekly', pt: 'Ative o Sensor de Armazenamento e reinicie todas as semanas' },
          text: {
            en: 'Go to Windows Settings > System > Storage > Temporary files and clear old downloads/cache. Also restart your phone and PC once a week to clear stuck memory.',
            pt: 'Vá a Definições do Windows > Sistema > Armazenamento > Ficheiros temporários e limpe a cache antiga. Reinicie também o telemóvel e o PC uma vez por semana.'
          }
        }
      ],
      checklist: [
        { en: 'I cleared large unwanted videos inside WhatsApp Manage Storage.', pt: 'Limpei vídeos pesados e desnecessários em Gerir Armazenamento do WhatsApp.' },
        { en: 'I disabled unnecessary startup apps on my computer.', pt: 'Desativei aplicações desnecessárias no arranque do computador.' },
        { en: 'I uninstalled any sketchy "Cleaner" or "RAM Booster" apps.', pt: 'Desinstalei quaisquer apps duvidosas de "Cleaner" ou "Acelerador".' }
      ]
    },
    {
      id: 'safe-online-shopping',
      cat: 'everyday_tech',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Safe Online Shopping & Virtual Cards (MB Net / Revolut)',
        pt: 'Compras Online Seguras e Cartões Virtuais (MB Net / Revolut)'
      },
      summary: {
        en: 'Never type your main bank card on an unfamiliar online shop again. Learn how 1-click virtual cards protect every euro—even if a store gets hacked.',
        pt: 'Nunca mais escreva o número do seu cartão principal numa loja desconhecida. Saiba como os cartões virtuais de 1 clique protegem cada euro — mesmo que a loja seja atacada.'
      },
      devilTrap: {
        en: 'Flashy social media ads offering an €80 jacket for €14.99 lead to clone websites that either send nothing or silently charge your main card every month.',
        pt: 'Anúncios vistosos nas redes sociais com um casaco de 80 € por 14,99 € levam a lojas falsas que não enviam nada ou cobram mensalidades escondidas no seu cartão principal.'
      },
      angelTruth: {
        en: 'A single-use virtual card (MB Net in Portugal, or Revolut/Wise disposable cards) has a strict euro limit and self-destructs after one payment—making theft impossible.',
        pt: 'Um cartão virtual de compra única (MB Net em Portugal, ou descartável da Revolut/Wise) tem um limite exato em euros e autodestrói-se após um pagamento — tornando o roubo impossível.'
      },
      miaRule: {
        en: 'Never use your main physical debit card online—always create a single-use virtual card for the exact purchase amount.',
        pt: 'Nunca use o seu cartão físico principal online — crie sempre um cartão virtual de compra única com o valor exato da compra.'
      },
      steps: [
        {
          title: { en: 'Check the store before typing anything', pt: 'Verifique a loja antes de escrever dados' },
          text: {
            en: 'Search the store name + "reviews" or "Portal da Queixa" / Trustpilot on Google. Check if they list a real physical address, NIF/VAT number, and clear return policy.',
            pt: 'Pesquise no Google o nome da loja + "opiniões" ou "Portal da Queixa" / Trustpilot. Confirme se têm morada física real, NIF e política de devoluções clara.'
          }
        },
        {
          title: { en: 'Create a single-use MB Net or Virtual Card', pt: 'Crie um cartão MB Net ou Virtual de compra única' },
          text: {
            en: 'In the MB Way app (or your bank/Revolut app), tap "Create Virtual Card" > "Single Purchase", set the limit to €2 above the total (e.g., €27 for a €25 order), and use THAT card number at checkout.',
            pt: 'Na app MB Way (ou no seu banco/Revolut), toque em "Criar Cartão MB Net" > "Compra Única", defina o limite 2 € acima do total (ex.: 27 € para uma compra de 25 €) e use ESSE número na loja.'
          }
        },
        {
          title: { en: 'Look out for "too good to be true" discounts', pt: 'Desconfie de descontos "bons demais para ser verdade"' },
          text: {
            en: 'If a brand-new sneaker, Lego set, or Dyson vacuum is 85% off on an unknown site with a fake countdown timer, close the tab. Real clearance sales happen on official retailers.',
            pt: 'Se umas sapatilhas de marca, um Lego ou um aspirador estiverem com 85% de desconto num site desconhecido com temporizador falso, feche a página.'
          }
        },
        {
          title: { en: 'Keep email receipts until the parcel arrives', pt: 'Guarde os recibos por email até a encomenda chegar' },
          text: {
            en: 'Save your order confirmation email in a folder called "Orders". If an item never arrives, you have proof to open a chargeback dispute with your bank.',
            pt: 'Guarde o email de confirmação numa pasta chamada "Encomendas". Se o artigo nunca chegar, tem provas para pedir estorno (chargeback) junto do banco.'
          }
        }
      ],
      checklist: [
        { en: 'I use single-use virtual cards (MB Net / Revolut) for online stores.', pt: 'Uso cartões virtuais de compra única (MB Net / Revolut) em lojas online.' },
        { en: 'I check independent reviews before buying from any store I saw in a social media ad.', pt: 'Confirmo opiniões independentes antes de comprar numa loja vinda de um anúncio.' },
        { en: 'I never save my main bank card on unfamiliar websites.', pt: 'Nunca guardo o meu cartão bancário principal em sites desconhecidos.' }
      ]
    },
    {
      id: 'fake-apps-public-wifi',
      cat: 'everyday_tech',
      badge: 'Beginner',
      readMin: 4,
      title: {
        en: 'Spotting Fake Apps & Public Wi-Fi Traps (Cafés, Hotels & Airports)',
        pt: 'Detetar Apps Falsas e Armadilhas de Wi-Fi Público (Cafés, Hotéis e Aeroportos)'
      },
      summary: {
        en: 'Free airport Wi-Fi and copycat "PDF Scanner" apps are favorite hunting grounds for data thieves. Learn 4 fast habits to stay invisible and safe.',
        pt: 'Wi-Fi grátis de aeroporto e apps imitadoras de "Scanner PDF" são terrenos favoritos para roubo de dados. Aprenda 4 hábitos rápidos para navegar em segurança.'
      },
      devilTrap: {
        en: 'Connecting to an open "FREE_AIRPORT_WIFI" network and logging into your bank—or downloading the first "Ad" app in the Play Store that secretly charges €12/week.',
        pt: 'Ligar-se a uma rede aberta "FREE_AIRPORT_WIFI" e abrir o banco — ou instalar a primeira app marcada como "Anúncio" na Play Store que cobra 12 €/semana.'
      },
      angelTruth: {
        en: 'Your mobile data (4G/5G) is already encrypted and far safer than public Wi-Fi, and checking an app’s developer name + 1-star reviews exposes fakes in 5 seconds.',
        pt: 'Os seus dados móveis (4G/5G) já são encriptados e muito mais seguros do que Wi-Fi público, e ver o nome do criador + críticas de 1 estrela expõe apps falsas em 5 segundos.'
      },
      miaRule: {
        en: 'Never open banking apps on free public Wi-Fi—switch to your phone’s 4G/5G data for 2 minutes instead.',
        pt: 'Nunca abra apps bancárias em Wi-Fi público gratuito — mude para os seus dados móveis 4G/5G durante 2 minutos.'
      },
      steps: [
        {
          title: { en: 'Use 4G/5G for banking and shopping', pt: 'Use 4G/5G para o banco e compras' },
          text: {
            en: 'Public Wi-Fi at cafés and airports is fine for reading news or checking maps, but always toggle Wi-Fi OFF before opening your bank, email settings, or entering card details.',
            pt: 'O Wi-Fi público de cafés e aeroportos serve para ler notícias ou mapas, mas desligue sempre o Wi-Fi antes de abrir o banco, definições de email ou colocar dados de cartão.'
          }
        },
        {
          title: { en: 'Turn off "Auto-Join" for open networks', pt: 'Desative "Ligar automaticamente" a redes abertas' },
          text: {
            en: 'In your phone’s Wi-Fi settings, disable "Auto-connect to open networks" so your phone does not silently connect to a fake hotspot named "Starbucks_Free".',
            pt: 'Nas definições de Wi-Fi do telemóvel, desative "Ligar automaticamente a redes abertas" para o telemóvel não se ligar sem avisar a um ponto falso.'
          }
        },
        {
          title: { en: 'Inspect every app before tapping Install', pt: 'Verifique todas as apps antes de instalar' },
          text: {
            en: 'Only install apps from the official Apple App Store or Google Play Store. Skip results labeled "Sponsored/Ad", verify the official developer name, and read 2–3 recent 1-star reviews.',
            pt: 'Instale apps apenas da App Store oficial ou Google Play Store. Ignore resultados com "Patrocinado/Anúncio", confirme o nome do programador oficial e leia 2 ou 3 críticas recentes de 1 estrela.'
          }
        },
        {
          title: { en: 'Deny unnecessary app permissions', pt: 'Recuse permissões desnecessárias das apps' },
          text: {
            en: 'A flashlight or calculator app has zero reason to ask for your Contacts, Microphone, or Location. Tap "Don’t Allow" whenever a permission makes no sense.',
            pt: 'Uma app de lanterna ou calculadora não tem motivo algum para pedir acesso aos Contactos, Microfone ou Localização. Toque em "Não permitir" sempre que não faça sentido.'
          }
        }
      ],
      checklist: [
        { en: 'I switch to mobile data (4G/5G) whenever I use banking apps outside the house.', pt: 'Mudo para dados móveis (4G/5G) sempre que uso apps do banco fora de casa.' },
        { en: 'I check the developer name and recent reviews before installing any new app.', pt: 'Verifico o nome do criador e as críticas recentes antes de instalar uma app nova.' },
        { en: 'I only grant microphone, camera, and contact permissions to apps that truly need them.', pt: 'Só autorizo microfone, câmara e contactos a apps que realmente precisam deles.' }
      ]
    },
    {
      id: 'backup-family-photos',
      cat: 'everyday_tech',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Backing Up Family Photos Free & Safely (Never Lose Memories)',
        pt: 'Guardar Fotos de Família Grátis e em Segurança (Nunca Perca Memórias)'
      },
      summary: {
        en: 'Phones get dropped, stolen, or die without warning. Set up a simple 2-place backup so your family photos and videos stay safe forever.',
        pt: 'Os telemóveis caem, são roubados ou avariam sem aviso. Configure uma cópia simples em 2 locais para que as fotos e vídeos de família fiquem seguros para sempre.'
      },
      devilTrap: {
        en: 'Keeping 10 years of priceless grandchildren, travel, and family photos ONLY on one phone—until the screen breaks or the phone is lost.',
        pt: 'Guardar 10 anos de fotos preciosas de netos, viagens e família APENAS num único telemóvel — até o ecrã partir ou o aparelho se perder.'
      },
      angelTruth: {
        en: 'Using the simple "2-Place Rule" (Cloud + 1 USB drive or PC folder) takes 15 minutes to set up and guarantees you never lose a single memory.',
        pt: 'Usar a regra simples dos "2 Locais" (Nuvem + 1 pen USB ou pasta no PC) demora 15 minutos a configurar e garante que nunca perde uma única memória.'
      },
      miaRule: {
        en: 'If a photo only exists in one place, it is already at risk. Always keep at least two copies.',
        pt: 'Se uma foto só existe num único lugar, já está em risco. Mantenha sempre pelo menos duas cópias.'
      },
      steps: [
        {
          title: { en: 'Turn on automatic cloud backup on Wi-Fi', pt: 'Ative a cópia automática na nuvem por Wi-Fi' },
          text: {
            en: 'On Android (or iPhone), open Google Photos (15 GB free) > tap your profile picture > Backup > turn ON (choose "Storage Saver" quality to fit thousands more photos). On iPhone, you can also enable iCloud Photos.',
            pt: 'No Android (ou iPhone), abra o Google Fotos (15 GB grátis) > toque na sua foto de perfil > Cópia de segurança > Ativar (escolha qualidade "Poupança de armazenamento" para caberem muito mais fotos).'
          }
        },
        {
          title: { en: 'Make a yearly physical backup to a PC or USB drive', pt: 'Faça uma cópia física anual para o PC ou pen USB' },
          text: {
            en: 'Once every 6 months, plug your phone into your computer with its charging cable, copy the `DCIM` (Camera) folder into a folder named `Photos_2026`, and copy that onto a €10 USB flash drive.',
            pt: 'A cada 6 meses, ligue o telemóvel ao computador com o cabo, copie a pasta `DCIM` (Câmara) para uma pasta chamada `Fotos_2026` e passe também para uma pen USB de 10 €.'
          }
        },
        {
          title: { en: 'Clean duplicates before cloud storage fills up', pt: 'Limpe fotos duplicadas antes de encher a nuvem' },
          text: {
            en: 'We all take 6 shots of the same sunset. Spend 5 minutes on Sunday deleting blurry duplicates and accidental screenshots so your free 15 GB lasts for years.',
            pt: 'Todos tiramos 6 fotos do mesmo pôr do sol. Gaste 5 minutos num domingo a apagar fotos tremidas e capturas de ecrã acidentais para os seus 15 GB grátis durarem anos.'
          }
        },
        {
          title: { en: 'Share albums safely with family', pt: 'Partilhe álbuns em segurança com a família' },
          text: {
            en: 'Create a Shared Album in Google Photos or Apple Photos for holidays. Family members can view and add photos in full quality without clogging WhatsApp storage.',
            pt: 'Crie um Álbum Partilhado no Google Fotos ou Apple Fotos para as férias. A família vê e adiciona fotos com qualidade total sem encher a memória do WhatsApp.'
          }
        }
      ],
      checklist: [
        { en: 'Automatic Wi-Fi photo backup is turned ON on my phone.', pt: 'A cópia automática de fotos por Wi-Fi está ATIVADA no meu telemóvel.' },
        { en: 'I have a second physical copy of my favorite family photos on a PC or USB drive.', pt: 'Tenho uma segunda cópia física das fotos de família num PC ou pen USB.' },
        { en: 'I know my Google/Apple account password so I can restore photos on a new phone.', pt: 'Sei a palavra-passe da minha conta Google/Apple para recuperar fotos num telemóvel novo.' }
      ]
    },
    {
      id: 'fix-slow-home-wifi',
      cat: 'everyday_tech',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Fix Slow Home Wi-Fi & Router Placement (Zero Cost)',
        pt: 'Melhorar Wi-Fi Lento em Casa e Posição do Router (Custo Zero)'
      },
      summary: {
        en: 'Video calls freezing in the bedroom even though you pay for fast fiber? Before buying a pricey booster, try these 4 free router fixes that often double real-world speed.',
        pt: 'Videochamadas a travar no quarto mesmo pagando fibra rápida? Antes de comprar repetidores caros, aplique estes 4 ajustes gratuitos que muitas vezes duplicam a velocidade real.'
      },
      devilTrap: {
        en: 'Hiding the Wi-Fi router on the floor inside a closed TV cabinet, behind a mirror, or next to the microwave—which kills up to 70% of the wireless signal.',
        pt: 'Esconder o router Wi-Fi no chão, dentro de um móvel fechado de TV, atrás de um espelho ou ao lado do micro-ondas — o que corta até 70% do sinal sem fios.'
      },
      angelTruth: {
        en: 'Wi-Fi travels like light from a lamp: height, open air, and central placement matter far more than upgrading your internet plan.',
        pt: 'O Wi-Fi propaga-se como a luz de um candeeiro: altura, espaço aberto e posição central importam muito mais do que pagar um tarifário mais caro.'
      },
      miaRule: {
        en: 'Move your router high, central, and out in the open—and connect stationary devices (TV, desktop PC) with a €3 Ethernet cable.',
        pt: 'Coloque o router num ponto alto, central e desimpedido — e ligue equipamentos fixos (TV, PC de secretária) com um cabo de rede de 3 €.'
      },
      steps: [
        {
          title: { en: 'Move the router out of cabinets and off the floor', pt: 'Tire o router de dentro de móveis e do chão' },
          text: {
            en: 'Place the router on a shelf or table at waist-to-shoulder height, as close to the center of your home as the fiber cable allows. Keep it away from thick concrete walls, aquariums, mirrors, and microwaves.',
            pt: 'Coloque o router numa prateleira ou mesa à altura da cintura ou ombro, o mais ao centro possível da casa. Afaste-o de paredes grossas, aquários, espelhos e micro-ondas.'
          }
        },
        {
          title: { en: 'Understand 5 GHz vs. 2.4 GHz Wi-Fi bands', pt: 'Use a banda certa: 5 GHz vs. 2,4 GHz' },
          text: {
            en: 'If your router shows two names (e.g. `HomeWiFi` and `HomeWiFi_5G`), connect phones and laptops near the router to `5G` for maximum speed, and use `2.4 GHz` in far rooms because it passes through walls better.',
            pt: 'Se o router mostrar dois nomes (ex.: `CasaWiFi` e `CasaWiFi_5G`), ligue telemóveis e portáteis perto do router ao `5G` para máxima velocidade, e use `2,4 GHz` nos quartos mais distantes porque atravessa melhor as paredes.'
          }
        },
        {
          title: { en: 'Do a clean 30-second router reboot & check speed', pt: 'Faça um reinício limpo de 30 segundos e teste a velocidade' },
          text: {
            en: 'Unplug the router power cable, wait 30 full seconds, and plug it back in. This forces the router to pick a less crowded Wi-Fi channel from your neighbors. Test your real speed at `fast.com` (no ads).',
            pt: 'Desligue o cabo de corrente do router, aguarde 30 segundos completos e volte a ligar. Isto obriga o router a escolher um canal Wi-Fi menos congestionado pelos vizinhos. Teste a velocidade real em `fast.com`.'
          }
        },
        {
          title: { en: 'Wire your Smart TV or work PC if possible', pt: 'Ligue a Smart TV ou PC de trabalho por cabo se possível' },
          text: {
            en: 'Plugging a €3 Cat6 Ethernet cable between the router and your TV/PC gives instant zero-lag speed AND frees up Wi-Fi airspace for every phone in the house.',
            pt: 'Ligar um cabo de rede Cat6 (custa ~3 €) entre o router e a TV ou computador dá velocidade máxima sem falhas E liberta o Wi-Fi para todos os telemóveis da casa.'
          }
        }
      ],
      checklist: [
        { en: 'My router is placed in the open above floor level (not inside a cabinet).', pt: 'O meu router está num local aberto e elevado (não dentro de um móvel fechado).' },
        { en: 'I restarted the router for 30 seconds and checked real speed on fast.com.', pt: 'Reiniciei o router durante 30 segundos e testei a velocidade real em fast.com.' },
        { en: 'Nearby devices use 5 GHz (or Ethernet cable) while distant rooms use 2.4 GHz.', pt: 'Dispositivos próximos usam 5 GHz (ou cabo) e divisões distantes usam 2,4 GHz.' }
      ]
    },
    {
      id: 'phone-battery-last-2x-longer',
      cat: 'everyday_tech',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Make Your Phone Battery Last 2x Longer (Real Science, No Myths)',
        pt: 'Fazer a Bateria do Telemóvel Durar o Dobro (Ciência Real, Sem Mitos)'
      },
      summary: {
        en: 'Stop swiping away all your apps—that actually drains MORE battery! Learn the 4 scientifically proven habits that extend daily runtime and keep your battery healthy for years.',
        pt: 'Deixe de fechar todas as apps à mão — isso gasta MAIS bateria! Aprenda os 4 hábitos comprovados que aumentam a autonomia diária e mantêm a bateria saudável durante anos.'
      },
      devilTrap: {
        en: 'Leaving your phone baking in direct sun on a car dashboard, draining it to 0% every night, or installing fake "Battery Saver Pro" apps that run ads in the background.',
        pt: 'Deixar o telemóvel ao sol no tablier do carro, esgotar a bateria até 0% todas as noites ou instalar apps falsas de "Poupança de Bateria" cheias de anúncios.'
      },
      angelTruth: {
        en: 'Lithium batteries hate only two things: extreme heat and staying pinned at 0% or 100% for hours. Meanwhile, screen brightness and 5G searching cause 70% of daily drain.',
        pt: 'As baterias de lítio só detestam duas coisas: calor excessivo e ficar presas em 0% ou 100% durante horas. Já o brilho do ecrã e o 5G fraco causam 70% do gasto diário.'
      },
      miaRule: {
        en: 'Follow the 20–80% rule when convenient, turn on Optimized Charging, and keep your phone cool—heat is battery enemy #1.',
        pt: 'Siga a regra dos 20–80% sempre que possível, ative o Carregamento Otimizado e evite o calor — o calor é o inimigo n.º 1 da bateria.'
      },
      steps: [
        {
          title: { en: 'Turn on Built-in Battery Protection (80% / Optimized Charging)', pt: 'Ative a Proteção de Bateria incorporada (80% / Otimizado)' },
          text: {
            en: 'On iPhone: Settings > Battery > Charging > enable "Optimized Battery Charging" (or 80% Limit on newer models). On Android (Samsung/Pixel/Xiaomi): Settings > Battery > Battery Protection > set to "Adaptive" or "Maximum 80%".',
            pt: 'No iPhone: Definições > Bateria > Carregamento > ative "Carregamento otimizado" (ou limite 80% nos modelos recentes). No Android: Definições > Bateria > Proteção da bateria > ative "Adaptável" ou "Máximo 80%".'
          }
        },
        {
          title: { en: 'Use Dark Mode & Auto-Brightness (huge OLED savings)', pt: 'Use Modo Escuro e Brilho Automático (poupança real)' },
          text: {
            en: 'Modern OLED screens literally turn black pixels OFF. Switching to Dark Mode and lowering screen auto-lock to 30–60 seconds can add 2+ extra hours of daily battery life effortlessly.',
            pt: 'Os ecrãs OLED modernos apagam literalmente os píxeis pretos. Ativar o Modo Escuro e definir o bloqueio automático do ecrã para 30–60 segundos acrescenta facilmente mais de 2 horas de bateria por dia.'
          }
        },
        {
          title: { en: 'Find and silence the top 2 silent battery vampires', pt: 'Descubra e limite as 2 apps que mais gastam em segundo plano' },
          text: {
            en: 'Open Settings > Battery to see the exact percentage each app used. Turn off "Background App Refresh" and set Location to "While Using the App" (not "Always") for shopping and social apps.',
            pt: 'Abra Definições > Bateria para ver a percentagem exata gasta por cada app. Desative "Atualização em segundo plano" e mude a Localização para "Durante a utilização da app" (nunca "Sempre") em lojas e redes sociais.'
          }
        },
        {
          title: { en: 'Stop force-closing apps & avoid cheap uncertified chargers', pt: 'Deixe de fechar apps à força e evite carregadores sem certificação' },
          text: {
            en: 'iOS and Android freeze background apps automatically—relaunching them from scratch uses MORE power. Also use a reputable USB-C charger (original, Anker, UGREEN, IKEA) and never charge under a pillow.',
            pt: 'O iOS e Android congelam apps em pausa automaticamente — abri-las do zero gasta MAIS energia. Use também um carregador certificado (original, Anker, UGREEN, IKEA) e nunca carregue debaixo da almofada.'
          }
        }
      ],
      checklist: [
        { en: 'Optimized Battery Charging / 80% Protection is turned ON.', pt: 'O Carregamento Otimizado / Proteção 80% está ATIVADO.' },
        { en: 'I checked Settings > Battery and restricted location/background use on greedy apps.', pt: 'Verifiquei Definições > Bateria e limitei localização e segundo plano nas apps que gastam mais.' },
        { en: 'I keep my phone out of direct sun and off soft pillows while charging.', pt: 'Mantenho o telemóvel fora do sol direto e longe de almofadas durante o carregamento.' }
      ]
    },
    {
      id: 'privacy-settings-android-iphone',
      cat: 'everyday_tech',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: '7 Privacy Settings Every Android & iPhone User Should Change Today',
        pt: '7 Definições de Privacidade que Deve Alterar Hoje no Android e iPhone'
      },
      summary: {
        en: 'Out of the box, phones track your precise location, personalize ads across apps, and show private SMS codes right on your lock screen. Lock all 7 down in 6 minutes.',
        pt: 'De fábrica, os telemóveis seguem a sua localização exata, cruzam anúncios entre apps e mostram códigos SMS privados no ecrã bloqueado. Corrija estes 7 pontos em 6 minutos.'
      },
      devilTrap: {
        en: 'Leaving lock-screen message previews visible—so anyone who picks up your locked phone can read your 6-digit bank and WhatsApp codes without unlocking it.',
        pt: 'Deixar a pré-visualização de mensagens visível no ecrã bloqueado — permitindo a qualquer pessoa ler os seus códigos SMS de 6 dígitos do banco sem desbloquear o telemóvel.'
      },
      angelTruth: {
        en: 'You do not need to be a cybersecurity expert or buy a special phone. Flipping 7 built-in switches cuts 90% of silent tracking without breaking any app you love.',
        pt: 'Não precisa de ser especialista em cibersegurança nem comprar telemóveis especiais. Mudar 7 interruptores já incluídos corta 90% do rastreio silencioso sem estragar nenhuma app.'
      },
      miaRule: {
        en: 'Hide lock-screen notification content, turn off cross-app ad tracking, and keep Precise Location only for maps and rides.',
        pt: 'Esconda o conteúdo das notificações no ecrã bloqueado, desative o rastreio publicitário e deixe a Localização Exata apenas para mapas e transportes.'
      },
      steps: [
        {
          title: { en: '1–2: Hide sensitive SMS previews on the Lock Screen + Auto-Lock', pt: '1–2: Esconder pré-visualizações no Ecrã Bloqueado + Bloqueio Rápido' },
          text: {
            en: 'iPhone: Settings > Notifications > Show Previews > "When Unlocked". Android: Settings > Notifications > Notifications on lock screen > "Hide sensitive content". Set Auto-Lock to 30 or 60 seconds.',
            pt: 'iPhone: Definições > Notificações > Mostrar pré-visualizações > "Quando desbloqueado". Android: Definições > Notificações > Ecrã de bloqueio > "Ocultar conteúdo sensível". Defina bloqueio automático para 30 ou 60 segundos.'
          }
        },
        {
          title: { en: '3–4: Shut down Cross-App Ad Tracking & Ad ID', pt: '3–4: Desligar Rastreio Publicitário entre Apps' },
          text: {
            en: 'iPhone: Settings > Privacy & Security > Tracking > toggle OFF "Allow Apps to Request to Track". Android: Settings > Privacy > Ads > tap "Delete advertising ID".',
            pt: 'iPhone: Definições > Privacidade e Segurança > Seguimento > desative "Permitir pedidos de seguimento". Android: Definições > Privacidade > Anúncios > toque em "Eliminar ID de publicidade".'
          }
        },
        {
          title: { en: '5–6: Turn off "Precise Location" for non-map apps & review Mic/Camera', pt: '5–6: Desligar "Localização Exata" em apps comuns e rever Microfone/Câmara' },
          text: {
            en: 'Weather and news apps only need your city, not your exact house number. Turn OFF "Precise Location" for everything except Google Maps, Waze, Uber/Bolt, and emergency services.',
            pt: 'Apps de meteorologia e notícias só precisam da sua cidade, não do número da sua porta. Desative "Localização exata" em tudo exceto Google Maps, Waze, Uber/Bolt e emergência.'
          }
        },
        {
          title: { en: '7: Turn on Find My Phone & Private DNS (free ad/tracker shield)', pt: '7: Ativar Encontrar Telemóvel e DNS Privado' },
          text: {
            en: 'Confirm "Find My iPhone" or Android "Find My Device" is ON so you can locate or wipe a lost phone. Bonus on Android: Settings > Network > Private DNS > enter `dns.quad9.net` to block known malicious scam domains system-wide for free!',
            pt: 'Confirme que "Encontrar iPhone" ou "Encontrar o meu dispositivo" (Android) está ATIVO. Bónus no Android: Definições > Rede > DNS Privado > escreva `dns.quad9.net` para bloquear domínios maliciosos grátis em todo o telemóvel!'
          }
        }
      ],
      checklist: [
        { en: 'Lock-screen previews are hidden until my phone is unlocked.', pt: 'As pré-visualizações de SMS/mensagens estão ocultas no ecrã bloqueado.' },
        { en: 'Cross-app ad tracking is disabled (or Advertising ID deleted).', pt: 'O rastreio publicitário entre apps está desativado.' },
        { en: 'Find My Phone is enabled and Precise Location is limited to maps/transport apps.', pt: 'O modo Encontrar Telemóvel está ativo e a Localização Exata limitada a mapas/transportes.' }
      ]
    },
    {
      id: 'secure-wifi-guest-network-smart-home',
      cat: 'everyday_tech',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Secure Home Wi-Fi, Guest Network & Safe Smart Home Devices',
        pt: 'Wi-Fi Seguro em Casa, Rede de Convidados e Dispositivos Inteligentes'
      },
      summary: {
        en: 'Smart bulbs, robot vacuums, and security cameras often stop receiving security updates. Separate them onto a Guest Wi-Fi network in 5 minutes so your laptops and phones stay isolated.',
        pt: 'Lâmpadas inteligentes, robôs aspiradores e câmaras deixam muitas vezes de receber atualizações. Separe-os numa Rede Wi-Fi de Convidados em 5 minutos para proteger os seus computadores e telemóveis.'
      },
      devilTrap: {
        en: 'Keeping the default `admin / admin` router password and putting cheap €15 smart cameras on the exact same Wi-Fi network as your home banking computer.',
        pt: 'Deixar a palavra-passe de fábrica `admin / admin` no router e ligar câmaras baratas de 15 € na mesma rede Wi-Fi do computador onde faz operações bancárias.'
      },
      angelTruth: {
        en: 'Almost every modern home router (MEO, NOS, Vodafone, TP-Link, Asus) has a 1-click "Guest Wi-Fi" toggle that creates a safe digital wall between smart gadgets and your personal devices.',
        pt: 'Quase todos os routers modernos (MEO, NOS, Vodafone, TP-Link, Asus) têm um botão de "Rede de Convidados" que cria uma parede digital segura entre gadgets inteligentes e os seus aparelhos pessoais.'
      },
      miaRule: {
        en: 'Main Wi-Fi = Phones, Laptops & Work. Guest Wi-Fi = Visitors, Smart Plugs, Robot Vacuums & Cheap Cameras.',
        pt: 'Wi-Fi Principal = Telemóveis, Portáteis e Trabalho. Wi-Fi Convidados = Visitas, Tomadas Inteligentes, Aspiradores e Câmaras.'
      },
      steps: [
        {
          title: { en: 'Change the default router admin password & Wi-Fi security', pt: 'Mude a palavra-passe de administrador do router e verifique WPA2/WPA3' },
          text: {
            en: 'Open your ISP router app (or type `192.168.1.1` in your browser, using the sticker on the router). Change the router admin login from default, and ensure Wi-Fi security is set to `WPA2-AES` or `WPA3` (never WEP/Open).',
            pt: 'Abra a app da sua operadora (ou escreva `192.168.1.1` no navegador, usando a etiqueta do router). Mude a palavra-passe de administração de fábrica e confirme que a segurança Wi-Fi está em `WPA2-AES` ou `WPA3`.'
          }
        },
        {
          title: { en: 'Enable the separate Guest Wi-Fi network', pt: 'Ative a Rede Wi-Fi de Convidados separada' },
          text: {
            en: 'Inside router settings, enable "Guest Wi-Fi", give it a clear name like `Casa_Visitas` and a different password, and make sure "Allow guests to see local network" is OFF.',
            pt: 'Nas definições do router, ative "Wi-Fi Convidados", dê-lhe um nome simples como `Casa_Visitas` com palavra-passe diferente e garanta que "Acesso à rede local" está DESATIVADO.'
          }
        },
        {
          title: { en: 'Move smart gadgets & choose cameras without forced monthly cloud fees', pt: 'Mova gadgets inteligentes e escolha câmaras sem mensalidades obrigatórias' },
          text: {
            en: 'Connect smart plugs, bulbs, and indoor cameras to the Guest network. When buying home security cameras, prefer models with local microSD recording (like Tapo or Eufy) and physical privacy shutters—zero €10/month cloud tax.',
            pt: 'Ligue tomadas, lâmpadas e câmaras à rede de Convidados. Ao comprar câmaras de vigilância, prefira modelos com gravação local em cartão microSD (como Tapo ou Eufy) e tampa física de privacidade — sem pagar 10 €/mês de nuvem.'
          }
        },
        {
          title: { en: 'Disable WPS and print a Guest Wi-Fi QR code', pt: 'Desative o WPS e imprima um código QR para visitas' },
          text: {
            en: 'Turn OFF "WPS" in router settings (an older, weak shortcut). Then create a clean Wi-Fi QR code for your Guest network so friends can scan to connect without ever seeing your main home password.',
            pt: 'Desative a opção "WPS" nas definições do router (é um atalho antigo menos seguro). Depois crie um código QR para a rede de Convidados para as visitas se ligarem sem nunca saberem a sua senha principal.'
          }
        }
      ],
      checklist: [
        { en: 'My router uses WPA2/WPA3 encryption and a non-default admin password.', pt: 'O meu router usa encriptação WPA2/WPA3 e uma palavra-passe de administração alterada.' },
        { en: 'I turned on a separate Guest Wi-Fi network for visitors and smart home gadgets.', pt: 'Ativei uma Rede Wi-Fi de Convidados separada para visitas e dispositivos inteligentes.' },
        { en: 'Any indoor cameras I own use strong 2FA accounts and local microSD storage where possible.', pt: 'Quaisquer câmaras interiores que tenho usam contas com 2FA e gravação local quando possível.' }
      ]
    },

    /* =====================================================================
       3. AI MADE SIMPLE (10 TUTORIALS)
    ===================================================================== */
    {
      id: 'first-10-ai-prompts',
      cat: 'ai_simple',
      badge: '50+ Friendly',
      readMin: 6,
      title: {
        en: 'Your First 10 Everyday AI Prompts (ChatGPT & Gemini)',
        pt: 'Os 10 Primeiros Prompts Úteis de IA no Dia a Dia (ChatGPT & Gemini)'
      },
      summary: {
        en: 'Not sure what to actually type into ChatGPT or Gemini? Copy these 10 plain-language prompts that save hours every week—no tech jargon required.',
        pt: 'Não sabe bem o que escrever no ChatGPT ou no Gemini? Copie estes 10 pedidos simples em português que poupam horas todas as semanas — sem termos técnicos.'
      },
      devilTrap: {
        en: 'Typing a vague 2-word question like "recipe chicken" and getting a boring, generic answer—then thinking AI is useless.',
        pt: 'Escrever apenas 2 palavras vagas como "receita frango" e receber uma resposta genérica e aborrecida — achando logo que a IA não serve para nada.'
      },
      angelTruth: {
        en: 'AI works best when you talk to it like a helpful friend: tell it WHO you are, WHAT you need, and HOW you want the answer formatted.',
        pt: 'A IA funciona muito melhor quando fala com ela como um amigo prestável: diga QUEM é, O QUE precisa e COMO quer a resposta organizada.'
      },
      miaRule: {
        en: 'Use the 3-Part Prompt Formula: Role + Goal + Format ("Act as a chef, give me a 20-minute dinner with these 4 ingredients, in simple bullet steps").',
        pt: 'Use a Fórmula dos 3 Passos: Papel + Objetivo + Formato ("Atua como chef, dá-me um jantar de 20 minutos com estes 4 ingredientes, em passos simples").'
      },
      steps: [
        {
          title: { en: '1–3: Kitchen, Shopping & Home Helpers', pt: '1–3: Ajuda na Cozinha, Compras e Casa' },
          text: {
            en: 'Try: (1) "I have eggs, spinach, rice, and tuna. Give me 3 quick 15-minute dinner ideas." (2) "Turn this weekly meal plan into a grouped supermarket list." (3) "Explain how to remove red wine stain from cotton safely."',
            pt: 'Experimente: (1) "Tenho ovos, espinafres, arroz e atum. Dá-me 3 ideias de jantar em 15 minutos." (2) "Transforma esta ementa semanal numa lista de supermercado por secção." (3) "Explica como tirar nódoa de vinho tinto de algodão."'
          }
        },
        {
          title: { en: '4–6: Explaining Complex Letters & Tech', pt: '4–6: Explicar Cartas Complicadas e Tecnologia' },
          text: {
            en: 'Try: (4) "Explain this insurance letter in simple everyday language (no personal data pasted)." (5) "Explain how Wi-Fi routers work as if I am a complete beginner." (6) "Compare these two washing machines in a simple pros/cons table."',
            pt: 'Experimente: (4) "Explica esta carta do seguro em linguagem simples do dia a dia (sem colar dados pessoais)." (5) "Explica como funciona um router Wi-Fi para iniciantes." (6) "Compara estas duas máquinas de lavar numa tabela de prós e contras."'
          }
        },
        {
          title: { en: '7–8: Polite Messages & Event Planning', pt: '7–8: Mensagens Educadas e Organização de Eventos' },
          text: {
            en: 'Try: (7) "Write a warm, polite message declining a wedding invitation because of travel." (8) "Help me plan a 60th birthday family dinner for 12 people on a €200 budget."',
            pt: 'Experimente: (7) "Escreve uma mensagem educada e calorosa a recusar um convite de casamento por motivo de viagem." (8) "Ajuda-me a planear um jantar de 60.º aniversário para 12 pessoas com orçamento de 200 €."'
          }
        },
        {
          title: { en: '9–10: Learning & Daily Habits', pt: '9–10: Aprender Coisas Novas e Hábitos' },
          text: {
            en: 'Try: (9) "Teach me 10 useful French travel phrases with easy pronunciation." (10) "Give me a gentle 15-minute morning stretching routine I can do at home with no equipment."',
            pt: 'Experimente: (9) "Ensina-me 10 frases úteis de viagem em francês com pronúncia fácil." (10) "Cria uma rotina suave de alongamentos de 15 minutos em casa sem equipamento."'
          }
        },
        {
          title: { en: 'Privacy Rule: Never paste private IDs', pt: 'Regra de Privacidade: Nunca cole dados privados' },
          text: {
            en: 'Before sending any prompt, remove bank numbers, NIF/tax IDs, full home addresses, and passwords. Use fake placeholders like "[My Name]" instead.',
            pt: 'Antes de enviar qualquer texto, apague números de conta, NIF, morada completa e palavras-passe. Substitua por "[O Meu Nome]".'
          }
        }
      ],
      checklist: [
        { en: 'I tried at least 2 of the everyday prompts in ChatGPT or Gemini.', pt: 'Experimentei pelo menos 2 prompts do dia a dia no ChatGPT ou Gemini.' },
        { en: 'I know how to ask follow-up questions ("Make it shorter", "Use simpler words").', pt: 'Sei fazer pedidos de seguimento ("Torna mais curto", "Usa palavras mais simples").' },
        { en: 'I never paste passwords, bank IBANs, or ID numbers into any AI chat.', pt: 'Nunca colo palavras-passe, IBANs ou números de cartão de cidadão em chats de IA.' }
      ]
    },
    {
      id: 'emails-cvs-with-ai',
      cat: 'ai_simple',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Writing Clear Emails, Complaint Letters & CVs with AI',
        pt: 'Escrever Emails Claros, Reclamações e Currículos com IA'
      },
      summary: {
        en: 'Staring at a blank screen trying to write a formal email, landlord letter, or job CV? Let AI draft a clean version in 20 seconds while keeping your real voice.',
        pt: 'A olhar para o ecrã em branco para escrever um email formal, uma reclamação ou um currículo? Deixe a IA criar um rascunho limpo em 20 segundos mantendo a sua voz.'
      },
      devilTrap: {
        en: 'Copy-pasting robotic AI text full of words like "I hope this email finds you well" and "delve into synergies"—which sounds fake and impersonal.',
        pt: 'Copiar e colar texto robótico da IA cheio de expressões artificiais — que soa falso e impessoal a quem lê.'
      },
      angelTruth: {
        en: 'When you give AI your messy rough notes and ask for "clear, polite, natural, short language," it removes stress and makes you look sharp and professional.',
        pt: 'Quando dá à IA as suas notas soltas e pede "linguagem clara, educada, natural e curta", ela elimina o stress e deixa a sua escrita impecável.'
      },
      miaRule: {
        en: 'Let AI write the first 80% draft, then YOU read it aloud and tweak the last 20% so it sounds 100% like you.',
        pt: 'Deixe a IA fazer os primeiros 80% do rascunho, depois leia em voz alta e ajuste os últimos 20% para soar 100% a si.'
      },
      steps: [
        {
          title: { en: 'Dump your messy thoughts first', pt: 'Escreva primeiro as ideias soltas' },
          text: {
            en: 'Do not worry about grammar. Type: "Write a polite but firm email to my internet provider. My Wi-Fi has been down 3 days, ticket #4412. Ask for a technician this week and a bill credit. Keep it under 120 words."',
            pt: 'Não se preocupe com a gramática. Escreva: "Escreve um email educado mas firme para a operadora de internet. Estou sem Wi-Fi há 3 dias, pedido #4412. Pede um técnico esta semana e desconto na fatura. Máximo 120 palavras."'
          }
        },
        {
          title: { en: 'Choose the exact tone you want', pt: 'Escolha o tom exato que pretende' },
          text: {
            en: 'Add one tone instruction: "warm and friendly", "polite and formal", or "short and direct". You can always reply "Make it 30% shorter and less formal."',
            pt: 'Junte uma instrução de tom: "caloroso e amigável", "educado e formal" ou "curto e direto". Pode sempre responder "Torna 30% mais curto e menos formal."'
          }
        },
        {
          title: { en: 'Upgrade your CV bullet points honestly', pt: 'Melhore os pontos do seu currículo com honestidade' },
          text: {
            en: 'Paste your real job duties and ask: "Rewrite these 4 bullet points for a CV using clear action verbs without inventing any fake experience." Never let AI fabricate skills.',
            pt: 'Cole as suas tarefas reais e peça: "Reescreve estes 4 pontos para um currículo com verbos claros, sem inventar experiência falsa." Nunca deixe a IA inventar competências.'
          }
        },
        {
          title: { en: 'Read it once before hitting Send', pt: 'Leia uma vez antes de carregar em Enviar' },
          text: {
            en: 'Check all dates, names, and numbers, and replace any brackets like `[Date]` before sending your email or exporting your CV.',
            pt: 'Confirme todas as datas, nomes e números, e substitua quaisquer parênteses como `[Data]` antes de enviar o email ou guardar o currículo.'
          }
        }
      ],
      checklist: [
        { en: 'I specify the goal, tone, and maximum word count when asking AI to draft emails.', pt: 'Indico o objetivo, o tom e o limite de palavras quando peço rascunhos de email à IA.' },
        { en: 'I always check that AI did not invent fake facts or leave `[placeholder]` brackets.', pt: 'Confirmo sempre que a IA não inventou factos nem deixou `[espaços por preencher]`.' },
        { en: 'I edit the final text slightly so it sounds genuinely like me.', pt: 'Faço pequenos ajustes finais para o texto soar genuinamente meu.' }
      ]
    },
    {
      id: 'summarize-translate-pdfs',
      cat: 'ai_simple',
      badge: 'Beginner',
      readMin: 4,
      title: {
        en: 'Summarizing & Translating Long PDFs and Documents in Seconds',
        pt: 'Resumir e Traduzir PDFs e Documentos Longos em Segundos'
      },
      summary: {
        en: 'Received a 20-page rental contract, appliance manual, or school newsletter in another language? Turn it into a 5-bullet summary you can understand in 1 minute.',
        pt: 'Recebeu um contrato de arrendamento de 20 páginas, um manual de eletrodoméstico ou um aviso escolar noutra língua? Transforme-o num resumo de 5 pontos em 1 minuto.'
      },
      devilTrap: {
        en: 'Signing a long contract without reading the fine print—or trusting an AI summary blindly on legal/medical documents without checking the real clauses.',
        pt: 'Assinar um contrato longo sem ler as letras pequenas — ou confiar cegamente num resumo de IA em documentos legais/médicos sem verificar as cláusulas reais.'
      },
      angelTruth: {
        en: 'AI is an incredible reading assistant: it highlights deadlines, hidden fees, and key clauses in seconds so you know EXACTLY which paragraphs to read carefully.',
        pt: 'A IA é uma excelente assistente de leitura: destaca prazos, taxas escondidas e cláusulas importantes em segundos para saber EXATAMENTE que parágrafos ler com atenção.'
      },
      miaRule: {
        en: 'Use AI to find the important sections fast, then read those exact sections in the original document yourself.',
        pt: 'Use a IA para encontrar depressa as partes importantes e depois leia essas secções exatas no documento original.'
      },
      steps: [
        {
          title: { en: 'Upload a non-sensitive PDF or paste text', pt: 'Carregue um PDF não sensível ou cole o texto' },
          text: {
            en: 'In ChatGPT, Gemini, or Claude, click the paperclip `+` icon to attach a manual, guide, or public PDF. (For private contracts, remove names/NIFs first or paste only the clauses you do not understand.)',
            pt: 'No ChatGPT, Gemini ou Claude, clique no ícone do clipe `+` para anexar um manual ou PDF público. (Em contratos privados, apague nomes/NIFs primeiro ou cole apenas as cláusulas com dúvidas.)'
          }
        },
        {
          title: { en: 'Ask for a structured 5-point summary', pt: 'Peça um resumo estruturado em 5 pontos' },
          text: {
            en: 'Prompt: "Summarize this document in 5 simple bullet points. List any deadlines, fees, cancellation rules, or warnings separately."',
            pt: 'Pedido: "Resume este documento em 5 pontos simples. Lista separadamente quaisquer prazos, taxas, regras de cancelamento ou avisos."'
          }
        },
        {
          title: { en: 'Translate naturally into European Portuguese or English', pt: 'Traduza de forma natural para Português de Portugal ou Inglês' },
          text: {
            en: 'Prompt: "Translate this into clear, natural European Portuguese (PT-PT), keeping all measurements and dates accurate."',
            pt: 'Pedido: "Traduz este texto para Português de Portugal (PT-PT) claro e natural, mantendo todas as medidas e datas corretas."'
          }
        },
        {
          title: { en: 'Ask targeted follow-up questions', pt: 'Faça perguntas diretas ao documento' },
          text: {
            en: 'Instead of reading 40 pages of a washing machine manual, just ask: "How do I clean the drain filter and what does error code E20 mean?"',
            pt: 'Em vez de ler 40 páginas do manual da máquina de lavar, pergunte diretamente: "Como limpo o filtro e o que significa o código de erro E20?"'
          }
        }
      ],
      checklist: [
        { en: 'I remove personal IDs and bank numbers before uploading any private document.', pt: 'Retiro dados pessoais e bancários antes de carregar qualquer documento privado.' },
        { en: 'I ask AI to pull out deadlines, fees, and cancellation terms separately.', pt: 'Peço à IA para destacar separadamente prazos, taxas e regras de cancelamento.' },
        { en: 'I verify critical legal or medical details directly in the original text.', pt: 'Confirmo detalhes legais ou médicos críticos diretamente no texto original.' }
      ]
    },
    {
      id: 'plan-trips-budgets-ai',
      cat: 'ai_simple',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Planning Trips & Monthly Family Budgets with AI',
        pt: 'Planear Viagens e Orçamentos Familiares com IA'
      },
      summary: {
        en: 'Turn hours of messy tabs into a clean day-by-day travel itinerary or a realistic monthly household budget in under 2 minutes.',
        pt: 'Transforme horas de separadores abertos num roteiro de viagem dia a dia ou num orçamento familiar realista em menos de 2 minutos.'
      },
      devilTrap: {
        en: 'Asking AI to book tickets directly or assuming its quoted museum prices and train schedules are 100% live today.',
        pt: 'Assumir que os preços de museus e horários de comboios que a IA escreve estão 100% atualizados hoje sem confirmar.'
      },
      angelTruth: {
        en: 'AI is phenomenal at organizing routes, packing lists, and budget categories—as long as you double-check live ticket prices on official sites.',
        pt: 'A IA é fantástica a organizar roteiros, listas de mala e categorias de orçamento — desde que confirme os preços reais nos sites oficiais.'
      },
      miaRule: {
        en: 'Let AI design the plan and checklist; always verify live hours and prices directly on the official venue or airline site.',
        pt: 'Deixe a IA desenhar o plano e a lista; confirme sempre horários e preços reais diretamente no site oficial.'
      },
      steps: [
        {
          title: { en: 'Build a realistic trip itinerary', pt: 'Crie um roteiro de viagem realista' },
          text: {
            en: 'Prompt: "Plan a relaxed 4-day trip to Porto for 2 adults who love food and viewpoints, minimal steep walking, €100/day budget (excluding hotel). Group sights by neighborhood."',
            pt: 'Pedido: "Planeia uma viagem calma de 4 dias ao Porto para 2 adultos que gostam de gastronomia e miradouros, poucas subidas, orçamento de 100 €/dia (sem hotel). Agrupa por zona."'
          }
        },
        {
          title: { en: 'Generate a custom packing checklist', pt: 'Gere uma lista de mala personalizada' },
          text: {
            en: 'Follow up with: "Create a carry-on packing checklist for this trip in April, including medication, chargers, and rain gear."',
            pt: 'Continue com: "Cria uma lista de mala de cabine para esta viagem em abril, incluindo medicamentos, carregadores e proteção de chuva."'
          }
        },
        {
          title: { en: 'Organize a simple 50/30/20 household budget', pt: 'Organize um orçamento familiar simples 50/30/20' },
          text: {
            en: 'Prompt: "My household monthly net income is €1,800. Fixed bills are €950. Create a clear monthly budget table separating essentials, groceries, savings, and fun money."',
            pt: 'Pedido: "O rendimento mensal líquido cá de casa é 1.800 €. As contas fixas são 950 €. Cria uma tabela de orçamento mensal separando essenciais, supermercado, poupança e lazer."'
          }
        },
        {
          title: { en: 'Verify live opening times before leaving', pt: 'Confirme horários reais antes de sair' },
          text: {
            en: 'Check Google Maps for every restaurant and museum on your list so you do not arrive on a Monday when a museum is closed.',
            pt: 'Confirme no Google Maps cada restaurante e museu da lista para não chegar numa segunda-feira em que o museu esteja fechado.'
          }
        }
      ],
      checklist: [
        { en: 'I include my pace, budget, and preferences when asking AI for a travel itinerary.', pt: 'Indico o meu ritmo, orçamento e preferências quando peço um roteiro à IA.' },
        { en: 'I verify live opening hours and ticket prices on Google Maps or official websites.', pt: 'Confirmo horários reais e preços de bilhetes no Google Maps ou sites oficiais.' },
        { en: 'I use AI tables to visualize monthly expenses without sharing bank account numbers.', pt: 'Uso tabelas da IA para visualizar despesas mensais sem partilhar números de conta.' }
      ]
    },
    {
      id: 'free-ai-image-basics',
      cat: 'ai_simple',
      badge: 'Creator',
      readMin: 5,
      title: {
        en: 'Free AI Image Creation Basics (Get Great Results Fast)',
        pt: 'Criar Imagens com IA Grátis (Guia Rápido para Bons Resultados)'
      },
      summary: {
        en: 'Need a custom birthday card, YouTube background, or blog illustration without paying stock photo fees? Learn the 4-part prompt recipe that makes AI images look crisp.',
        pt: 'Precisa de um postal de aniversário, fundo para YouTube ou ilustração sem pagar bancos de imagens? Aprenda a receita de 4 partes para imagens nítidas.'
      },
      devilTrap: {
        en: 'Writing a tiny prompt like "nice dog" and wondering why it looks plastic, has weird extra fingers, or misspelled text.',
        pt: 'Escrever um pedido curto como "cão bonito" e ficar admirado por sair artificial, com dedos estranhos ou letras mal escritas.'
      },
      angelTruth: {
        en: 'Describing Subject + Setting + Lighting + Style turns free tools (like Gemini Imagen, Microsoft Designer, or Ideogram) into a personal art studio.',
        pt: 'Descrever Sujeito + Cenário + Iluminação + Estilo transforma ferramentas grátis (como Gemini, Microsoft Designer ou Ideogram) num estúdio pessoal.'
      },
      miaRule: {
        en: 'Always include the lighting ("soft morning window light") and style ("watercolor illustration" or "clean 3D render") to avoid generic AI looks.',
        pt: 'Inclua sempre a iluminação ("luz suave da manhã pela janela") e o estilo ("ilustração a aguarela" ou "estilo fotografia editorial") para evitar aspeto artificial.'
      },
      steps: [
        {
          title: { en: 'Use the 4-Part Image Formula', pt: 'Use a Fórmula de 4 Partes para Imagens' },
          text: {
            en: 'Combine: [Subject] + [Action/Setting] + [Lighting/Mood] + [Art Style]. Example: "A cozy Lisbon café table with pastel de nata and espresso, warm morning sunlight, soft watercolor illustration, clean composition."',
            pt: 'Junte: [Sujeito] + [Cenário] + [Iluminação/Ambiente] + [Estilo]. Exemplo: "Mesa acolhedora de café em Lisboa com pastel de nata e expresso, luz quente da manhã, ilustração a aguarela suave, composição limpa."'
          }
        },
        {
          title: { en: 'Specify the aspect ratio for your purpose', pt: 'Indique o formato certo para o seu objetivo' },
          text: {
            en: 'Add "wide 16:9 landscape" for YouTube/presentations, "vertical 9:16" for phone wallpapers/Reels, or "square 1:1" for social posts.',
            pt: 'Acrescente "formato horizontal 16:9" para YouTube/apresentações, "vertical 9:16" para fundo de telemóvel/Reels, ou "quadrado 1:1" para publicações.'
          }
        },
        {
          title: { en: 'Check hands, faces, and spelling', pt: 'Verifique mãos, rostos e texto' },
          text: {
            en: 'Always zoom in on fingers, eyes, and any words in the image. If you need clean text on a poster, generate the background with AI and add sharp text yourself in a free design app.',
            pt: 'Faça sempre zoom nas mãos, olhos e palavras da imagem. Se precisar de texto nítido num cartaz, gere o fundo com IA e adicione o texto à parte numa app de design grátis.'
          }
        },
        {
          title: { en: 'Be honest and respectful with AI visuals', pt: 'Seja honesto e respeitoso com imagens de IA' },
          text: {
            en: 'Never generate fake news photos or impersonate real people without permission. Use AI art for creativity, cards, backgrounds, and learning.',
            pt: 'Nunca gere fotos falsas de notícias nem imite pessoas reais sem autorização. Use a arte de IA para criatividade, postais, fundos e aprendizagem.'
          }
        }
      ],
      checklist: [
        { en: 'I use Subject + Setting + Lighting + Style in my image prompts.', pt: 'Uso Sujeito + Cenário + Iluminação + Estilo nos meus pedidos de imagem.' },
        { en: 'I zoom in to check details before downloading or sharing an AI image.', pt: 'Faço zoom para verificar detalhes antes de descarregar ou partilhar uma imagem de IA.' },
        { en: 'I add important poster text using a proper text editor for crisp readability.', pt: 'Adiciono texto importante de cartazes num editor de texto para ficar perfeitamente legível.' }
      ]
    },
    {
      id: 'fact-check-ai-hallucinations',
      cat: 'ai_simple',
      badge: '50+ Friendly',
      readMin: 4,
      title: {
        en: 'Fact-Checking AI: How to Spot & Avoid "Hallucinations"',
        pt: 'Confirmar Factos da IA: Como Detetar e Evitar "Alucinações"'
      },
      summary: {
        en: 'AI can sound 100% confident while completely inventing a law, medication dosage, or historical date. Learn the 30-second verification habit.',
        pt: 'A IA consegue falar com 100% de confiança enquanto inventa uma lei, uma dose de medicamento ou uma data histórica. Aprenda o hábito de verificação em 30 segundos.'
      },
      devilTrap: {
        en: 'Assuming that because AI writes in polite, polished paragraphs, every number, quote, and website link it mentions must be true.',
        pt: 'Assumir que, como a IA escreve em parágrafos bem construídos e educados, todos os números, citações e links que menciona são verdadeiros.'
      },
      angelTruth: {
        en: 'AI predicts likely words—it is not a live encyclopedia. It shines at brainstorming, drafting, and explaining, while official sources shine at verified facts.',
        pt: 'A IA prevê palavras prováveis — não é uma enciclopédia em direto. Brilha em ideias, rascunhos e explicações, enquanto as fontes oficiais brilham em factos verificados.'
      },
      miaRule: {
        en: 'Never rely solely on AI for medical advice, legal decisions, tax rules, or live prices—always verify on an official `.gov`, `.edu`, or trusted source.',
        pt: 'Nunca confie apenas na IA para saúde, decisões legais, regras fiscais ou preços atuais — confirme sempre numa fonte oficial.'
      },
      steps: [
        {
          title: { en: 'Know the High-Risk Topics', pt: 'Conheça os Temas de Alto Risco' },
          text: {
            en: 'Always double-check AI answers involving: health/medications, tax or legal rules (Finanças/IRS), exact statistics, book/news quotes, and current phone numbers or addresses.',
            pt: 'Confirme sempre respostas da IA sobre: saúde/medicamentos, regras fiscais ou legais (Finanças/IRS), estatísticas exatas, citações e números de telefone ou moradas.'
          }
        },
        {
          title: { en: 'Ask AI to show its uncertainty', pt: 'Peça à IA para admitir incertezas' },
          text: {
            en: 'Add this line to important prompts: "If you are not sure about a fact or current rule, say I am not sure instead of guessing." This drastically cuts down made-up answers.',
            pt: 'Junte esta frase em pedidos importantes: "Se não tiveres a certeza de um facto ou regra atual, diz Não tenho a certeza em vez de adivinhar." Isto reduz muito os erros.'
          }
        },
        {
          title: { en: 'Do the 30-Second Google Check', pt: 'Faça a Verificação de 30 Segundos no Google' },
          text: {
            en: 'Take the key claim (like a tax deadline or phone number) and search it directly on Google to confirm it appears on the official government, hospital, or company website.',
            pt: 'Pegue na informação principal (como um prazo fiscal ou número de apoio) e pesquise no Google para confirmar que aparece no site oficial da entidade.'
          }
        },
        {
          title: { en: 'Click any link before sharing it', pt: 'Abra sempre os links antes de os partilhar' },
          text: {
            en: 'Sometimes AI invents URLs that look real but lead to a "404 Not Found" page. Always open a link yourself before forwarding it to friends or coworkers.',
            pt: 'Por vezes a IA inventa endereços web que parecem reais mas dão erro "404". Abra sempre o link primeiro antes de o reencaminhar a amigos ou colegas.'
          }
        }
      ],
      checklist: [
        { en: 'I treat AI as a helpful drafting assistant, not an infallible medical or legal authority.', pt: 'Trato a IA como um assistente de rascunho útil, nunca como autoridade médica ou legal.' },
        { en: 'I verify dates, laws, prices, and health info on official websites.', pt: 'Confirmo datas, leis, preços e informações de saúde em sites oficiais.' },
        { en: 'I click and verify any link AI gives me before sharing it with others.', pt: 'Abro e verifico qualquer link dado pela IA antes de o partilhar.' }
      ]
    },
    {
      id: 'excel-google-sheets-formulas-ai',
      cat: 'ai_simple',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Excel & Google Sheets Formulas Made Effortless with AI',
        pt: 'Fórmulas de Excel e Google Sheets Sem Esforço com IA'
      },
      summary: {
        en: 'Stop fighting `#REF!` and `#VALUE!` errors for an hour. Describe your spreadsheet columns in plain language and get the exact working formula—plus a clear explanation—in 10 seconds.',
        pt: 'Deixe de lutar contra erros `#REF!` e `#VALUE!` durante uma hora. Descreva as colunas da folha em português simples e receba a fórmula exata pronta a colar em 10 segundos.'
      },
      devilTrap: {
        en: 'Asking "Give me an Excel formula for sales" without telling AI which columns hold your data or whether your Excel uses commas `,` or Portuguese semicolons `;`.',
        pt: 'Pedir "Dá-me uma fórmula de Excel para vendas" sem dizer à IA em que colunas estão os dados nem se o seu Excel está em português (com `;` em vez de `,`).'
      },
      angelTruth: {
        en: 'When you tell AI your exact column letters, app (Excel vs. Google Sheets), and language, it writes `XLOOKUP`, `SUMIFS`, and date formulas accurately on the very first try.',
        pt: 'Quando indica à IA as letras das colunas, o programa (Excel ou Google Sheets) e o idioma, ela escreve `SOMA.SE`, `PROCV` ou `XLOOKUP` certos logo à primeira.'
      },
      miaRule: {
        en: 'Always specify 3 things: App (Excel PT / Excel EN / Google Sheets) + Exact Columns (`A2:A100`) + Desired Result.',
        pt: 'Indique sempre 3 coisas: Programa (Excel PT / Excel EN / Google Sheets) + Colunas Exatas (`A2:A100`) + Resultado Pretendido.'
      },
      steps: [
        {
          title: { en: 'Copy this universal Spreadsheet Formula Prompt', pt: 'Copie este Prompt Universal para Fórmulas' },
          text: {
            en: 'Prompt: "I am using [Google Sheets / Excel in English]. Column A has Dates (`A2:A50`), Column B has Category (`B2:B50`), Column C has Amount in Euros (`C2:C50`). Write one formula to sum all Groceries expenses from March 2026 and explain how it works in 2 sentences."',
            pt: 'Pedido: "Estou a usar [Google Sheets / Excel em Português com ponto e vírgula `;`]. A coluna A tem Datas (`A2:A50`), a coluna B tem Categoria (`B2:B50`) e a coluna C tem Valor em Euros (`C2:C50`). Escreve uma fórmula para somar todas as despesas de Supermercado de março de 2026 e explica em 2 frases."'
          }
        },
        {
          title: { en: 'Fix broken formulas by pasting the exact error', pt: 'Corrija fórmulas partidas colando o erro exato' },
          text: {
            en: 'Prompt: "This formula `=VLOOKUP(A2, Sheet2!A:C, 3, FALSE)` returns `#N/A` even though the text looks identical. Give me the 3 most likely causes and a cleaner `IFERROR` version." (Often it is hidden trailing spaces!)',
            pt: 'Pedido: "Esta fórmula `=PROCV(A2; Folha2!A:C; 3; FALSO)` dá erro `#N/D` mesmo com o texto igual. Diz-me as 3 causas mais prováveis e uma versão mais limpa com `SE.ERRO`." (Muitas vezes são espaços invisíveis!)'
          }
        },
        {
          title: { en: 'Clean messy lists in seconds', pt: 'Limpe listas desorganizadas em segundos' },
          text: {
            en: 'Ask AI for formulas to split "First Last" names into two columns, remove duplicate emails, or highlight overdue invoices automatically using Conditional Formatting rules.',
            pt: 'Peça fórmulas para separar "Nome Apelido" em duas colunas, remover emails duplicados ou pintar automaticamente faturas vencidas com Formatação Condicional.'
          }
        },
        {
          title: { en: 'Test on 3 sample rows before trusting a huge sheet', pt: 'Teste em 3 linhas simples antes de confiar na folha toda' },
          text: {
            en: 'Always verify the formula’s answer manually on 3 easy rows (e.g. €10 + €20 = €30) so you are 100% sure it is calculating the exact range you meant.',
            pt: 'Confirme sempre o resultado à mão em 3 linhas fáceis (ex.: 10 € + 20 € = 30 €) para ter 100% de certeza de que está a somar exatamente o intervalo certo.'
          }
        }
      ],
      checklist: [
        { en: 'I specify Excel vs. Google Sheets and my exact column letters in every prompt.', pt: 'Indico sempre Excel vs. Google Sheets, o idioma e as letras exatas das colunas.' },
        { en: 'I never paste confidential client NIFs or real payroll tables into public AI chats.', pt: 'Nunca colo NIFs confidenciais de clientes nem folhas salariais reais em chats públicos.' },
        { en: 'I sanity-check every new formula on 3 known rows before using it.', pt: 'Confirmo sempre cada nova fórmula em 3 linhas conhecidas antes de a usar.' }
      ]
    },
    {
      id: 'learn-any-language-with-ai',
      cat: 'ai_simple',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Learn Any New Language Free with AI Voice & Roleplay Chat',
        pt: 'Aprender Qualquer Língua Grátis com IA por Voz e Conversação'
      },
      summary: {
        en: 'Shy about speaking English, French, Spanish, or German out loud? Turn free ChatGPT Voice or Gemini Live into a patient, judgment-free personal tutor available 24/7.',
        pt: 'Tem vergonha de falar Inglês, Francês, Espanhol ou Alemão em voz alta? Transforme o ChatGPT Voz ou Gemini Live num professor paciente, sem julgamentos e grátis 24/7.'
      },
      devilTrap: {
        en: 'Spending 6 months tapping cartoon flashcards for 5 minutes a day—and still freezing when you need to order coffee or ask for directions in real life.',
        pt: 'Passar 6 meses a tocar em cartões de vocabulário 5 minutos por dia — e continuar a bloquear na hora de pedir um café ou perguntar direções na vida real.'
      },
      angelTruth: {
        en: 'Speaking real everyday scenarios for just 10 minutes a day builds confidence 5x faster than memorizing isolated word lists—and AI never gets impatient when you ask it to repeat slowly.',
        pt: 'Praticar cenários reais do dia a dia apenas 10 minutos por dia cria confiança 5x mais depressa do que decorar listas soltas — e a IA nunca perde a paciência quando pede para repetir devagar.'
      },
      miaRule: {
        en: 'Practice ONE real-life scene per day (café, airport, hotel, doctor, job chat) and ask AI to correct only your top 2 mistakes after each reply.',
        pt: 'Pratique UMA situação real por dia (café, aeroporto, hotel, médico, trabalho) e peça à IA para corrigir apenas os 2 principais erros após cada resposta.'
      },
      steps: [
        {
          title: { en: 'Start a realistic Roleplay Tutor session', pt: 'Comece uma sessão realista de Roleplay' },
          text: {
            en: 'Copy-paste: "Act as a friendly café waiter in Madrid. Speak to me ONLY in slow, simple A2 Spanish (1–2 sentences at a time). Wait for my reply. After each reply, gently fix my biggest mistake in English and continue the scene."',
            pt: 'Copie e cole: "Atua como um empregado simpático num café em Londres. Fala comigo APENAS em inglês simples e pausado nível A2 (1 a 2 frases de cada vez). Espera pela minha resposta. Depois corrige com simpatia o meu principal erro em PT-PT e continua a conversa."'
          }
        },
        {
          title: { en: 'Use Voice Mode while walking or making coffee', pt: 'Use o Modo de Voz enquanto caminha ou faz café' },
          text: {
            en: 'Tap the microphone / voice wave icon in the free ChatGPT or Gemini mobile app so you actually train your ears and mouth—not just your thumbs.',
            pt: 'Toque no ícone de microfone / voz na app gratuita do ChatGPT ou Gemini no telemóvel para treinar mesmo os ouvidos e a pronúncia — não apenas os dedos.'
          }
        },
        {
          title: { en: 'Ask for "The 20% That Covers 80% of Travel"', pt: 'Peça "Os 20% que Resolvem 80% de uma Viagem"' },
          text: {
            en: 'Prompt: "Give me the 25 most useful polite phrases for a 5-day trip to Italy, grouped by Restaurant, Train, and Shopping, with phonetic pronunciation."',
            pt: 'Pedido: "Dá-me as 25 frases educadas mais úteis para uma viagem de 5 dias a Itália, agrupadas por Restaurante, Comboio e Compras, com guia simples de pronúncia."'
          }
        },
        {
          title: { en: 'Turn your mistakes into a 2-minute mini-quiz', pt: 'Transforme os seus erros num mini-quiz de 2 minutos' },
          text: {
            en: 'At the end of every chat, ask: "Give me a quick 5-question fill-in-the-blank quiz based ONLY on the mistakes I made in this conversation."',
            pt: 'No fim de cada conversa, peça: "Faz-me um mini-quiz de 5 perguntas de preencher espaços baseado APENAS nos erros que cometi nesta conversa."'
          }
        }
      ],
      checklist: [
        { en: 'I tried one 5-minute roleplay conversation in my target language.', pt: 'Experimentei uma conversa de 5 minutos em roleplay na língua que quero aprender.' },
        { en: 'I asked AI to keep replies short (1–2 sentences) and match my current level.', pt: 'Pedi à IA para manter respostas curtas (1–2 frases) ajustadas ao meu nível atual.' },
        { en: 'I finished with a 5-question mini-quiz on my own mistakes.', pt: 'Terminei com um mini-quiz de 5 perguntas focado nos meus erros.' }
      ]
    },
    {
      id: 'job-interview-cover-letter-ai',
      cat: 'ai_simple',
      badge: 'Beginner',
      readMin: 6,
      title: {
        en: 'Nail Job Interviews & Tailored Cover Letters with AI Coaching',
        pt: 'Preparar Entrevistas de Emprego e Cartas de Apresentação com IA'
      },
      summary: {
        en: 'Applying for a job or switching careers? Use AI to match your real experience to the job ad, draft a sharp 150-word cover letter, and rehearse tough interview questions.',
        pt: 'Vai candidatar-se a um emprego ou mudar de área? Use a IA para alinhar a sua experiência real ao anúncio, escrever uma carta curta de 150 palavras e treinar perguntas difíceis.'
      },
      devilTrap: {
        en: 'Sending the exact same generic CV to 40 jobs or letting AI write an exaggerated 2-page cover letter full of buzzwords you cannot back up in the interview.',
        pt: 'Enviar exatamente o mesmo currículo genérico para 40 vagas ou deixar a IA escrever uma carta exagerada cheia de chavões que não consegue defender na entrevista.'
      },
      angelTruth: {
        en: 'Hiring managers look for 3 simple things: Can you do the job? Do you show real examples? Are you pleasant to work with? Rehearsing 6 questions with AI removes 80% of interview nerves.',
        pt: 'Os recrutadores procuram 3 coisas simples: Sabe fazer o trabalho? Dá exemplos concretos? É fácil trabalhar consigo? Ensaiar 6 perguntas com a IA elimina 80% dos nervos.'
      },
      miaRule: {
        en: 'Never let AI invent experience—feed it YOUR real achievements and the job ad so it helps you tell your true story clearly.',
        pt: 'Nunca deixe a IA inventar experiência — dê-lhe as SUAS conquistas reais e o anúncio da vaga para contar a sua história verdadeira com clareza.'
      },
      steps: [
        {
          title: { en: 'Find the hidden keywords in the job description', pt: 'Descubra as palavras-chave essenciais do anúncio' },
          text: {
            en: 'Paste the job posting (no private info) and ask: "List the top 6 skills this employer cares about most, and suggest how my real background [paste 3–5 bullet points] connects to them."',
            pt: 'Cole o anúncio da vaga e peça: "Lista as 6 competências mais importantes que esta empresa procura e sugere como a minha experiência real [cole 3 a 5 pontos] se liga a cada uma."'
          }
        },
        {
          title: { en: 'Draft a crisp 150-word cover letter or email intro', pt: 'Crie uma carta ou email de apresentação curto de 150 palavras' },
          text: {
            en: 'Prompt: "Write a warm, confident, 150-word application email in [English / PT-PT] connecting my 3 real achievements to this role. Zero clichés like ‘dynamic team player’ or ‘passionate synergy’."',
            pt: 'Pedido: "Escreve um email de candidatura confiante e natural de 150 palavras em Português de Portugal ligando as minhas 3 conquistas reais a esta vaga. Sem clichés nem frases feitas."'
          }
        },
        {
          title: { en: 'Run a 10-minute Mock Interview with STAR feedback', pt: 'Faça uma Simulação de Entrevista de 10 minutos' },
          text: {
            en: 'Prompt: "Act as the hiring manager for this role. Ask me 1 realistic interview question at a time (start with ‘Tell me about yourself’). After each answer I give, score my clarity from 1–10 and show how to tighten it using the STAR method (Situation, Task, Action, Result)."',
            pt: 'Pedido: "Atua como entrevistador para esta vaga. Faz-me 1 pergunta realista de cada vez (começa por ‘Fale-me um pouco de si’). Após cada resposta minha, avalia a clareza de 1 a 10 e mostra como melhorar usando o método STAR (Situação, Tarefa, Ação, Resultado)."'
          }
        },
        {
          title: { en: 'Prepare 3 smart questions to ask the interviewer', pt: 'Prepare 3 perguntas inteligentes para fazer ao entrevistador' },
          text: {
            en: 'Ask AI: "Give me 3 thoughtful questions I can ask at the end of this interview that show genuine interest in the team’s goals for the first 90 days."',
            pt: 'Peça à IA: "Dá-me 3 perguntas inteligentes para fazer no fim da entrevista que mostrem interesse genuíno nos objetivos da equipa para os primeiros 90 dias."'
          }
        }
      ],
      checklist: [
        { en: 'I tailored my CV summary and cover letter to the specific job ad using truthful examples.', pt: 'Adaptei o resumo do currículo e a carta ao anúncio específico usando exemplos verdadeiros.' },
        { en: 'I rehearsed at least 5 realistic interview questions out loud with AI feedback.', pt: 'Ensaiei pelo menos 5 perguntas realistas de entrevista em voz alta com feedback da IA.' },
        { en: 'I have 2–3 smart questions ready to ask the interviewer at the end.', pt: 'Tenho 2 a 3 perguntas inteligentes preparadas para fazer no final da entrevista.' }
      ]
    },
    {
      id: 'turn-voice-notes-meetings-into-actions',
      cat: 'ai_simple',
      badge: 'Creator',
      readMin: 5,
      title: {
        en: 'Turn Messy Voice Notes, Meetings & Study Notes into Clear Action Plans',
        pt: 'Transformar Notas de Voz, Reuniões e Apontamentos em Planos Claros'
      },
      summary: {
        en: 'Got chaotic bullet points from a work meeting, class lecture, or a 3-minute brain-dump voice note? Turn raw mess into clean decisions, deadlines, and flashcards in 15 seconds.',
        pt: 'Tem apontamentos caóticos de uma reunião, aula ou uma nota de voz de 3 minutos? Transforme o caos em decisões limpas, prazos e cartões de estudo em 15 segundos.'
      },
      devilTrap: {
        en: 'Writing pages of unstructured notes during a meeting or lecture—and never looking at them again because finding the actual action items takes too long.',
        pt: 'Escrever páginas de notas desorganizadas numa reunião ou aula — e nunca mais olhar para elas porque demora demasiado tempo a encontrar o que há realmente para fazer.'
      },
      angelTruth: {
        en: 'Structuring messy human thoughts into clean tables, action lists, and study questions is literally what AI does best—with near-zero risk of hallucination since YOU supply the source text.',
        pt: 'Estruturar pensamentos soltos em tabelas limpas, listas de tarefas e perguntas de estudo é literalmente o que a IA faz melhor — com risco quase zero de erro porque a fonte é o SEU texto.'
      },
      miaRule: {
        en: 'Talk freely or jot messy notes first; let AI organize them into Decisions + Next Actions + Owners.',
        pt: 'Fale à vontade ou aponte sem filtro primeiro; deixe a IA organizar em Decisões + Próximas Ações + Prazos.'
      },
      steps: [
        {
          title: { en: 'Use the "Brain Dump" voice-to-plan trick', pt: 'Use o truque de "Nota de Voz → Plano do Dia"' },
          text: {
            en: 'Tap the microphone icon on your phone keyboard (or inside ChatGPT/Gemini) and ramble for 60 seconds about everything on your mind. Then add: "Organize this brain dump into: (1) Top 3 Must-Do Today, (2) Can Wait This Week, (3) Quick 2-Minute Tasks."',
            pt: 'Toque no microfone do teclado do telemóvel (ou no ChatGPT/Gemini) e fale livremente 60 segundos sobre tudo o que tem na cabeça. Depois junte: "Organiza isto em: (1) Top 3 Obrigatório Hoje, (2) Pode Esperar Esta Semana, (3) Tarefas Rápidas de 2 Minutos."'
          }
        },
        {
          title: { en: 'Turn meeting notes into a crisp follow-up email', pt: 'Transforme notas de reunião num email de resumo impecável' },
          text: {
            en: 'Paste your rough notes (remove confidential client info) and prompt: "Turn these notes into a clean meeting recap with 3 sections: Key Decisions, Action Items (Who + What + Deadline), and Open Questions."',
            pt: 'Cole as notas soltas (sem dados confidenciais) e peça: "Transforma estas notas num resumo de reunião com 3 secções: Decisões Principais, Ações a Tomar (Quem + O Quê + Prazo) e Questões em Aberto."'
          }
        },
        {
          title: { en: 'Convert study notes into active recall flashcards', pt: 'Converta apontamentos de estudo em perguntas de revisão' },
          text: {
            en: 'Students & lifelong learners: paste a chapter summary and ask: "Create 10 Q&A study flashcards and 3 real-world examples to test if I truly understand this topic."',
            pt: 'Para estudantes e autodidatas: cole o resumo de um capítulo e peça: "Cria 10 cartões de Pergunta e Resposta e 3 exemplos práticos para testar se percebi mesmo este tema."'
          }
        },
        {
          title: { en: 'Always check privacy before recording others', pt: 'Respeite sempre a privacidade antes de gravar outras pessoas' },
          text: {
            en: 'Never record a meeting or phone call without everyone’s clear permission. When in doubt, jot short manual keywords and let AI expand only your own notes.',
            pt: 'Nunca grave uma reunião ou chamada sem autorização clara de todos os participantes. Na dúvida, escreva palavras-chave rápidas e deixe a IA organizar apenas os seus apontamentos.'
          }
        }
      ],
      checklist: [
        { en: 'I tried turning a messy 60-second voice note into a prioritized task list.', pt: 'Experimentei transformar uma nota de voz de 60 segundos numa lista de tarefas priorizada.' },
        { en: 'I use the Decisions + Action Items + Deadlines format for meeting recaps.', pt: 'Uso o formato Decisões + Ações + Prazos nos resumos de reuniões.' },
        { en: 'I remove confidential names/data and ask permission before recording anyone.', pt: 'Retiro dados confidenciais e peço sempre autorização antes de gravar alguém.' }
      ]
    },

    /* =====================================================================
       4. FREE CREATOR TOOLS MASTERY (8 TUTORIALS)
    ===================================================================== */
    {
      id: 'pro-logos-carousels-free',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 5,
      title: {
        en: 'Designing Clean Logos & Social Carousels Free in Your Browser',
        pt: 'Criar Logótipos Limpos e Carrosséis Sociais Grátis no Navegador'
      },
      summary: {
        en: 'You do not need expensive monthly design subscriptions to look professional. Learn the 2-font, 2-color design system using Mia’s free browser apps.',
        pt: 'Não precisa de subscrições mensais caras de design para ter um visual profissional. Aprenda o sistema de 2 fontes e 2 cores com as apps grátis da Mia.'
      },
      devilTrap: {
        en: 'Cramming 5 different fonts, neon clashing colors, and tiny paragraphs onto one Instagram slide—making people scroll right past.',
        pt: 'Encher um slide de Instagram com 5 tipos de letra diferentes, cores berrantes e parágrafos minúsculos — fazendo as pessoas passar logo à frente.'
      },
      angelTruth: {
        en: 'Great design is mostly generous empty space, strong contrast, and ONE clear idea per slide. Simple beats cluttered every single time.',
        pt: 'Um bom design é sobretudo espaço livre generoso, forte contraste e UMA ideia clara por slide. O simples vence sempre o confuso.'
      },
      miaRule: {
        en: 'Stick to 1 bold headline font, 1 clean body font, 1 background color, and 1 accent color across your whole brand.',
        pt: 'Mantenha 1 fonte forte para títulos, 1 fonte limpa para texto, 1 cor de fundo e 1 cor de destaque em toda a sua marca.'
      },
      steps: [
        {
          title: { en: 'Pick a simple 2-color palette', pt: 'Escolha uma paleta simples de 2 cores' },
          text: {
            en: 'Choose one high-contrast base (like deep navy `#0b1121` or crisp white `#ffffff`) and one signature accent (like cyan `#38bdf8` or warm amber `#fbbf24`). Save those exact hex codes.',
            pt: 'Escolha uma base de alto contraste (como azul escuro `#0b1121` ou branco `#ffffff`) e uma cor de destaque (como ciano `#38bdf8` ou âmbar `#fbbf24`). Guarde esses códigos.'
          }
        },
        {
          title: { en: 'Build a clean icon + wordmark logo', pt: 'Crie um logótipo limpo (ícone + nome)' },
          text: {
            en: 'Open Mia’s Free Apps (`apps.html`) and launch the Logo / Badge or Thumbnail Studio. Keep your logo readable even when shrunk to a tiny 32px profile circle.',
            pt: 'Abra as Apps Grátis da Mia (`apps.html`) e use o estúdio de design. Garanta que o logótipo continua legível mesmo reduzido a um círculo de perfil de 32px.'
          }
        },
        {
          title: { en: 'Structure a 5-slide Social Carousel', pt: 'Estruture um Carrossel Social de 5 slides' },
          text: {
            en: 'Slide 1: Big bold hook question. Slides 2–4: One quick tip per slide (max 25 words each!). Slide 5: Clear takeaway + "Save this post for later".',
            pt: 'Slide 1: Pergunta forte em letras grandes. Slides 2–4: Uma dica rápida por slide (máximo 25 palavras!). Slide 5: Resumo claro + "Guarda esta publicação".'
          }
        },
        {
          title: { en: 'Export at crisp PNG resolution', pt: 'Exporte em PNG nítido' },
          text: {
            en: 'Always export logos with a transparent PNG background and carousels at 1080×1350px (4:5 portrait) so they look razor-sharp on mobile screens.',
            pt: 'Exporte sempre logótipos em PNG transparente e carrosséis em 1080×1350px (retrato 4:5) para ficarem nítidos em qualquer telemóvel.'
          }
        }
      ],
      checklist: [
        { en: 'My brand uses at most 2 fonts and 2 main colors consistently.', pt: 'A minha marca usa no máximo 2 tipos de letra e 2 cores principais de forma consistente.' },
        { en: 'Each carousel slide has 1 clear idea and plenty of breathing room.', pt: 'Cada slide de carrossel tem 1 ideia clara e bastante espaço livre.' },
        { en: 'My logo is still easy to read at tiny profile-picture size.', pt: 'O meu logótipo continua fácil de ler em tamanho pequeno de foto de perfil.' }
      ]
    },
    {
      id: 'standout-cvs-invoices',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 5,
      title: {
        en: 'Building Standout CVs & Clean Client Invoices (Free PDFs)',
        pt: 'Fazer Currículos de Destaque e Faturas de Clientes Limpas (PDF Grátis)'
      },
      summary: {
        en: 'Whether you are applying for a job or billing a freelance client, clean 1-page PDF formatting builds instant trust. Here is how to build both free.',
        pt: 'Quer esteja a candidatar-se a um emprego ou a enviar um orçamento/fatura a um cliente, um PDF limpo de 1 página cria confiança imediata.'
      },
      devilTrap: {
        en: 'Sending a messy Word `.docx` file whose layout breaks on the recruiter’s computer—or forgetting payment deadlines and IBAN details on a client quote.',
        pt: 'Enviar um ficheiro Word `.docx` desformatado que se desmonta no computador do recrutador — ou esquecer prazos de pagamento e IBAN num orçamento.'
      },
      angelTruth: {
        en: 'Recruiters scan a CV in 7 seconds. Clean headings, clear dates, and exporting to PDF puts you ahead of 80% of applicants immediately.',
        pt: 'Os recrutadores olham para um currículo durante 7 segundos. Títulos claros, datas organizadas e exportar em PDF coloca-o logo à frente de 80% dos candidatos.'
      },
      miaRule: {
        en: 'Always send CVs and client quotes as a cleanly named PDF—like `Maria-Silva-CV-2026.pdf`—never `Document1_final.docx`.',
        pt: 'Envie sempre currículos e orçamentos em PDF com nome limpo — como `Maria-Silva-CV-2026.pdf` — nunca `Documento1_final.docx`.'
      },
      steps: [
        {
          title: { en: 'Keep your CV focused on 1–2 crisp pages', pt: 'Mantenha o currículo focado em 1 a 2 páginas limpas' },
          text: {
            en: 'Put your name, role, phone, email, and city at the top. Follow with a 2-sentence summary, then Reverse-Chronological Experience (newest first) with 3 concrete results per role.',
            pt: 'Coloque o nome, função, telefone, email e cidade no topo. Siga com um resumo de 2 frases e depois Experiência (da mais recente para a mais antiga) com 3 resultados concretos por função.'
          }
        },
        {
          title: { en: 'Use our free browser CV & Invoice builders', pt: 'Use os nossos criadores grátis de CV e Faturas no navegador' },
          text: {
            en: 'Open `apps.html` to access Mia’s free browser utilities—they run 100% locally on your device so your personal info never gets uploaded to third-party servers.',
            pt: 'Abra `apps.html` para aceder às ferramentas grátis da Mia — correm 100% localmente no seu dispositivo, sem enviar os seus dados pessoais para servidores externos.'
          }
        },
        {
          title: { en: 'Include the 6 must-haves on every client invoice/quote', pt: 'Inclua os 6 elementos obrigatórios em cada orçamento/fatura' },
          text: {
            en: 'Always include: (1) Document number & date, (2) Your name/NIF, (3) Client name/NIF, (4) Itemized services & prices, (5) VAT/IVA note, and (6) Clear payment due date + IBAN. (In Portugal, always issue official tax receipts via Portal das Finanças / certified software.)',
            pt: 'Inclua sempre: (1) Número e data, (2) O seu nome/NIF, (3) Nome/NIF do cliente, (4) Serviços discriminados, (5) Nota de IVA e (6) Prazo de pagamento + IBAN. (Em Portugal, emita sempre o recibo fiscal oficial no Portal das Finanças / software certificado.)'
          }
        },
        {
          title: { en: 'Test your PDF on a phone before sending', pt: 'Teste o PDF no telemóvel antes de enviar' },
          text: {
            en: 'Open the exported PDF on your phone to confirm margins are not cut off and links/emails are clickable.',
            pt: 'Abra o PDF exportado no telemóvel para confirmar que as margens não estão cortadas e que tudo está bem legível.'
          }
        }
      ],
      checklist: [
        { en: 'My CV is exported as a clean PDF with my name in the filename.', pt: 'O meu currículo está exportado em PDF limpo com o meu nome no ficheiro.' },
        { en: 'Every freelance quote lists clear scope, total price, and payment due date.', pt: 'Cada orçamento freelance indica claramente o âmbito, preço total e prazo de pagamento.' },
        { en: 'I previewed the final PDF to verify there are no typos or cut-off margins.', pt: 'Revi o PDF final para garantir que não há gralhas nem margens cortadas.' }
      ]
    },
    {
      id: 'qr-codes-link-in-bio',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 4,
      title: {
        en: 'Creating Free QR Codes & Link-in-Bio Pages (Zero Subscriptions)',
        pt: 'Criar Códigos QR Grátis e Páginas Link-in-Bio (Sem Subscrições)'
      },
      summary: {
        en: 'Beware "free" QR code websites that turn off your printed flyer QR code after 14 days unless you pay €29/month! Learn how static QR codes work forever.',
        pt: 'Cuidado com sites de códigos QR "grátis" que desativam o QR do seu folheto impresso ao fim de 14 dias se não pagar 29 €/mês! Saiba como criar QRs estáticos para sempre.'
      },
      devilTrap: {
        en: 'Printing 500 business cards or café menus with a "dynamic trial" QR code from a paid service—only for it to expire two weeks later.',
        pt: 'Imprimir 500 cartões de visita ou ementas de café com um código QR "dinâmico de teste" — que deixa de funcionar duas semanas depois.'
      },
      angelTruth: {
        en: 'A true Static QR code encodes your exact URL directly inside the black-and-white squares. It requires no server, no account, and NEVER expires.',
        pt: 'Um código QR Estático verdadeiro guarda o seu endereço diretamente nos quadrados preto e branco. Não precisa de servidor, não precisa de conta e NUNCA expira.'
      },
      miaRule: {
        en: 'Always generate Static QR codes locally in your browser and test-scan them with two phones before printing anything.',
        pt: 'Gere sempre códigos QR Estáticos localmente no navegador e teste com dois telemóveis antes de imprimir.'
      },
      steps: [
        {
          title: { en: 'Generate a permanent Static QR code', pt: 'Gere um código QR Estático permanente' },
          text: {
            en: 'Use Mia’s Free QR Studio inside `apps.html`. Paste your full link starting with `https://` (like your website, Google Maps review link, or menu PDF) and download a high-res PNG or SVG.',
            pt: 'Use o estúdio QR Grátis da Mia em `apps.html`. Cole o seu link completo começando por `https://` (site, link de avaliações Google Maps ou ementa) e descarregue em PNG ou SVG.'
          }
        },
        {
          title: { en: 'Follow the Contrast & Quiet Zone rule', pt: 'Respeite o Contraste e a Margem Branca' },
          text: {
            en: 'Always keep a dark QR pattern on a light background with a clean white border around it. Low-contrast pastel QR codes fail to scan in dim cafés.',
            pt: 'Mantenha sempre o padrão escuro sobre fundo claro com uma margem branca limpa à volta. QRs em cores claras falham em cafés com pouca luz.'
          }
        },
        {
          title: { en: 'Create a clean Link-in-Bio hub', pt: 'Crie uma página limpa de Link-in-Bio' },
          text: {
            en: 'Group your 3–5 most important links (Website, WhatsApp Business, Instagram, YouTube, Location) on one fast mobile page—no clutter, just big thumb-friendly buttons.',
            pt: 'Reúna os seus 3 a 5 links principais (Site, WhatsApp Business, Instagram, YouTube, Localização) numa página móvel rápida com botões grandes fáceis de tocar.'
          }
        },
        {
          title: { en: 'Test on both iPhone and Android cameras', pt: 'Teste nas câmaras de iPhone e Android' },
          text: {
            en: 'Print one test sheet at real size and scan it from arm’s length. Confirm the exact destination URL pops up cleanly before printing in bulk.',
            pt: 'Imprima uma folha de teste no tamanho real e aponte a câmara a um braço de distância. Confirme que abre o endereço exato antes de imprimir em quantidade.'
          }
        }
      ],
      checklist: [
        { en: 'My QR code is a true Static QR code that will never expire.', pt: 'O meu código QR é um QR Estático verdadeiro que nunca vai expirar.' },
        { en: 'It has strong dark-on-light contrast and a clean white border.', pt: 'Tem contraste forte (escuro sobre claro) e uma margem branca limpa.' },
        { en: 'I scanned the QR code with a real phone camera before printing.', pt: 'Testei o código QR com a câmara de um telemóvel real antes de imprimir.' }
      ]
    },
    {
      id: 'audio-visualizers-obs-setup',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 6,
      title: {
        en: 'Free Audio Visualizers & Clean OBS Stream Setups',
        pt: 'Visualizadores de Áudio Grátis e Setup Limpo no OBS Studio'
      },
      summary: {
        en: 'Want to record tutorials, stream on YouTube/Twitch, or turn music into hypnotic audio-reactive videos for €0? Here is the exact clean OBS workflow.',
        pt: 'Quer gravar tutoriais, fazer diretos no YouTube/Twitch ou transformar música em vídeos reativos ao áudio por 0 €? Eis o fluxo limpo no OBS Studio.'
      },
      devilTrap: {
        en: 'Spending €500 on cameras and plugins before fixing your microphone audio—or overloading OBS with 12 heavy animated widgets that make your stream lag.',
        pt: 'Gastar 500 € em câmaras e plugins antes de melhorar o áudio do microfone — ou sobrecarregar o OBS com 12 widgets pesados que deixam o direto aos soluços.'
      },
      angelTruth: {
        en: 'Viewers forgive an average webcam, but they leave immediately if audio echoes or clips. OBS Studio (100% free) + 3 built-in audio filters = broadcast quality.',
        pt: 'O público perdoa uma webcam simples, mas sai logo se o som tiver eco ou distorção. O OBS Studio (100% grátis) + 3 filtros de áudio = qualidade profissional.'
      },
      miaRule: {
        en: 'Great audio + clean 1080p layout beats flashy laggy overlays every time.',
        pt: 'Áudio limpo + layout 1080p organizado vence sempre ecrãs cheios de efeitos lentos.'
      },
      steps: [
        {
          title: { en: 'Run OBS Auto-Configuration Wizard', pt: 'Use o Assistente de Configuração Automática do OBS' },
          text: {
            en: 'Download OBS Studio from the official `obsproject.com`. Open Tools > Auto-Configuration Wizard and let OBS match your exact internet upload speed and graphics card automatically.',
            pt: 'Descarregue o OBS Studio do site oficial `obsproject.com`. Abra Ferramentas > Assistente de Configuração Automática para o OBS ajustar tudo à sua internet e placa gráfica.'
          }
        },
        {
          title: { en: 'Add the 3 Free Magic Mic Filters', pt: 'Adicione os 3 Filtros Mágicos Grátis ao Microfone' },
          text: {
            en: 'Click the gear icon next to your Mic in OBS > Filters > add: (1) Noise Suppression (RNNoise) to erase fan hum, (2) Compressor (3:1 ratio) so loud laughs do not blast ears, and (3) Limiter (-3 dB) to prevent distortion.',
            pt: 'Clique na roda dentada do Microfone no OBS > Filtros > adicione: (1) Supressão de Ruído (RNNoise) para apagar ruído de ventoinhas, (2) Compressor (3:1) e (3) Limitador (-3 dB) para evitar distorção.'
          }
        },
        {
          title: { en: 'Add a Browser Audio Visualizer', pt: 'Adicione um Visualizador de Áudio no Navegador' },
          text: {
            en: 'Open Mia’s free Audio Visualizer inside `apps.html` to create smooth reactive waveforms for lo-fi beats, podcasts, or music videos—export or capture it right inside an OBS Window/Browser Source.',
            pt: 'Abra o Visualizador de Áudio grátis da Mia em `apps.html` para criar ondas reativas suaves para lo-fi, podcasts ou vídeos de música — capture diretamente no OBS.'
          }
        },
        {
          title: { en: 'Do a 30-second private test recording', pt: 'Faça uma gravação de teste privada de 30 segundos' },
          text: {
            en: 'Always hit "Start Recording" for 30 seconds, speak at normal volume, and listen back with headphones before going live. Check that your voice sits clearly above background music.',
            pt: 'Carregue sempre em "Iniciar Gravação" durante 30 segundos, fale normalmente e ouça com auscultadores antes de entrar em direto. Confirme que a voz se destaca acima da música.'
          }
        }
      ],
      checklist: [
        { en: 'I downloaded OBS Studio from the official obsproject.com site.', pt: 'Descarreguei o OBS Studio do site oficial obsproject.com.' },
        { en: 'I added Noise Suppression, Compressor, and Limiter filters to my microphone.', pt: 'Adicionei os filtros Supressão de Ruído, Compressor e Limitador ao microfone.' },
        { en: 'I ran a 30-second test recording and checked audio levels on headphones.', pt: 'Fiz uma gravação de teste de 30 segundos e confirmei o volume com auscultadores.' }
      ]
    },
    {
      id: 'edit-merge-sign-pdfs-free',
      cat: 'creator_tools',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Edit, Merge, Compress & Sign PDFs for Free Without Subscriptions',
        pt: 'Editar, Juntar, Comprimir e Assinar PDFs Grátis Sem Subscrições'
      },
      summary: {
        en: 'Stop paying €24/month just to combine two PDF pages, shrink a file under 5 MB, or sign a contract. Use these 100% free, safe built-in and local tools instead.',
        pt: 'Deixe de pagar 24 €/mês só para juntar duas páginas PDF, reduzir um ficheiro abaixo de 5 MB ou assinar um contrato. Use estas ferramentas grátis e seguras.'
      },
      devilTrap: {
        en: 'Uploading your passport, tax return, or bank contract to random "Free PDF" Google Ad websites that steal your data or trap you in a €19.99/week trial at download.',
        pt: 'Carregar o cartão de cidadão, declaração de IRS ou contrato bancário em sites aleatórios de "PDF Grátis" que guardam os dados ou cobram 19,99 €/semana na hora de descarregar.'
      },
      angelTruth: {
        en: 'Your computer and phone ALREADY include free PDF signing and printing, and open-source tools like PDF24 (offline desktop) or Stirling-PDF handle merging and compressing with zero fees.',
        pt: 'O seu computador e telemóvel JÁ incluem assinatura e criação de PDFs grátis, e ferramentas como o PDF24 (offline no PC) ou Pré-visualização (Mac) juntam e comprimem sem pagar um cêntimo.'
      },
      miaRule: {
        en: 'For sensitive IDs and tax PDFs, ALWAYS use offline tools on your device (Mac Preview, Edge/Adobe Reader Free, or PDF24 Creator)—never upload private documents to random websites.',
        pt: 'Para documentos sensíveis (CC, IRS, contratos), use SEMPRE ferramentas offline no seu dispositivo (Pré-visualização no Mac, PDF24 Creator no Windows ou Chave Móvel Digital) — nunca carregue em sites desconhecidos.'
      },
      steps: [
        {
          title: { en: 'Sign any PDF free in 30 seconds (no printer needed)', pt: 'Assine qualquer PDF grátis em 30 segundos (sem impressora)' },
          text: {
            en: 'On Mac: open the PDF in built-in Preview > Markup pen icon > Sign. On Windows: open the PDF in free Adobe Acrobat Reader or Microsoft Edge > Draw tool. In Portugal, for legally binding official signatures, use the free official `Autenticação.gov` app with Chave Móvel Digital!',
            pt: 'No Mac: abra o PDF na Pré-visualização > ícone Marcador > Assinar. No Windows: abra no Adobe Reader gratuito ou Microsoft Edge > Desenhar. Em Portugal, para assinatura legal oficial, use a app gratuita `Autenticação.gov` com Chave Móvel Digital!'
          }
        },
        {
          title: { en: 'Merge, split, and compress PDFs offline on Windows', pt: 'Junte, separe e comprima PDFs offline no Windows' },
          text: {
            en: 'Install `PDF24 Creator` (100% free, zero watermarks, works completely offline on your PC). Drag multiple PDFs in, reorder pages visually, compress huge 20 MB scans down to 2 MB, and save.',
            pt: 'Instale o `PDF24 Creator` (100% grátis, sem marca de água, funciona totalmente offline no PC). Arraste vários PDFs, reordene páginas, comprima ficheiros de 20 MB para 2 MB e guarde.'
          }
        },
        {
          title: { en: 'Merge PDFs in 10 seconds on Mac (zero installs)', pt: 'Junte PDFs em 10 segundos no Mac (sem instalar nada)' },
          text: {
            en: 'Open the first PDF in Preview, click View > Thumbnails, and simply drag the second PDF file onto the thumbnail sidebar. Press `Cmd + S`—done!',
            pt: 'Abra o primeiro PDF na Pré-visualização, clique em Visualização > Miniaturas e arraste o segundo PDF para a barra lateral. Prima `Cmd + S` — pronto!'
          }
        },
        {
          title: { en: 'Scan paper documents straight to crisp PDF with your phone', pt: 'Digitalize papéis diretamente para PDF nítido com o telemóvel' },
          text: {
            en: 'iPhone: open built-in Notes app > Camera icon > "Scan Documents". Android: open Google Drive app > `+` > "Scan". Zero paid scanner apps needed!',
            pt: 'iPhone: abra a app Notas > ícone Câmara > "Digitalizar documentos". Android: abra o Google Drive > `+` > "Digitalizar". Zero apps pagas de scanner!'
          }
        }
      ],
      checklist: [
        { en: 'I know how to sign a PDF on my device without printing and scanning.', pt: 'Sei assinar um PDF no meu dispositivo sem precisar de imprimir e digitalizar.' },
        { en: 'I use offline tools (PDF24 / Mac Preview / Autenticação.gov) for sensitive documents.', pt: 'Uso ferramentas offline (PDF24 / Pré-visualização / Autenticação.gov) para documentos sensíveis.' },
        { en: 'I know how to scan paper receipts directly to PDF using built-in phone apps.', pt: 'Sei digitalizar papéis diretamente para PDF com as apps já incluídas no telemóvel.' }
      ]
    },
    {
      id: 'free-software-map-zero-subs',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 6,
      title: {
        en: 'Ditch Expensive Subscriptions: Complete 100% Free Software Map',
        pt: 'Adeus Subscrições Caras: Mapa Completo de Software 100% Grátis'
      },
      summary: {
        en: 'Paying €60+/month for Office, Photoshop, Premiere, and PDF editors? Here is the trusted, virus-free, 100% free alternative map used by pros worldwide.',
        pt: 'Paga mais de 60 €/mês por Office, Photoshop, Premiere e editores PDF? Eis o mapa de alternativas 100% gratuitas, seguras e sem vírus usadas por profissionais em todo o mundo.'
      },
      devilTrap: {
        en: 'Downloading "cracked" pirated software from shady sites—which is the #1 way people infect their PCs with password-stealing malware—or paying €700/year for tools you barely use.',
        pt: 'Descarregar programas "pirateados / cracked" de sites duvidosos — a forma n.º 1 de apanhar vírus que roubam contas — ou pagar 700 €/ano por programas que quase não usa.'
      },
      angelTruth: {
        en: 'Today’s free and open-source software is astonishingly powerful: Hollywood movies are color-graded in free DaVinci Resolve, and browser-based Photopea opens real `.PSD` files instantly.',
        pt: 'O software gratuito e open-source atual é impressionante: filmes de cinema são editados no DaVinci Resolve gratuito e o Photopea abre ficheiros `.PSD` diretamente no navegador.'
      },
      miaRule: {
        en: 'Never pirate software and never pay a monthly tax until you have outgrown the world-class free alternative.',
        pt: 'Nunca instale software pirateado e nunca pague mensalidades sem antes experimentar a alternativa gratuita de topo.'
      },
      steps: [
        {
          title: { en: 'Office & Documents (Replace Microsoft 365)', pt: 'Escritório e Documentos (Substituir Microsoft 365)' },
          text: {
            en: 'Use `LibreOffice` (100% free offline desktop suite for Word/Excel/PowerPoint files) or `Google Docs / Sheets / Slides` (free in any browser with real-time collaboration).',
            pt: 'Use o `LibreOffice` (suite gratuita offline para ficheiros Word/Excel/PowerPoint) ou o `Google Docs / Sheets / Slides` (grátis no navegador com colaboração em tempo real).'
          }
        },
        {
          title: { en: 'Photo & Graphic Design (Replace Photoshop & Illustrator)', pt: 'Foto e Design Gráfico (Substituir Photoshop e Illustrator)' },
          text: {
            en: 'Use `Photopea.com` (runs free in your browser, looks and works just like Photoshop), `GIMP` or `Krita` (offline painting/retouching), and `Inkscape` (free vector logos & SVGs).',
            pt: 'Use o `Photopea.com` (corre grátis no navegador, igual ao Photoshop), `GIMP` ou `Krita` (edição e pintura offline) e `Inkscape` (logótipos vetoriais e SVGs grátis).'
          }
        },
        {
          title: { en: 'Video, Audio & Screen Recording (Replace Premiere & Audition)', pt: 'Vídeo, Áudio e Gravação de Ecrã (Substituir Premiere e Audition)' },
          text: {
            en: 'Video editing: `DaVinci Resolve` (pro-grade free version) or `Shotcut` (lightweight for older PCs). Audio editing: `Audacity` (100% free). Screen recording & streaming: `OBS Studio`.',
            pt: 'Edição de vídeo: `DaVinci Resolve` (versão gratuita profissional) ou `Shotcut` (leve para PCs mais antigos). Edição de áudio: `Audacity`. Gravação de ecrã e diretos: `OBS Studio`.'
          }
        },
        {
          title: { en: 'Everyday Utilities (Video player, Zip, PDF, Notes)', pt: 'Utilitários do Dia a Dia (Vídeo, Zip, PDF, Notas)' },
          text: {
            en: 'Media player that plays everything: `VLC`. File compression: `7-Zip`. PDF toolkit: `PDF24`. Private Markdown notes: `Obsidian`. Always download ONLY from each project’s official website.',
            pt: 'Leitor de vídeo que abre tudo: `VLC`. Comprimir ficheiros: `7-Zip`. PDFs: `PDF24`. Notas privadas: `Obsidian`. Descarregue SEMPRE apenas dos sites oficiais de cada projeto.'
          }
        }
      ],
      checklist: [
        { en: 'I bookmarked at least 2 free alternatives to replace paid subscriptions I use.', pt: 'Guardei pelo menos 2 alternativas gratuitas para substituir subscrições pagas.' },
        { en: 'I only download free software from the official project website (never ad links or cracks).', pt: 'Descarrego software gratuito apenas do site oficial (nunca de anúncios ou cracks).' },
        { en: 'I calculated how much money I can save per year by switching.', pt: 'Calculei quanto dinheiro consigo poupar por ano ao fazer a troca.' }
      ]
    },
    {
      id: 'remove-backgrounds-edit-photos-free',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 4,
      title: {
        en: 'Remove Backgrounds, Upscale & Retouch Photos Free in Your Browser',
        pt: 'Remover Fundos, Melhorar e Retocar Fotos Grátis no Navegador'
      },
      summary: {
        en: 'Need a clean product photo for OLX/Vinted, a crisp LinkedIn portrait, or to erase a photobomber from a vacation shot? Do it free in seconds without paying for Photoshop.',
        pt: 'Precisa de uma foto limpa de produto para o OLX/Vinted, um retrato nítido para o LinkedIn ou apagar um estranho de uma foto de férias? Faça-o grátis em segundos sem pagar Photoshop.'
      },
      devilTrap: {
        en: 'Spending 10 minutes editing a photo on a "free" website, only to hit a paywall asking for €9.99 just to download the HD version without a giant watermark.',
        pt: 'Passar 10 minutos a editar uma foto num site "grátis" e, na hora de guardar, aparecer um bloqueio a pedir 9,99 € para descarregar sem marca de água gigante.'
      },
      angelTruth: {
        en: 'Your phone already has 1-tap subject cutout built in, and free tools like Photopea, Cleanup.pictures, and Upscayl (offline desktop) deliver clean, watermark-free exports.',
        pt: 'O seu telemóvel já recorta pessoas e objetos com 1 toque, e ferramentas gratuitas como Photopea, Cleanup.pictures e Upscayl (offline no PC) exportam resultados limpos sem marca de água.'
      },
      miaRule: {
        en: 'Start with great natural daylight when shooting, then use 1-click free cutout and cleanup tools for the final 10% polish.',
        pt: 'Comece com boa luz natural ao fotografar e use ferramentas gratuitas de recorte e limpeza apenas para o acabamento final.'
      },
      steps: [
        {
          title: { en: '1-Tap Background Removal built into iPhone & Android', pt: 'Remover fundos com 1 toque no iPhone e Android' },
          text: {
            en: 'On iPhone (iOS 16+): open any photo, press and hold the person or product for 1 second until it glows, then tap "Copy" or "Share > Save Image" (transparent PNG!). On Samsung/Pixel: press and hold the subject in Gallery or use Magic Editor.',
            pt: 'No iPhone (iOS 16+): abra a foto, mantenha o dedo 1 segundo sobre a pessoa ou objeto até brilhar e toque em "Copiar" ou "Partilhar > Guardar imagem" (PNG transparente!). Em Samsung/Pixel: mantenha o dedo sobre o sujeito na Galeria.'
          }
        },
        {
          title: { en: 'Remove backgrounds & edit layers free on PC with Photopea', pt: 'Remover fundos e editar camadas grátis no PC com Photopea' },
          text: {
            en: 'Open `photopea.com` in your browser (runs locally in your tab!), drop your photo in, click `Select > Remove BG`, and export as PNG. You can also place a clean white or pastel background behind products.',
            pt: 'Abra `photopea.com` no navegador (corre localmente no seu separador!), arraste a foto, clique em `Select > Remove BG` e exporte em PNG. Pode também colocar um fundo branco limpo atrás de produtos.'
          }
        },
        {
          title: { en: 'Erase unwanted objects & sharpen blurry old family photos', pt: 'Apagar objetos indesejados e melhorar fotos antigas tremidas' },
          text: {
            en: 'To erase a trash bin or power line, use Photopea’s `Spot Healing Brush (J)`. To sharpen a low-resolution old family photo privately offline, download `Upscayl` (100% free open-source AI upscaler for Windows/Mac/Linux).',
            pt: 'Para apagar um caixote ou fio elétrico, use o `Pincel de Correção (J)` no Photopea. Para melhorar a nitidez de fotos antigas de família em privado (offline), instale o `Upscayl` (gratuito e open-source).'
          }
        },
        {
          title: { en: 'Resize & compress images before posting online', pt: 'Redimensionar e comprimir imagens antes de publicar' },
          text: {
            en: 'Use `squoosh.app` (free open-source browser tool by Google Chrome Labs) to shrink a heavy 6 MB photo down to a razor-sharp 250 KB `.webp` or `.jpg` that loads instantly on websites and emails.',
            pt: 'Use o `squoosh.app` (ferramenta gratuita no navegador) para reduzir uma foto pesada de 6 MB para 250 KB nítidos em `.webp` ou `.jpg` — ideal para sites e emails rápidos.'
          }
        }
      ],
      checklist: [
        { en: 'I know how to lift/cut out a subject in 1 tap on my phone or in Photopea.', pt: 'Sei recortar um objeto ou pessoa com 1 toque no telemóvel ou no Photopea.' },
        { en: 'I compress heavy photos with squoosh.app before uploading them to a website.', pt: 'Comprimo fotos pesadas com o squoosh.app antes de as carregar num site.' },
        { en: 'I keep a copy of the original unedited photo before making changes.', pt: 'Guardo sempre uma cópia da foto original antes de editar.' }
      ]
    },
    {
      id: 'clean-subtitles-short-videos-free',
      cat: 'creator_tools',
      badge: 'Creator',
      readMin: 5,
      title: {
        en: 'Add Clean Subtitles & Edit Short Videos Free (Zero Watermarks)',
        pt: 'Adicionar Legendas Limpas e Editar Vídeos Curtos Grátis (Sem Marca de Água)'
      },
      summary: {
        en: 'Over 70% of people watch Reels, TikToks, and YouTube Shorts with the sound muted. Learn a clean, fast, watermark-free workflow for sharp captions and crisp cuts.',
        pt: 'Mais de 70% das pessoas veem Reels, TikToks e YouTube Shorts sem som. Aprenda um fluxo rápido, limpo e sem marca de água para legendas nítidas e cortes dinâmicos.'
      },
      devilTrap: {
        en: 'Exporting a video with a giant editor watermark, placing subtitles right behind the TikTok/Reels description text at the bottom, or leaving 4 seconds of awkward silence at the start.',
        pt: 'Exportar vídeos com marca de água gigante, colocar legendas exatamente por trás dos botões no fundo do TikTok/Reels ou deixar 4 segundos de silêncio morto no início.'
      },
      angelTruth: {
        en: 'Tight pacing (cutting dead air) + high-contrast subtitles in the safe center-lower zone instantly makes a phone-recorded video feel professional and watchable.',
        pt: 'Ritmo ágil (cortar pausas mortas) + legendas de alto contraste na zona segura do ecrã transformam logo um vídeo gravado no telemóvel em conteúdo profissional.'
      },
      miaRule: {
        en: 'Cut the first awkward 2 seconds, keep captions 2–4 words per line inside the safe center zone, and always proofread auto-captions.',
        pt: 'Corte os primeiros 2 segundos parados, mantenha legendas curtas (2 a 4 palavras por linha) na zona segura e reveja sempre as legendas automáticas.'
      },
      steps: [
        {
          title: { en: 'Pick a clean watermark-free free editor', pt: 'Escolha um editor gratuito sem marca de água' },
          text: {
            en: 'On PC/Mac: `DaVinci Resolve` (free, zero watermarks, pro audio/color) or `Clipchamp` (built into Windows 11, free 1080p export). On Phone: `Edits` (Instagram’s free editor) or `VN Video Editor` (free, clean export—just delete the trailing title clip).',
            pt: 'No PC/Mac: `DaVinci Resolve` (grátis, sem marca de água) ou `Clipchamp` (incluído no Windows 11, exportação 1080p grátis). No Telemóvel: `VN Video Editor` (grátis e limpo — basta apagar o ecrã final de créditos).'
          }
        },
        {
          title: { en: 'Trim dead air first ("The J-Cut Rule")', pt: 'Corte as pausas mortas primeiro' },
          text: {
            en: 'Zoom into the audio waveform and cut out every "umm...", long pause, and the 2 seconds where you reach to tap Stop. Viewers decide in the first 3 seconds whether to keep watching.',
            pt: 'Faça zoom na onda de áudio e corte todos os "humm...", pausas longas e os 2 segundos finais a esticar a mão para parar a gravação. O público decide nos primeiros 3 segundos se continua a ver.'
          }
        },
        {
          title: { en: 'Generate & proofread clean high-contrast subtitles', pt: 'Gere e corrija legendas limpas de alto contraste' },
          text: {
            en: 'Use YouTube Studio’s free auto-captions (or Clipchamp/VN/Whisper offline) to generate `.srt` subtitles, then spend 60 seconds fixing names and Portuguese accents (`é, ç, ã`). Style captions white with a dark outline or semi-transparent box.',
            pt: 'Use legendas automáticas grátis (YouTube Studio, Clipchamp ou Whisper offline) para gerar `.srt`, depois gaste 60 segundos a corrigir nomes e acentos em português (`é, ç, ã`). Use texto branco com contorno escuro.'
          }
        },
        {
          title: { en: 'Respect the 9:16 Safe Zone', pt: 'Respeite a Zona Segura do formato vertical 9:16' },
          text: {
            en: 'Keep subtitles above the bottom 25% of the screen and away from the right-hand 15% edge so Like buttons, captions, and usernames never cover your words.',
            pt: 'Mantenha as legendas acima dos 25% inferiores do ecrã e longe dos 15% da borda direita para os botões de Gosto e descrições nunca taparem o texto.'
          }
        }
      ],
      checklist: [
        { en: 'I cut dead air at the very beginning and end of my clip.', pt: 'Cortei o silêncio morto no início e no fim do vídeo.' },
        { en: 'My subtitles sit inside the safe zone with strong contrast and verified spelling.', pt: 'As legendas estão na zona segura, com alto contraste e ortografia revista.' },
        { en: 'My exported 1080p video has zero editor watermarks.', pt: 'O vídeo exportado em 1080p não tem qualquer marca de água do editor.' }
      ]
    },

    /* =====================================================================
       5. HONEST DIGITAL SKILLS & SAVING MONEY (8 TUTORIALS)
    ===================================================================== */
    {
      id: 'audit-cancel-subscriptions',
      cat: 'digital_skills',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Auditing & Canceling Hidden Subscriptions (Save €300–€800/Year)',
        pt: 'Descobrir e Cancelar Subscrições Escondidas (Poupe 300 € a 800 €/Ano)'
      },
      summary: {
        en: 'Free 7-day trials quietly turn into €14.99/month charges for years. Follow this 15-minute audit across your bank, Apple, and Google accounts to keep your money.',
        pt: 'Testes gratuitos de 7 dias transformam-se em silêncio em cobranças de 14,99 €/mês durante anos. Siga esta auditoria de 15 minutos no banco, Apple e Google.'
      },
      devilTrap: {
        en: 'Deleting an app icon from your phone home screen and thinking that cancels the subscription—while Apple/Google keeps billing you every month!',
        pt: 'Apagar o ícone de uma app do ecrã do telemóvel a achar que isso cancela a subscrição — enquanto a Apple/Google continua a cobrar todos os meses!'
      },
      angelTruth: {
        en: 'Most households discover 2 to 5 forgotten subscriptions in their first 15-minute audit—an instant, risk-free raise you give yourself today.',
        pt: 'A maioria das famílias descobre 2 a 5 subscrições esquecidas na primeira auditoria de 15 minutos — um aumento imediato e sem risco que dá a si próprio hoje.'
      },
      miaRule: {
        en: 'Whenever you start a "free trial", cancel it 2 minutes later—you still keep the full free trial days, with zero surprise billing.',
        pt: 'Sempre que começar um "teste gratuito", cancele-o 2 minutos depois — mantém na mesma todos os dias grátis, sem risco de cobrança surpresa.'
      },
      steps: [
        {
          title: { en: 'Check Apple App Store & Google Play Subscriptions', pt: 'Verifique as Subscrições na Apple App Store e Google Play' },
          text: {
            en: 'On iPhone: Settings > tap your Name > Subscriptions. On Android: Open Google Play Store > tap your profile photo > Payments & subscriptions > Subscriptions. Cancel anything you have not used in 30 days.',
            pt: 'No iPhone: Definições > toque no seu Nome > Subscrições. No Android: abra a Google Play Store > foto de perfil > Pagamentos e subscrições > Subscrições. Cancele tudo o que não usa há 30 dias.'
          }
        },
        {
          title: { en: 'Scan the last 90 days of your bank & PayPal statements', pt: 'Reveja os últimos 90 dias do extrato bancário e PayPal' },
          text: {
            en: 'Look specifically for repeating small amounts (€2.99, €7.99, €11.99) and annual renewals (antivirus, cloud storage, streaming, gyms). Also check PayPal > Settings > Automatic Payments.',
            pt: 'Procure especialmente valores pequenos repetidos (2,99 €, 7,99 €, 11,99 €) e renovações anuais (antivírus, nuvem, streaming, ginásios). Veja também PayPal > Definições > Pagamentos automáticos.'
          }
        },
        {
          title: { en: 'Rotate streaming services instead of paying all at once', pt: 'Alterne serviços de streaming em vez de pagar todos ao mesmo tempo' },
          text: {
            en: 'You can only watch one show at a time. Keep 1 streaming service per month (e.g., Netflix in March, Disney+ in April) and save €25–€40 every single month effortlessly.',
            pt: 'Só consegue ver uma série de cada vez. Mantenha apenas 1 serviço de streaming por mês (ex.: Netflix em março, Disney+ em abril) e poupe 25 € a 40 € todos os meses sem esforço.'
          }
        },
        {
          title: { en: 'Call your telecom/internet provider once a year', pt: 'Ligue à sua operadora de internet/telemóvel uma vez por ano' },
          text: {
            en: 'Check when your loyalty contract ("fidelização") ends. Calling retention or comparing newer plans often drops your monthly bill by €10–€20 for faster speed.',
            pt: 'Confirme quando termina a sua fidelização. Ligar para a linha de retenção ou comparar tarifários atuais reduz muitas vezes a fatura em 10 € a 20 € por mês.'
          }
        }
      ],
      checklist: [
        { en: 'I checked my Apple/Google Play Subscriptions list and canceled unused apps.', pt: 'Verifiquei a lista de Subscrições na Apple/Google Play e cancelei apps sem uso.' },
        { en: 'I reviewed my last 90 days of bank/PayPal statements for repeating charges.', pt: 'Revi os últimos 90 dias de extratos bancários e PayPal à procura de cobranças repetidas.' },
        { en: 'I set a calendar reminder 2 days before any annual renewal.', pt: 'Coloquei um lembrete no calendário 2 dias antes de qualquer renovação anual.' }
      ]
    },
    {
      id: 'one-page-local-website',
      cat: 'digital_skills',
      badge: 'Creator',
      readMin: 6,
      title: {
        en: 'Building a Clean 1-Page Website for a Local Business (Free Hosting)',
        pt: 'Criar um Site Limpo de 1 Página para um Negócio Local (Alojamento Grátis)'
      },
      summary: {
        en: 'A local barber, bakery, plumber, or tutor does not need a €2,000 complex website—they need a fast 1-page site with hours, services, map, and WhatsApp button.',
        pt: 'Uma barbearia, pastelaria, canalizador ou explicador local não precisa de um site complexo de 2.000 € — precisa de uma página rápida com horários, serviços, mapa e botão WhatsApp.'
      },
      devilTrap: {
        en: 'Overbuilding a slow 12-page website full of stock photos while forgetting the 3 things local customers actually search for: phone number, opening hours, and directions.',
        pt: 'Criar um site lento de 12 páginas cheio de fotos genéricas e esquecer as 3 coisas que os clientes locais realmente procuram: telefone, horário e localização.'
      },
      angelTruth: {
        en: 'A crisp 1-page HTML website hosted free on GitHub Pages, Cloudflare Pages, or Netlify loads in under 1 second and costs €0/month forever (just ~€12/year if you want a custom `.pt`/`.com` domain).',
        pt: 'Um site limpo de 1 página em HTML alojado grátis no GitHub Pages, Cloudflare Pages ou Netlify carrega em menos de 1 segundo e custa 0 €/mês (apenas ~12 €/ano se quiser domínio `.pt`/`.com`).'
      },
      miaRule: {
        en: 'Put What You Do + City + Call/WhatsApp Button in the very first screen—no scrolling required.',
        pt: 'Coloque O Que Faz + Cidade + Botão de Ligar/WhatsApp logo no primeiro ecrã — sem precisar de fazer scroll.'
      },
      steps: [
        {
          title: { en: 'Sketch the 5 essential sections', pt: 'Desenhe as 5 secções essenciais' },
          text: {
            en: 'Keep it focused: (1) Hero with business name, city, and "Call / WhatsApp" button, (2) 3–6 Core Services with transparent starting prices, (3) 3 Real Customer Reviews, (4) Opening Hours & Embedded Google Map, (5) Simple Footer.',
            pt: 'Mantenha o foco: (1) Topo com nome, cidade e botão "Ligar / WhatsApp", (2) 3 a 6 Serviços com preços transparentes, (3) 3 Opiniões reais de clientes, (4) Horário e Mapa Google, (5) Rodapé simples.'
          }
        },
        {
          title: { en: 'Use real phone photos (not cheesy stock art)', pt: 'Use fotos reais de telemóvel (não fotos falsas de banco de imagens)' },
          text: {
            en: 'Take 3 bright daytime photos of the real shop, smiling owner, or finished work. Compress them to lightweight `.jpg`/`.webp` under 200 KB so the page loads instantly on 4G.',
            pt: 'Tire 3 fotos reais de dia à loja, à equipa ou ao trabalho concluído. Comprima-as para `.jpg`/`.webp` abaixo de 200 KB para o site abrir num instante em 4G.'
          }
        },
        {
          title: { en: 'Pair the site with a verified Google Business Profile', pt: 'Ligue o site a um Perfil de Empresa no Google verificado' },
          text: {
            en: 'Claim the free Google Business Profile (`google.com/business`), add your new website link, real hours, and photos. That is how locals find you on Google Maps!',
            pt: 'Reclame gratuitamente o Perfil de Empresa no Google (`google.com/business`), adicione o link do site, horários reais e fotos. É assim que os vizinhos o encontram no Google Maps!'
          }
        },
        {
          title: { en: 'Publish free on Cloudflare Pages or GitHub Pages', pt: 'Publique grátis no Cloudflare Pages ou GitHub Pages' },
          text: {
            en: 'Drag and drop your folder (`index.html` + `images/`) to Cloudflare Pages or Netlify Drop to get a live HTTPS link in 30 seconds with automatic SSL security.',
            pt: 'Arraste a sua pasta (`index.html` + `images/`) para o Cloudflare Pages ou Netlify Drop para ter um link HTTPS seguro em 30 segundos.'
          }
        }
      ],
      checklist: [
        { en: 'Phone number, WhatsApp button, and city appear immediately at the top of the page.', pt: 'O número de telefone, botão WhatsApp e cidade aparecem logo no topo da página.' },
        { en: 'The page looks clean and readable on a mobile phone screen.', pt: 'A página fica limpa e fácil de ler no ecrã de um telemóvel.' },
        { en: 'The website is linked to a free Google Business Profile on Google Maps.', pt: 'O site está ligado a um Perfil de Empresa gratuito no Google Maps.' }
      ]
    },
    {
      id: 'faceless-lofi-ambient-channel',
      cat: 'digital_skills',
      badge: 'Creator',
      readMin: 6,
      title: {
        en: 'Starting an Honest Faceless Lo-Fi / Ambient Study Channel',
        pt: 'Criar um Canal Honesto Sem Mostrar o Rosto (Lo-Fi / Música de Estudo)'
      },
      summary: {
        en: 'Love cozy rain sounds, focus beats, or peaceful fireplace visuals? Learn how to build a real, copyright-safe ambient channel without fake "get rich overnight" promises.',
        pt: 'Gosta de sons de chuva, batidas de estudo ou visuais relaxantes? Saiba como criar um canal ambiente real e seguro em direitos de autor — sem promessas falsas de dinheiro fácil.'
      },
      devilTrap: {
        en: 'Uploading copyrighted songs you found on YouTube or churning out low-effort spam videos—which leads to copyright strikes and zero audience loyalty.',
        pt: 'Publicar músicas com direitos de autor tiradas do YouTube ou despejar vídeos sem cuidado — o que resulta em avisos de direitos de autor e zero audiência fiel.'
      },
      angelTruth: {
        en: 'People genuinely use lo-fi, rain, and cozy ambient rooms every day to study, read, and relax. Consistent atmosphere + 100% cleared audio builds steady, honest growth over months.',
        pt: 'As pessoas usam realmente lo-fi, chuva e ambientes acolhedores todos os dias para estudar, ler e relaxar. Consistência + áudio 100% autorizado cria crescimento honesto ao longo dos meses.'
      },
      miaRule: {
        en: 'Pick one cozy mood people return to daily (e.g., "Rainy Lisbon Study Café"), use 100% cleared audio, and focus on craft over hype.',
        pt: 'Escolha um ambiente acolhedor a que as pessoas queiram voltar todos os dias (ex.: "Café de Estudo em Dia de Chuva"), use áudio 100% livre de direitos e foque-se na qualidade.'
      },
      steps: [
        {
          title: { en: 'Choose a specific, memorable vibe', pt: 'Escolha um ambiente específico e memorável' },
          text: {
            en: 'Instead of generic "Relaxing Music", pick a clear visual theme like "Midnight Rain Library", "Cozy Autumn Cabin", or "Neon Synth Coding". A consistent look makes subscribers recognize your thumbnails instantly.',
            pt: 'Em vez de "Música Relaxante" genérica, escolha um tema visual claro como "Biblioteca em Noite de Chuva", "Cabana de Outono" ou "Foco Noturno". Um visual consistente torna o canal reconhecível.'
          }
        },
        {
          title: { en: 'Use 100% copyright-safe audio', pt: 'Use áudio 100% seguro em direitos de autor' },
          text: {
            en: 'Use YouTube Audio Library, verified royalty-free tracks (like Pixabay/CC0 with saved license receipts), or your own original loops/field recordings (real rain recorded on your phone!).',
            pt: 'Use a Biblioteca de Áudio do YouTube, faixas royalty-free verificadas (guarde sempre o comprovativo da licença) ou gravações originais suas (como chuva real gravada no telemóvel!).'
          }
        },
        {
          title: { en: 'Pair calm visuals with a subtle audio visualizer', pt: 'Junte visuais calmos com um visualizador de áudio subtil' },
          text: {
            en: 'Combine a cozy illustration with subtle motion (falling rain, flickering lamp, or Mia’s soft Audio Visualizer) and assemble cleanly in free editors like DaVinci Resolve or CapCut.',
            pt: 'Combine uma ilustração acolhedora com movimento subtil (chuva a cair, luz suave ou o Visualizador de Áudio da Mia) e edite em programas grátis como DaVinci Resolve ou CapCut.'
          }
        },
        {
          title: { en: 'Publish on a sustainable weekly rhythm', pt: 'Publique num ritmo semanal sustentável' },
          text: {
            en: 'One thoughtful 30–60 minute session every week beats burning out after 4 days. Give honest titles like "1 Hour Rainy Café Lo-Fi Beats to Study & Read" and keep expectations realistic.',
            pt: 'Uma sessão cuidada de 30 a 60 minutos por semana vale mais do que desistir ao fim de 4 dias. Use títulos claros e honestos e mantenha expectativas realistas.'
          }
        }
      ],
      checklist: [
        { en: 'Every audio track I use is 100% cleared and copyright-safe.', pt: 'Todas as faixas de áudio que uso têm autorização e são seguras em direitos de autor.' },
        { en: 'My channel has one recognizable visual mood and clean thumbnail style.', pt: 'O meu canal tem um ambiente visual reconhecível e miniaturas limpas.' },
        { en: 'I have a realistic weekly schedule I can enjoy long-term.', pt: 'Tenho um ritmo semanal realista que consigo manter com gosto.' }
      ]
    },
    {
      id: 'shareable-checklists-guides',
      cat: 'digital_skills',
      badge: 'Beginner',
      readMin: 4,
      title: {
        en: 'Creating Shareable Checklists & Guides People Actually Use',
        pt: 'Criar Checklists e Guias Partilháveis que as Pessoas Usam Mesmo'
      },
      summary: {
        en: 'Whether for your family, local club, students, or customers, a clear 1-page checklist solves real problems faster than a 50-page ebook. Here is how to make one.',
        pt: 'Seja para a família, associação local, alunos ou clientes, uma checklist limpa de 1 página resolve problemas reais mais depressa do que um livro de 50 páginas.'
      },
      devilTrap: {
        en: 'Writing huge walls of fluff just to make a guide look "long"—so nobody ever finishes reading or printing it.',
        pt: 'Escrever paredes enormes de texto "para encher" só para o guia parecer comprido — e ninguém acaba de ler nem imprime.'
      },
      angelTruth: {
        en: 'People love and share resources that save them 10 minutes of stress right now: a fridge Emergency Numbers sheet, a Travel Packing list, or a Scam Safety card.',
        pt: 'As pessoas adoram e partilham recursos que lhes poupam 10 minutos de stress agora: uma folha de Números de Emergência para o frigorífico, lista de mala ou cartão Anti-Burlas.'
      },
      miaRule: {
        en: 'If it fits cleanly on ONE printable A4 page with checkboxes, people will actually pin it on their fridge and share it.',
        pt: 'Se couber limpo numa ÚNICA página A4 imprimível com caixas de seleção, as pessoas vão mesmo pôr no frigorífico e partilhar.'
      },
      steps: [
        {
          title: { en: 'Pick one painful, repeatable moment', pt: 'Escolha um momento chato que se repete' },
          text: {
            en: 'Great 1-page checklist ideas: "Before Leaving on Vacation Home Check", "New Driver Car Glovebox Guide", "Grandparents Scam Safety Card", or "First Apartment Moving Checklist".',
            pt: 'Boas ideias de 1 página: "Verificação da Casa Antes de Ir de Férias", "Guia de Emergência para o Porta-Luvas", "Cartão Anti-Burlas para Avós" ou "Checklist de Mudança de Casa".'
          }
        },
        {
          title: { en: 'Group into 3 short sections with checkboxes', pt: 'Agrupe em 3 secções curtas com caixas de verificação' },
          text: {
            en: 'Limit yourself to 9–12 short action items total (each starting with a verb like "Unplug...", "Pack...", "Verify..."). Use large, readable 12pt+ text.',
            pt: 'Limite-se a 9 a 12 ações curtas no total (cada uma começando por um verbo como "Desligar...", "Confirmar...", "Guardar..."). Use letra legível (12pt ou maior).'
          }
        },
        {
          title: { en: 'Format cleanly in Google Docs or Canva Free', pt: 'Formate de forma limpa no Google Docs ou Canva Grátis' },
          text: {
            en: 'Use generous margins, a bold title bar, and high contrast so it still looks great when printed in black-and-white on a home printer.',
            pt: 'Use margens generosas, um título destacado e bom contraste para continuar impecável mesmo impresso a preto e branco numa impressora doméstica.'
          }
        },
        {
          title: { en: 'Export as PDF & share with one link', pt: 'Exporte em PDF e partilhe com um link' },
          text: {
            en: 'Save as PDF so the layout never shifts on phones or printers. Share it in family WhatsApp groups, community boards, or as a free download on your website.',
            pt: 'Guarde em PDF para a formatação nunca se desmanchar em telemóveis ou impressoras. Partilhe no WhatsApp da família, grupos locais ou como download grátis no seu site.'
          }
        }
      ],
      checklist: [
        { en: 'My checklist solves one specific real-world problem on 1 printable page.', pt: 'A minha checklist resolve um problema real específico numa única página imprimível.' },
        { en: 'Every item is short, action-oriented, and easy to read in black-and-white.', pt: 'Cada ponto é curto, prático e fácil de ler mesmo a preto e branco.' },
        { en: 'I exported it as a clean PDF and tested how it looks on mobile.', pt: 'Exportei em PDF limpo e confirmei como fica no telemóvel.' }
      ]
    },
    {
      id: 'windows-mac-shortcuts-save-30min',
      cat: 'digital_skills',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Hidden Free Windows & Mac Shortcuts That Save 30 Minutes a Day',
        pt: 'Atalhos Grátis do Windows e Mac que Poupam 30 Minutos por Dia'
      },
      summary: {
        en: 'Still right-clicking to copy, hunting for accidentally closed tabs, or pasting weird giant fonts? Master these 8 built-in shortcuts and feel twice as fast on any computer.',
        pt: 'Ainda clica com o botão direito para copiar, perde separadores fechados por engano ou cola letras gigantes? Domine estes 8 atalhos nativos e trabalhe duas vezes mais depressa.'
      },
      devilTrap: {
        en: 'Accidentally closing an important browser tab and spending 5 minutes digging through history—or pasting text into an email that brings ugly gray boxes and huge fonts along.',
        pt: 'Fechar sem querer um separador importante e perder 5 minutos no histórico — ou colar texto num email que traz fundos cinzentos e letras enormes.'
      },
      angelTruth: {
        en: 'You do not need to memorize 100 shortcuts. Just 8 everyday keyboard combos—already built into every Windows PC and Mac—eliminate hundreds of repetitive mouse clicks every week.',
        pt: 'Não precisa de decorar 100 atalhos. Apenas 8 combinações simples — já incluídas em qualquer Windows ou Mac — eliminam centenas de cliques repetitivos todas as semanas.'
      },
      miaRule: {
        en: 'Learn just 2 new shortcuts this week (start with Clipboard History and Paste Without Formatting) and they become effortless muscle memory.',
        pt: 'Aprenda apenas 2 atalhos novos esta semana (comece pelo Histórico da Área de Transferência e Colar Sem Formatação) e passam a sair automaticamente.'
      },
      steps: [
        {
          title: { en: 'Paste clean text without ugly fonts & colors', pt: 'Colar texto limpo sem fontes nem cores estranhas' },
          text: {
            en: 'Windows: `Ctrl + Shift + V`. Mac: `Cmd + Shift + Option + V`. This pastes plain text matching your document’s exact font—a lifesaver for emails, Word, and Google Docs.',
            pt: 'Windows: `Ctrl + Shift + V`. Mac: `Cmd + Shift + Option + V`. Cola texto simples com o tipo de letra exato do seu documento — salva-vidas para emails, Word e Google Docs.'
          }
        },
        {
          title: { en: 'Reopen an accidentally closed browser tab instantly', pt: 'Reabrir instantaneamente um separador fechado por engano' },
          text: {
            en: 'Windows: `Ctrl + Shift + T`. Mac: `Cmd + Shift + T`. Press it once for the last closed tab, or keep pressing to bring back an entire closed window!',
            pt: 'Windows: `Ctrl + Shift + T`. Mac: `Cmd + Shift + T`. Prima uma vez para recuperar o último separador fechado — ou várias vezes para recuperar uma janela inteira!'
          }
        },
        {
          title: { en: 'Unlock Multi-Item Clipboard History (Windows secret weapon)', pt: 'Ativar o Histórico de Cópia (arma secreta do Windows)' },
          text: {
            en: 'Press `Win + V` on Windows and click "Turn on". Now your PC remembers the last 25 things you copied (links, addresses, emails) so you can paste any of them with one click. (On Mac, free `Maccy` adds this same superpower.)',
            pt: 'Prima `Win + V` no Windows e clique em "Ativar". Agora o PC lembra-se das últimas 25 coisas que copiou (links, moradas, emails) para colar qualquer uma num clique. (No Mac, a app grátis `Maccy` faz o mesmo.)'
          }
        },
        {
          title: { en: 'Instant Screenshots, Emoji Picker & Window Snapping', pt: 'Capturas de Ecrã, Emojis e Dividir Ecrã num Segundo' },
          text: {
            en: 'Select-area screenshot: `Win + Shift + S` (Windows) or `Cmd + Shift + 4` (Mac). Emoji picker anywhere: `Win + .` (Windows) or `Ctrl + Cmd + Space` (Mac). Snap two windows side-by-side on Windows: `Win + Left/Right Arrow`.',
            pt: 'Captura de área do ecrã: `Win + Shift + S` (Windows) ou `Cmd + Shift + 4` (Mac). Teclado de emojis: `Win + .` (Windows) ou `Ctrl + Cmd + Espaço` (Mac). Duas janelas lado a lado no Windows: `Win + Seta Esquerda/Direita`.'
          }
        }
      ],
      checklist: [
        { en: 'I tried Paste Without Formatting (Ctrl+Shift+V) and Reopen Tab (Ctrl+Shift+T).', pt: 'Experimentei Colar Sem Formatação (Ctrl+Shift+V) e Reabrir Separador (Ctrl+Shift+T).' },
        { en: 'I turned on Clipboard History (Win+V on Windows) or tried instant area screenshots.', pt: 'Ativei o Histórico de Cópia (Win+V no Windows) ou experimentei capturas rápidas de ecrã.' },
        { en: 'I picked 2 favorite shortcuts to use every day this week.', pt: 'Escolhi 2 atalhos favoritos para usar todos os dias esta semana.' }
      ]
    },
    {
      id: 'clean-digital-life-unsubscribe-spam',
      cat: 'digital_skills',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Clean Up Your Inbox & Unsubscribe From Spam in 10 Minutes',
        pt: 'Limpar o Email e Cancelar Spam e Newsletters em 10 Minutos'
      },
      summary: {
        en: 'Drowning in 8,400 unread promotional emails and running out of free Gmail storage? Use these 4 search tricks to wipe years of clutter safely without deleting anything important.',
        pt: 'Afogado em 8.400 emails promocionais por ler e quase sem espaço grátis no Gmail? Use estes 4 truques de pesquisa para limpar anos de lixo sem apagar nada importante.'
      },
      devilTrap: {
        en: 'Deleting emails one by one for hours—or clicking "Unsubscribe" inside obvious scam emails, which only confirms to spammers that your email address is active!',
        pt: 'Apagar emails um a um durante horas — ou clicar em "Cancelar subscrição" dentro de emails claramente fraudulentos, o que só confirma aos burlões que o seu email está ativo!'
      },
      angelTruth: {
        en: 'Just 3 Gmail/Outlook search filters find 80% of your junk and giant 10 MB attachments in 30 seconds—freeing gigabytes of storage for €0.',
        pt: 'Apenas 3 filtros de pesquisa no Gmail/Outlook encontram 80% do lixo e anexos gigantes de 10 MB em 30 segundos — libertando gigabytes de espaço por 0 €.'
      },
      miaRule: {
        en: 'Unsubscribe from real stores you recognize; mark unknown sketchy senders as "Report Spam" instead of clicking links inside them.',
        pt: 'Cancele a subscrição de lojas reais que reconhece; em remetentes estranhos, clique em "Denunciar spam" em vez de abrir links dentro do email.'
      },
      steps: [
        {
          title: { en: 'Use the `unsubscribe` search bomb to bulk-delete promos', pt: 'Use a pesquisa `unsubscribe` para limpar promoções em massa' },
          text: {
            en: 'In Gmail, type `unsubscribe older_than:1y` in the search bar. You will see thousands of old store newsletters. Scan quickly, uncheck anything important, select all, and delete!',
            pt: 'No Gmail, escreva `unsubscribe older_than:1y` na barra de pesquisa. Vai ver milhares de newsletters antigas de lojas. Confirme rapidamente, selecione todas e apague!'
          }
        },
        {
          title: { en: 'Reclaim gigabytes with the `larger:10M` storage trick', pt: 'Recupere gigabytes com o truque `larger:10M`' },
          text: {
            en: 'Type `has:attachment larger:10M` in Gmail (or sort by Size in Outlook). Deleting just 20 old emails with huge video or PDF attachments often frees 500 MB–2 GB instantly. Remember to empty the Trash folder afterward!',
            pt: 'Escreva `has:attachment larger:10M` no Gmail (ou ordene por Tamanho no Outlook). Apagar apenas 20 emails antigos com anexos pesados liberta logo 500 MB a 2 GB. Lembre-se de esvaziar o Lixo depois!'
          }
        },
        {
          title: { en: 'Unsubscribe from 5 real senders every morning for 1 week', pt: 'Cancele 5 newsletters reais por manhã durante 1 semana' },
          text: {
            en: 'Instead of unsubscribing from everything at once, simply tap the official "Unsubscribe" button next to the sender name at the top of Gmail/Apple Mail on 5 promos each morning. In 7 days your inbox becomes peaceful.',
            pt: 'Em vez de tentar cancelar tudo num dia, toque no botão oficial "Anular subscrição" no topo do Gmail/Apple Mail em 5 promoções por manhã. Em 7 dias a sua caixa de entrada fica tranquila.'
          }
        },
        {
          title: { en: 'Create a free "Junk / Shopping" alias for store sign-ups', pt: 'Use um truque de filtro grátis para registos em lojas' },
          text: {
            en: 'In Gmail, adding `+lojas` before `@gmail.com` (e.g. `maria+lojas@gmail.com`) still delivers to your inbox—and lets you create a 1-click filter to auto-label or skip the inbox for every store promo.',
            pt: 'No Gmail, juntar `+lojas` antes de `@gmail.com` (ex.: `maria+lojas@gmail.com`) continua a chegar ao seu email — e permite criar um filtro automático para arrumar promoções fora da caixa principal.'
          }
        }
      ],
      checklist: [
        { en: 'I searched `has:attachment larger:10M` and cleared giant old attachments I no longer need.', pt: 'Pesquisei `has:attachment larger:10M` e apaguei anexos antigos pesados sem utilidade.' },
        { en: 'I unsubscribed from real newsletters and marked sketchy unknown emails as Spam.', pt: 'Cancelei newsletters de lojas reais e marquei emails duvidosos como Spam.' },
        { en: 'I emptied the email Trash/Bin folder to actually reclaim my free storage.', pt: 'Esvaziei a pasta Lixo do email para libertar realmente o espaço gratuito.' }
      ]
    },
    {
      id: 'cut-electricity-bill-smart-plugs',
      cat: 'digital_skills',
      badge: '50+ Friendly',
      readMin: 5,
      title: {
        en: 'Cut Your Electricity Bill with Smart Plugs & Simple Automations',
        pt: 'Reduzir a Fatura da Luz com Tomadas Inteligentes e Automações Simples'
      },
      summary: {
        en: 'Electric water heaters, space heaters, and always-on TV/gaming corners silently add €20–€50/month to your bill. Learn how €12 energy-monitoring smart plugs pay for themselves fast.',
        pt: 'Termoacumuladores, aquecedores e cantos de TV/consolas sempre ligados somam 20 € a 50 €/mês à fatura sem dar conta. Veja como tomadas inteligentes de 12 € se pagam a si próprias.'
      },
      devilTrap: {
        en: 'Plugging a high-wattage space heater (2500W) into a cheap unrated 10A smart plug (fire hazard!), or buying smart bulbs expecting huge savings while ignoring your water heater.',
        pt: 'Ligar um aquecedor potente (2500W) numa tomada barata de apenas 10A (perigo de sobreaquecimento!), ou comprar lâmpadas inteligentes a ignorar o termoacumulador.'
      },
      angelTruth: {
        en: 'Heating and cooling account for over 60% of home electricity bills. A single 16A energy-monitoring smart plug shows you exact euro costs in real time and automates off-peak schedules.',
        pt: 'Aquecimento e arrefecimento representam mais de 60% da fatura de luz. Uma única tomada inteligente de 16A com medição de energia mostra o custo real em euros e automatiza horários económicos.'
      },
      miaRule: {
        en: 'Measure first, automate the biggest energy hogs (water heater, dehumidifier, entertainment strip), and ALWAYS verify the plug is rated 16A / 3680W for heavy appliances.',
        pt: 'Meça primeiro, automatize os maiores consumidores (termoacumulador, desumidificador, extensão de TV/PC) e confirme SEMPRE se a tomada suporta 16A / 3680W em aparelhos potentes.'
      },
      steps: [
        {
          title: { en: 'Buy ONE 16A Energy-Monitoring Smart Plug first (~€10–€15)', pt: 'Compre primeiro UMA Tomada Inteligente 16A com Medição (~10 €–15 €)' },
          text: {
            en: 'Look for a certified CE 16A / 3680W plug with energy monitoring (such as TP-Link Tapo P110 or Shelly Plug S). Move that ONE plug around the house for a week to discover your true electricity vampires.',
            pt: 'Procure uma tomada certificada CE de 16A / 3680W com medição de consumo (como TP-Link Tapo P110 ou Shelly Plug S). Passe essa tomada por vários aparelhos durante uma semana para descobrir os verdadeiros gastadores.'
          }
        },
        {
          title: { en: 'Schedule your electric water heater or towel warmer', pt: 'Programe o termoacumulador ou toalheiro elétrico' },
          text: {
            en: 'If you have a bi-hourly tariff (tarifa bi-horária in Portugal), schedule your electric water heater (within the plug’s watt limit!) or dehumidifier to run during cheap night/off-peak hours instead of peak evening rates.',
            pt: 'Se tem tarifa bi-horária, programe o termoacumulador (confirmando a potência em Watts!) ou desumidificador para trabalhar nas horas de vazio mais baratas em vez das horas de ponta.'
          }
        },
        {
          title: { en: 'Kill overnight "vampire" standby power on TV & PC desks', pt: 'Corte o consumo fantasma noturno na zona de TV e PC' },
          text: {
            en: 'Plug your TV box, soundbar, game console, and desk monitors into one power strip connected to a smart plug. Set an automatic schedule: OFF at 01:00, ON at 07:30—zero effort, lower bill every month.',
            pt: 'Ligue a box de TV, coluna, consola e monitores numa extensão ligada a uma tomada inteligente. Crie um horário automático: DESLIGAR à 01h00, LIGAR às 07h30 — zero esforço, fatura mais baixa todos os meses.'
          }
        },
        {
          title: { en: 'Compare your electricity tariff once a year (ERSE simulator)', pt: 'Compare o seu tarifário de luz uma vez por ano (Simulador ERSE)' },
          text: {
            en: 'In Portugal, use the 100% official free simulator at `simulador.precos.erse.pt` with your last electricity bill. Switching from an outdated tariff often saves €150–€300/year in 10 minutes.',
            pt: 'Em Portugal, use o simulador oficial gratuito da ERSE em `simulador.precos.erse.pt` com a sua última fatura. Trocar um tarifário desatualizado poupa muitas vezes 150 € a 300 €/ano em 10 minutos.'
          }
        }
      ],
      checklist: [
        { en: 'I verified that any smart plug used on heaters/appliances is certified 16A / 3680W.', pt: 'Confirmei que qualquer tomada usada em aparelhos potentes é certificada 16A / 3680W.' },
        { en: 'I measured standby or appliance consumption and set at least one automatic off-schedule.', pt: 'Medi o consumo de um aparelho e criei pelo menos um horário automático de desligar.' },
        { en: 'I compared my electricity tariff on my country’s official regulator simulator (e.g., ERSE).', pt: 'Comparei o meu tarifário de eletricidade no simulador oficial da ERSE.' }
      ]
    },
    {
      id: 'personal-productivity-system-zero-euros',
      cat: 'digital_skills',
      badge: 'Beginner',
      readMin: 5,
      title: {
        en: 'Build a Calm Personal Productivity & Notes System for €0',
        pt: 'Criar um Sistema Calmo de Produtividade e Notas Pessoais por 0 €'
      },
      summary: {
        en: 'Sticky notes everywhere, forgotten appointments, and 5 half-used paid productivity apps? Build a rock-solid 3-tool system (Calendar + Tasks + Notes) that costs €0 and actually sticks.',
        pt: 'Post-its espalhados, compromissos esquecidos e 5 apps pagas usadas a meias? Crie um sistema simples de 3 ferramentas (Calendário + Tarefas + Notas) que custa 0 € e funciona mesmo.'
      },
      devilTrap: {
        en: 'Spending 3 weekends building an overly complicated Notion dashboard with 14 color-coded databases—then abandoning it on Monday because adding a simple grocery item takes 6 clicks.',
        pt: 'Passar 3 fins de semana a montar um sistema super complexo com 14 bases de dados — e abandoná-lo na segunda-feira porque apontar "comprar leite" demora 6 cliques.'
      },
      angelTruth: {
        en: 'The best productivity system is the simplest one you actually open every morning: ONE Calendar for dates, ONE list for tasks, and ONE searchable place for notes.',
        pt: 'O melhor sistema de produtividade é o mais simples que abre realmente todas as manhãs: UM Calendário para datas, UMA lista para tarefas e UM local pesquisável para notas.'
      },
      miaRule: {
        en: 'Your brain is for having ideas, not holding them. Capture everything in under 5 seconds into one trusted inbox, and pick just 3 priorities each morning.',
        pt: 'O cérebro serve para ter ideias, não para decorar recados. Aponte tudo em menos de 5 segundos num único sítio e escolha apenas 3 prioridades todas as manhãs.'
      },
      steps: [
        {
          title: { en: 'Tool 1 — ONE Calendar for everything with a date/time', pt: 'Ferramenta 1 — UM Calendário para tudo o que tem data/hora' },
          text: {
            en: 'Use free `Google Calendar` or `Apple Calendar`. Put doctor visits, bill due dates, car inspections (IPO), and birthdays in it with a 1-day-before reminder. Share one "Family Calendar" so everyone stays aligned.',
            pt: 'Use o `Google Calendar` ou `Calendário Apple` (grátis). Registe consultas, prazos de faturas, inspeção do carro e aniversários com alerta 1 dia antes. Partilhe um "Calendário Familiar" para todos estarem alinhados.'
          }
        },
        {
          title: { en: 'Tool 2 — ONE simple Task List (Rule of 3)', pt: 'Ferramenta 2 — UMA Lista de Tarefas simples (Regra dos 3)' },
          text: {
            en: 'Use free `Google Tasks`, `Apple Reminders`, or `Microsoft To Do`. Every morning, pick ONLY 3 "Must-Do" tasks for today. Finishing 3 real priorities beats staring at an overwhelming list of 27 items.',
            pt: 'Use `Google Tasks`, `Lembretes Apple` ou `Microsoft To Do` (tudo grátis). Todas as manhãs escolha APENAS 3 tarefas obrigatórias para hoje. Concluir 3 prioridades reais vence olhar para uma lista gigante de 27 coisas.'
          }
        },
        {
          title: { en: 'Tool 3 — ONE Searchable Notes App', pt: 'Ferramenta 3 — UMA App de Notas com Pesquisa Rápida' },
          text: {
            en: 'Use `Apple Notes` (iPhone/Mac), `Google Keep` (fast visual notes), or `Obsidian` (100% free offline private files). Create 4 pinned notes: Home Maintenance, Medical Info, Gift Ideas, and Travel Checklist.',
            pt: 'Use `Notas Apple`, `Google Keep` (notas rápidas) ou `Obsidian` (ficheiros privados offline 100% grátis). Fixe 4 notas úteis no topo: Manutenção da Casa, Dados de Saúde, Ideias de Prendas e Lista de Viagem.'
          }
        },
        {
          title: { en: 'Do a 10-minute Sunday Reset', pt: 'Faça um Reset de 10 minutos ao Domingo' },
          text: {
            en: 'Every Sunday evening with a cup of tea, glance at next week’s calendar, clear random phone screenshots/notes, and pick Monday’s Top 3. You will start Monday calm instead of reactive.',
            pt: 'Todos os domingos à noite, com um chá ou café, espreite o calendário da semana seguinte, limpe notas soltas e escolha o Top 3 de segunda-feira. Vai começar a semana calmo e no controlo.'
          }
        }
      ],
      checklist: [
        { en: 'All my appointments and recurring annual deadlines live in ONE digital calendar.', pt: 'Todos os meus compromissos e prazos anuais estão num ÚNICO calendário digital.' },
        { en: 'I use the Rule of 3 to choose my daily priorities without overwhelm.', pt: 'Uso a Regra dos 3 para escolher as prioridades do dia sem stress.' },
        { en: 'I scheduled a 10-minute weekly Sunday Reset to stay organized effortlessly.', pt: 'Agendei um Reset semanal de 10 minutos ao domingo para manter tudo organizado.' }
      ]
    },
    /* =====================================================================
       6. AI MODELS & PRO WORKFLOWS (4 FLAGSHIP COURSES: CLAUDE, CHATGPT/CODEX, GROK, ANTIGRAVITY)
    ===================================================================== */
    {
      id: 'claude-and-claude-code-mastery',
      cat: 'ai_simple',
      badge: 'Creator',
      readMin: 7,
      title: {
        en: 'Claude & Claude Code: Model Switching (Haiku, Sonnet, Opus) & Pro Workflow',
        pt: 'Claude e Claude Code: Como Usar, Mudar de Modelo (Haiku, Sonnet, Opus) e Poupar Quota'
      },
      summary: {
        en: 'Master Claude Web, Artifacts, Projects, and Claude Code in the terminal — and learn the exact rule for switching between Haiku, Sonnet, and Opus so you get sharper results without burning your daily limit.',
        pt: 'Domine o Claude na Web, Artifacts, Projects e o Claude Code no terminal — e aprenda a regra exata para alternar entre Haiku, Sonnet e Opus sem gastar o limite diário em tarefas simples.'
      },
      devilTrap: {
        en: 'Leaving the heaviest model (Opus) turned on for every tiny question, typo fix, or quick summary — hitting the rate-limit wall in 20 minutes and paying 5x more in API credits for zero extra quality.',
        pt: 'Deixar sempre o modelo mais pesado (Opus) ligado para perguntas simples, resumos ou pequenas correções — batendo no limite de mensagens em 20 minutos e gastando 5x mais sem ganhar qualidade.'
      },
      angelTruth: {
        en: 'Every Claude model has a specific job: Haiku is your sprint assistant, Sonnet is your daily workhorse for 90% of writing and coding, and Opus is your senior architect reserved for complex planning and tough bugs.',
        pt: 'Cada modelo do Claude tem um papel claro: o Haiku é o assistente ultrarrápido, o Sonnet resolve 90% do trabalho diário de escrita e código, e o Opus é o arquiteto sénior só para problemas complexos.'
      },
      miaRule: {
        en: 'Match the model to the task, not the ego: use Haiku for speed, Sonnet for daily building, and switch to Opus only when you need deep architecture or a second opinion.',
        pt: 'Escolha o modelo pela tarefa, não pelo nome: Haiku para velocidade, Sonnet para o dia a dia, e mude para Opus apenas quando precisar de arquitetura profunda ou resolver um bug difícil.'
      },
      steps: [
        {
          title: { en: 'Know the 3 Claude Models (and when to switch)', pt: 'Conheça os 3 Modelos do Claude (e quando mudar)' },
          text: {
            en: '`Claude Haiku` = fastest & cheapest (ideal for formatting, translations, quick checklists, and batch tasks). `Claude Sonnet` = best balance of speed + intelligence (use it for 90% of coding, emails, websites, and Artifacts). `Claude Opus` = deepest reasoning (switch to it ONLY for complex system design, multi-file debugging, or nuanced strategy, then switch back to Sonnet).',
            pt: '`Claude Haiku` = o mais rápido e económico (ideal para formatar texto, traduções e tarefas em massa). `Claude Sonnet` = melhor equilíbrio velocidade + inteligência (use em 90% do código, sites e escrita). `Claude Opus` = raciocínio máximo (mude para ele APENAS para planear sistemas complexos ou resolver bugs difíceis, e volte depois para o Sonnet).'
          }
        },
        {
          title: { en: 'Use Projects + Custom Instructions so Claude never forgets your style', pt: 'Use Projects + Instruções Fixas para o Claude lembrar o seu estilo' },
          text: {
            en: 'In Claude Web/Desktop, create a `Project` for each brand or topic (e.g., "My YouTube Channel" or "Client Website"). Upload 2–5 reference files and write 5 bullet rules in Project Instructions. Every new chat inside that Project automatically knows your tone, rules, and constraints.',
            pt: 'No Claude Web/Desktop, crie um `Project` por marca ou tema (ex.: "O Meu Site" ou "Canal YouTube"). Carregue 2 a 5 ficheiros de referência e escreva 5 regras curtas nas instruções do projeto. Cada nova conversa já arranca com o seu contexto completo.'
          }
        },
        {
          title: { en: 'Use Artifacts to build live previews, calculators & documents', pt: 'Use Artifacts para criar pré-visualizações, calculadoras e documentos' },
          text: {
            en: 'Ask Claude to "build an interactive HTML/React Artifact" for checklists, landing page mockups, SVG diagrams, or ROI calculators. You see the live result side-by-side and can iterate in seconds before copying the final code.',
            pt: 'Peça ao Claude para "criar um Artifact interativo" para checklists, maquetes de sites, diagramas ou calculadoras. Vê o resultado ao vivo lado a lado e ajusta em segundos antes de copiar o código final.'
          }
        },
        {
          title: { en: 'Master Claude Code (CLI) for real local projects', pt: 'Domine o Claude Code (Terminal) em projetos reais no PC' },
          text: {
            en: 'Install Claude Code in your terminal (`npm install -g @anthropic-ai/claude-code`), open your project folder, and run `claude`. Create a `CLAUDE.md` file in the project root with your stack, commands, and forbidden actions. Use `/model` to switch between Sonnet and Opus mid-session, and `/compact` when the chat gets long to keep answers sharp and fast.',
            pt: 'Instale o Claude Code no terminal (`npm install -g @anthropic-ai/claude-code`), abra a pasta do projeto e corra `claude`. Crie um ficheiro `CLAUDE.md` na raiz com as regras do projeto. Use `/model` para trocar entre Sonnet e Opus a meio da sessão, e `/compact` quando a conversa ficar longa para manter a velocidade.'
          }
        },
        {
          title: { en: 'The 2-Model Pro Pattern (Plan in Opus → Build in Sonnet)', pt: 'O Truque Pro dos 2 Modelos (Planear em Opus → Executar em Sonnet)' },
          text: {
            en: 'For big tasks: switch to `Opus` and ask for a concrete step-by-step plan saved to a markdown file. Then switch back to `Sonnet` to execute each step cleanly. You get senior-level architecture at everyday speed and cost.',
            pt: 'Em tarefas grandes: mude para `Opus` só para desenhar o plano passo a passo num ficheiro markdown. Depois volte ao `Sonnet` para executar cada passo. Obtém arquitetura de topo com a velocidade e custo do modelo normal.'
          }
        }
      ],
      checklist: [
        { en: 'I know when to pick Haiku (speed), Sonnet (daily work), and Opus (deep architecture).', pt: 'Sei quando escolher Haiku (velocidade), Sonnet (dia a dia) e Opus (arquitetura profunda).' },
        { en: 'I created at least one Project (or CLAUDE.md) with my rules so I stop repeating myself.', pt: 'Criei pelo menos um Project (ou CLAUDE.md) com as minhas regras para não me repetir.' },
        { en: 'I use /compact or fresh chats when switching topics to avoid slow, confused replies.', pt: 'Uso /compact ou novas conversas ao mudar de tema para evitar respostas lentas ou confusas.' }
      ]
    },
    {
      id: 'chatgpt-and-codex-playbook',
      cat: 'ai_simple',
      badge: 'Beginner',
      readMin: 7,
      title: {
        en: 'ChatGPT & OpenAI Codex: Choosing the Right Model (GPT-4o, o3, o4-mini) & Coding Agents',
        pt: 'ChatGPT e OpenAI Codex: Para Que Serve Cada Modelo (GPT-4o, o3, o4-mini) e Como Usar o Codex'
      },
      summary: {
        en: 'Stop guessing which ChatGPT model to pick from the dropdown. Learn the difference between fast everyday models, deep reasoning models, Canvas, Deep Research, and OpenAI Codex for coding.',
        pt: 'Deixe de adivinhar que modelo escolher no menu do ChatGPT. Aprenda a diferença entre modelos rápidos, modelos de raciocínio profundo, Canvas, Deep Research e o OpenAI Codex para programar.'
      },
      devilTrap: {
        en: 'Using a heavy reasoning model (`o3`) to write a 3-line birthday message (waiting 45 seconds for an overthought answer), or using a fast chat model to solve complex tax math or multi-file code bugs.',
        pt: 'Usar um modelo de raciocínio pesado (`o3`) para escrever uma mensagem simples de 3 linhas (à espera 45 segundos), ou usar um modelo rápido para resolver cálculos complexos ou bugs difíceis de código.'
      },
      angelTruth: {
        en: 'ChatGPT has two distinct brains: Fast Conversational models (`GPT-4o` / `GPT-5`) for speed, voice, images, and writing — and Reasoning models (`o3` / `o4-mini`) that pause to think step-by-step before answering.',
        pt: 'O ChatGPT tem dois tipos de cérebro: modelos Rápidos (`GPT-4o` / `GPT-5`) para escrita, voz, imagens e tarefas do dia a dia — e modelos de Raciocínio (`o3` / `o4-mini`) que pensam passo a passo antes de responder.'
      },
      miaRule: {
        en: 'Start fast, escalate to reasoning only when accuracy matters more than speed — and never accept a complex calculation without asking the model to verify it with Python.',
        pt: 'Comece sempre rápido, suba para o modo de raciocínio apenas quando a precisão vale mais que a velocidade — e peça sempre para confirmar contas complexas.'
      },
      steps: [
        {
          title: { en: 'The Model Dropdown Decoded (Fast vs Reasoning)', pt: 'O Menu de Modelos Descodificado (Rápido vs Raciocínio)' },
          text: {
            en: '`GPT-4o / Everyday Instant` = best for brainstorming, emails, images, voice chat, and quick web lookups. `o4-mini` = fast, sharp reasoning for everyday coding, Excel formulas, and math. `o3 / Thinking Pro` = heavy strategic reasoning for hard debugging, legal/contract review, and multi-step planning.',
            pt: '`GPT-4o / Instant` = ideal para ideias, emails, imagens, voz e pesquisas rápidas. `o4-mini` = raciocínio rápido e certeiro para código diário, fórmulas de Excel e matemática. `o3 / Thinking` = raciocínio profundo para bugs difíceis, análise de contratos e planeamento complexo.'
          }
        },
        {
          title: { en: 'Use Canvas for side-by-side writing & code editing', pt: 'Use o Canvas para editar texto e código lado a lado' },
          text: {
            en: 'Whenever you draft a CV, article, or script, type "open this in Canvas". Instead of regenerating the entire 800-word response every time, highlight just one paragraph and ask ChatGPT to tighten, translate, or rewrite only that section.',
            pt: 'Sempre que escrever um currículo, artigo ou guião, peça "abre isto no Canvas". Em vez de regerar o texto todo de cada vez, selecione apenas um parágrafo e peça para melhorar ou traduzir só essa parte.'
          }
        },
        {
          title: { en: 'Use Deep Research for real multi-source reports', pt: 'Use o Deep Research para relatórios completos com fontes' },
          text: {
            en: 'When comparing products, researching a market, or verifying regulations, switch on `Deep Research`. ChatGPT browses dozens of live pages for 5–10 minutes and delivers a structured report with clickable citations you can verify.',
            pt: 'Quando precisar de comparar produtos, estudar um mercado ou confirmar regras, ative o `Deep Research`. O ChatGPT analisa dezenas de páginas reais durante 5 a 10 minutos e entrega um relatório com links verificáveis.'
          }
        },
        {
          title: { en: 'How OpenAI Codex works (Cloud & CLI Coding Agent)', pt: 'Como funciona o OpenAI Codex (Agente de Código na Cloud e Terminal)' },
          text: {
            en: '`OpenAI Codex` is built specifically for software engineering: connect a GitHub repository in Codex Web or run `codex` in your terminal. Give it clear, scoped tasks ("add a dark mode toggle and write 2 unit tests"), let it run in its sandbox, review the diff line-by-line, and merge only what you understand.',
            pt: 'O `OpenAI Codex` foi feito especificamente para programação: ligue um repositório GitHub no Codex Web ou use `codex` no terminal. Dê tarefas bem delimitadas ("adiciona um botão de idioma e testa"), reveja as alterações linha a linha e aprove apenas o que validou.'
          }
        },
        {
          title: { en: 'Turn off training on your private data (30-second setting)', pt: 'Desative o treino com os seus dados privados (em 30 segundos)' },
          text: {
            en: 'Go to `Settings → Data Controls` and toggle OFF `"Improve the model for everyone"` if you work with client files or personal documents. For sensitive one-off questions, use `Temporary Chat` (top-right icon).',
            pt: 'Vá a `Definições → Controlos de Dados` e desligue `"Melhorar o modelo para todos"` se trabalhar com documentos pessoais ou de clientes. Para perguntas pontuais sensíveis, use o `Chat Temporário`.'
          }
        }
      ],
      checklist: [
        { en: 'I know when to use Fast models (writing/images) vs Reasoning models (o4-mini/o3 for logic & code).', pt: 'Sei quando usar modelos Rápidos (escrita/imagens) vs modelos de Raciocínio (lógica/código).' },
        { en: 'I use Canvas to edit specific paragraphs instead of regenerating whole drafts.', pt: 'Uso o Canvas para editar parágrafos específicos sem refazer o texto inteiro.' },
        { en: 'I checked my Data Controls privacy setting and know how Temporary Chat works.', pt: 'Verifiquei as definições de privacidade e sei usar o Chat Temporário.' }
      ]
    },
    {
      id: 'grok-realtime-ai-mastery',
      cat: 'ai_simple',
      badge: 'Beginner',
      readMin: 6,
      title: {
        en: 'Grok AI Mastery: Fast Mode, Think Mode, DeepSearch & Live Trends',
        pt: 'Dominar o Grok: Modo Rápido, Modo Think, DeepSearch e Tendências ao Vivo'
      },
      summary: {
        en: 'Grok’s biggest superpower is live access to real-time web and social trends. Learn when to switch between Fast, Think, and DeepSearch — and how to separate real breaking news from viral noise.',
        pt: 'O maior superpoder do Grok é o acesso em tempo real à web e às tendências atuais. Aprenda quando mudar entre Fast, Think e DeepSearch — e como separar notícias reais de boatos virais.'
      },
      devilTrap: {
        en: 'Treating trending social posts quoted by Grok as confirmed facts — spreading a viral rumor or fake crypto/news alert before checking primary sources.',
        pt: 'Tratar publicações virais citadas pelo Grok como factos confirmados — partilhando um boato ou alerta falso antes de confirmar fontes oficiais.'
      },
      angelTruth: {
        en: 'Grok shines at spotting what is happening RIGHT NOW (product launches, game updates, outages, viral topics), as long as you ask it to separate "official announcements" from "public speculation".',
        pt: 'O Grok brilha a detetar o que está a acontecer AGORA (lançamentos, atualizações de jogos, falhas de serviços, tendências), desde que lhe peça para separar "anúncios oficiais" de "rumores".'
      },
      miaRule: {
        en: 'Use Grok for real-time pulse and rapid research — always add "list official primary sources separately from social posts" to stay 100% accurate.',
        pt: 'Use o Grok para pulso em tempo real e pesquisa rápida — acrescente sempre "separa fontes oficiais de comentários sociais" para manter 100% de rigor.'
      },
      steps: [
        {
          title: { en: 'Pick the Right Grok Mode (Fast vs Think vs DeepSearch)', pt: 'Escolha o Modo Certo do Grok (Fast vs Think vs DeepSearch)' },
          text: {
            en: '`Grok Fast / Mini` = instant Q&A, punchy social hooks, and quick rewrites. `Think Mode` = visible step-by-step reasoning for coding, math, and strategy. `DeepSearch` = autonomous multi-page web + X research that cross-checks sources and builds a structured briefing.',
            pt: '`Grok Fast / Mini` = respostas instantâneas, ideias de títulos e reescritas rápidas. `Modo Think` = raciocínio passo a passo visível para código, contas e estratégia. `DeepSearch` = pesquisa autónoma na web e no X que cruza várias fontes num resumo estruturado.'
          }
        },
        {
          title: { en: 'Use Grok for Live Trend & Content Discovery', pt: 'Use o Grok para Descobrir Tendências Reais para Conteúdo' },
          text: {
            en: 'Creators use Grok every morning with prompts like: `"What are the top 5 breaking AI/gaming updates from the last 24 hours? Give me only confirmed official news with source links and 1-sentence impact."`',
            pt: 'Criadores usam o Grok todas as manhãs com prompts como: `"Quais são as 5 maiores novidades oficiais de IA/gaming nas últimas 24 horas? Só notícias confirmadas com link da fonte e impacto em 1 frase."`'
          }
        },
        {
          title: { en: 'Generate High-Impact Visuals & Concept Art', pt: 'Gere Imagens e Conceitos Visuais de Alto Impacto' },
          text: {
            en: 'Grok’s built-in image generator excels at photorealistic lighting, thumbnails, and stylized concepts. Always specify: Subject + Camera Angle + Lighting + Color Palette + `"no text, no watermark"` for clean creator-ready visuals.',
            pt: 'O gerador de imagens do Grok destaca-se em iluminação fotorrealista, capas e conceitos visuais. Especifique sempre: Sujeito + Ângulo de Câmara + Luz + Paleta de Cores + `"no text, no watermark"` para resultados limpos.'
          }
        },
        {
          title: { en: 'Verify Viral Claims in 15 Seconds', pt: 'Confirme Boatos Virais em 15 Segundos' },
          text: {
            en: 'Saw a shocking headline or "free giveaway" online? Paste it into Grok with `DeepSearch` enabled and ask: `"Is this confirmed by an official press release or reputable news outlet, or is it an unverified rumor/scam?"`',
            pt: 'Viu uma notícia chocante ou "oferta grátis" suspeita? Cole no Grok com `DeepSearch` ativo e pergunte: `"Isto está confirmado por comunicado oficial ou jornal credível, ou é um boato/burla?"`'
          }
        }
      ],
      checklist: [
        { en: 'I know when to switch between Fast, Think Mode, and DeepSearch in Grok.', pt: 'Sei quando alternar entre Fast, Modo Think e DeepSearch no Grok.' },
        { en: 'I always ask Grok to separate official sources from social media speculation.', pt: 'Peço sempre ao Grok para separar fontes oficiais de rumores nas redes sociais.' },
        { en: 'I use clean structured prompts (Subject + Light + "no text") when generating images.', pt: 'Uso prompts estruturados (Sujeito + Luz + "no text") ao gerar imagens.' }
      ]
    },
    {
      id: 'antigravity-and-gemini-models-guide',
      cat: 'ai_simple',
      badge: 'Creator',
      readMin: 8,
      title: {
        en: 'Google Antigravity & Gemini Models: Flash vs Pro Switching, Rules, Skills & Agents',
        pt: 'Google Antigravity e Modelos Gemini: Quando Mudar (Flash vs Pro), Regras, Skills e Agentes'
      },
      summary: {
        en: 'Learn how to run Google Antigravity like a 10x solo studio: when to switch between Gemini Flash and Pro models, how to set permanent Rules & Skills, and how to delegate work cleanly to Subagents.',
        pt: 'Aprenda a usar o Google Antigravity como um estúdio completo: quando mudar entre os modelos Gemini Flash e Pro, como criar Regras e Skills permanentes e como delegar tarefas a Subagentes sem perder o controlo.'
      },
      devilTrap: {
        en: 'Asking one giant vague prompt ("build my whole business") in a single bloated chat with no Rules — causing slow replies, forgotten constraints, and wasted quota.',
        pt: 'Escrever um único pedido gigante e vago ("cria o meu negócio todo") numa conversa enorme sem Regras — gerando respostas lentas, esquecimentos e desperdício de quota.'
      },
      angelTruth: {
        en: 'Antigravity becomes effortless when you give it 3 things: clear permanent Rules (what never to break), the right Model for the job (Flash for speed, Pro for heavy architecture), and small focused steps.',
        pt: 'O Antigravity torna-se imparável com 3 hábitos simples: Regras permanentes claras (o que nunca quebrar), o Modelo certo para cada fase (Flash para velocidade, Pro para arquitetura) e passos bem definidos.'
      },
      miaRule: {
        en: 'Switch to Pro for 1 hard design or planning task, let it write the exact blueprint, then switch back to Flash to execute fast and verify every step.',
        pt: 'Mude para o modelo Pro apenas para 1 tarefa difícil de design ou planeamento, deixe-o criar o plano exato, e volte ao Flash para executar rápido e validar tudo.'
      },
      steps: [
        {
          title: { en: 'Gemini Model Switching: Flash-Lite vs Flash vs Pro', pt: 'Mudar de Modelo Gemini: Flash-Lite vs Flash vs Pro' },
          text: {
            en: '`Gemini Flash-Lite` = ultra-fast for simple renames, formatting, and high-volume checks. `Gemini Flash` = your daily driver for building pages, fixing bugs, running commands, and browser tasks (fast + low quota). `Gemini Pro / Thinking` = your heavy hitter for complete site redesigns, complex architecture, and hard root-cause debugging.',
            pt: '`Gemini Flash-Lite` = ultrarrápido para tarefas simples e repetitivas. `Gemini Flash` = o motor do dia a dia para criar páginas, corrigir bugs, correr comandos e automações (rápido e económico). `Gemini Pro / Thinking` = o peso-pesado para redesenhos completos, arquitetura complexa e diagnósticos profundos.'
          }
        },
        {
          title: { en: 'Set Permanent User Rules & a Living Memory File', pt: 'Crie Regras Permanentes e um Ficheiro de Memória Viva' },
          text: {
            en: 'Instead of repeating your brand colors, language (e.g., PT-PT), or forbidden accounts every session, save them in your Antigravity `User Rules` and keep a `MEMORY.md` file in your project. The agent reads your rules automatically on every single turn.',
            pt: 'Em vez de repetir sempre as cores da marca, o idioma (PT-PT) ou contas intocáveis, guarde tudo nas `User Rules` do Antigravity e mantenha um ficheiro de `MEMORIA.md` no projeto. O agente lê e respeita essas regras automaticamente em todas as sessões.'
          }
        },
        {
          title: { en: 'Use Slash Commands to Control Depth & Speed', pt: 'Use Slash Commands para Controlar Profundidade e Velocidade' },
          text: {
            en: 'Use `/plan` before big changes so you approve the blueprint first; `/compact` when a long conversation slows down; `/schedule` for recurring daily/hourly health checks; and `/learn` after solving a tricky setup so the agent remembers it forever.',
            pt: 'Use `/plan` antes de grandes alterações para aprovar o plano primeiro; `/compact` quando uma conversa longa começar a pesar; `/schedule` para rotinas automáticas de hora a hora ou diárias; e `/learn` depois de resolver algo complexo para o agente nunca mais esquecer.'
          }
        },
        {
          title: { en: 'Connect MCP Servers & Delegate to Subagents', pt: 'Ligue Servidores MCP e Delegue a Subagentes' },
          text: {
            en: 'Connect `chrome-devtools` MCP to control your real logged-in browser, or partner MCPs (Stripe, Supabase, Notion, Canva). For parallel work — like generating 4 artwork sets or auditing code — let Antigravity launch specialized `Subagents` so your main chat stays clean and fast.',
            pt: 'Ligue o MCP `chrome-devtools` para operar o seu Chrome real com sessão iniciada, ou MCPs de ferramentas (Stripe, Supabase, Notion, Canva). Para trabalho paralelo — como gerar artes ou auditar código — deixe o Antigravity lançar `Subagentes` especializados sem poluir a conversa principal.'
          }
        },
        {
          title: { en: 'Always Verify Live (Never Trust "Done" Blindly)', pt: 'Valide Sempre Ao Vivo (Nunca Confie Cegamente no "Feito")' },
          text: {
            en: 'End every build with a 10-second verification rule: ask the agent to run a real check (HTTP 200 on links, `testzip()` on downloads, screenshot on mobile/desktop) before declaring victory. Verification turns AI from a demo into a reliable production partner.',
            pt: 'Termine sempre com a regra dos 10 segundos: peça ao agente para correr uma verificação real (HTTP 200 nos links, `testzip()` nos downloads, captura visual no ecrã) antes de fechar a tarefa. É a verificação que transforma a IA num parceiro de produção fiável.'
          }
        }
      ],
      checklist: [
        { en: 'I know when to switch between Flash (daily speed) and Pro (deep architecture/redesign).', pt: 'Sei quando mudar entre Flash (velocidade diária) e Pro (arquitetura/redesenho profundo).' },
        { en: 'I have clear permanent Rules so the agent respects my language, brand, and safety limits.', pt: 'Tenho Regras permanentes claras para o agente respeitar o meu idioma, marca e limites.' },
        { en: 'I use /plan for big tasks, /compact for long chats, and always verify live results.', pt: 'Uso /plan em tarefas grandes, /compact em conversas longas e valido sempre o resultado ao vivo.' }
      ]
    }
  ];

  global.ACADEMY_CATEGORIES = ACADEMY_CATEGORIES;
  global.ACADEMY_TUTORIALS = ACADEMY_TUTORIALS;
})(typeof window !== 'undefined' ? window : globalThis);
