/* Mia AI Academy — 25 Complete Bilingual Tutorials (EN + PT-PT) */
(function (global) {
  'use strict';

  const ACADEMY_CATEGORIES = [
    {
      id: 'all',
      icon: '✨',
      name: { en: 'All Guides', pt: 'Todos os Guias' },
      desc: {
        en: 'Browse all 25 practical step-by-step guides across digital safety, everyday tech, AI, and creator tools.',
        pt: 'Explore todos os 25 guias passo a passo sobre segurança digital, tecnologia no dia a dia, IA e ferramentas criativas.'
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
        en: 'Use ChatGPT and Gemini like a helpful assistant for emails, PDFs, trips, budgets, images, and fact-checking.',
        pt: 'Use o ChatGPT e o Gemini como um assistente útil para emails, PDFs, viagens, orçamentos, imagens e verificação de factos.'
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
       1. SCAM SHIELD & DIGITAL SAFETY (6 TUTORIALS)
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

    /* =====================================================================
       2. SMARTPHONE & PC EVERYDAY MASTERY (5 TUTORIALS)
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

    /* =====================================================================
       3. AI MADE SIMPLE (6 TUTORIALS)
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

    /* =====================================================================
       4. FREE CREATOR TOOLS MASTERY (4 TUTORIALS)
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

    /* =====================================================================
       5. HONEST DIGITAL SKILLS & SAVING MONEY (4 TUTORIALS)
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
    }
  ];

  global.ACADEMY_CATEGORIES = ACADEMY_CATEGORIES;
  global.ACADEMY_TUTORIALS = ACADEMY_TUTORIALS;
})(typeof window !== 'undefined' ? window : globalThis);
