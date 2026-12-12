/* MIA FUTURE · Desafio do dia — adivinha a palavra de tecnologia (uma por dia, igual para todos) */
(function(){
  'use strict';
  var T=MG.t,cv=document.getElementById('cv'),stage=document.getElementById('stage'),c=cv.getContext('2d'),ov=document.getElementById('ov'),ovb=document.getElementById('ov-box');
  var S=MG.fit(cv,stage,function(w){return w<560?1.12:2.0},function(){return Math.max(290,window.innerHeight-420)});
  var FX=new MG.Particles();
  /* palavra|como se escreve|dica verdadeira */
  var PT5=['DADOS|dados|Os teus dados pessoais valem dinheiro para os burlões. Partilha só o necessário.','CHAVE|chave|Uma chave de acesso (passkey) substitui a palavra-passe e é muito difícil de roubar com phishing.','SENHA|senha|Nunca digas a tua senha a ninguém ao telefone, nem a quem diz ser do banco.','VIRUS|vírus|Um vírus informático é um programa que se copia para outros ficheiros ou computadores.','NUVEM|nuvem|Guardar "na nuvem" quer dizer guardar em computadores de uma empresa, através da internet.','PIXEL|píxel|Um píxel é o ponto mais pequeno de uma imagem num ecrã.','BURLA|burla|Nenhum banco pede o PIN ou códigos de confirmação por SMS ou por telefone.','FALSO|falso|Um site falso também pode ter o cadeado (https). O cadeado não prova que é honesto.','EMAIL|e-mail|Vê sempre o endereço completo de quem envia, não só o nome que aparece.','SINAL|sinal|Na dúvida, desliga e liga tu para o número oficial da empresa.','CLONE|clone|A IA consegue imitar vozes. Combina uma palavra secreta com a família.','ANEXO|anexo|Não abras anexos inesperados, mesmo que pareçam faturas.','AVISO|aviso|Mensagens com pressa ("só hoje!", "conta bloqueada") são um sinal clássico de burla.','BANCO|banco|O teu banco nunca te pede para mudar dinheiro para uma "conta segura".','CONTA|conta|Ativa a verificação em dois passos nas tuas contas mais importantes.','PAGAR|pagar|No MB WAY, nunca é preciso o PIN para receber dinheiro.','TEXTO|texto|Modelos de IA como o ChatGPT escrevem texto prevendo, pedaço a pedaço, o que vem a seguir.','LOGIN|login|Usa uma palavra-passe diferente em cada site importante.','VIDEO|vídeo|Vídeos falsos feitos com IA chamam-se "deepfakes".','AUDIO|áudio|Uma mensagem de voz pode ser falsa: confirma ligando para o número que já conheces.','MOTOR|motor|Um motor de busca, como o Google, procura páginas na internet por ti.','TECLA|tecla|Ctrl + F (ou Cmd + F no Mac) procura uma palavra numa página.','REDES|redes|As redes sociais são um lugar comum de anúncios falsos de investimento.','FOTOS|fotos|As fotos podem guardar o local onde foram tiradas (dados EXIF).','DISCO|disco|Faz cópias de segurança: o ideal é ter os ficheiros importantes em dois sítios.','CHIPS|chips|Os chips dos computadores modernos têm milhares de milhões de transístores.','PILHA|pilha|Pilhas e baterias não vão para o lixo comum: há pontos de recolha.','CABOS|cabos|A maior parte da internet entre continentes passa por cabos no fundo do mar.','PRAZO|prazo|Prazos muito curtos ("paga em 24 horas") servem para não te deixar pensar.','LISTA|lista|Guarda uma lista dos números oficiais do teu banco e da tua operadora.','JOGOS|jogos|Os primeiros videojogos nasceram em computadores de universidades, nos anos 50 e 60.','TOQUE|toque|Um toque num link basta para abrir um site falso: pensa antes de tocar.','CARTA|carta|Desconfia de SMS com links para pagar "taxas" de encomendas.','LINHA|linha|A Linha Internet Segura (APAV) é gratuita: 800 21 90 90.','MAPAS|mapas|O GPS do telemóvel funciona com sinais de satélites.'];
  var EN5=['PHISH|phish|Phishing means fake messages that try to steal your passwords or money.','VIRUS|virus|A computer virus is a program that copies itself into other files or computers.','TOKEN|token|AI models read text in small pieces called tokens.','PIXEL|pixel|A pixel is the smallest dot of an image on a screen.','CLOUD|cloud|"The cloud" just means a company\'s computers, reached over the internet.','LOGIN|login|Use a different password for every important account.','EMAIL|email|Always check the full sender address, not just the display name.','SPOOF|spoof|Caller ID can be spoofed: a call can show your bank\'s number and still be fake.','BYTES|bytes|One byte is 8 bits.','MODEL|model|An AI model learns patterns from huge amounts of example data.','ROBOT|robot|The word "robot" comes from a 1920 Czech play by Karel Čapek.','CHIPS|chips|Modern computer chips hold billions of transistors.','LINKS|links|Press and hold (or hover over) a link to see where it really goes.','CACHE|cache|A cache keeps copies of data so things load faster next time.','PATCH|patch|Security patches fix holes that criminals use. Install updates promptly.','ALERT|alert|Urgent alerts ("account locked!") are a classic scam pressure trick.','TRUST|trust|Scammers borrow trust: logos and names are easy to copy.','CLONE|clone|AI can copy a voice from a short recording. Agree a family safe word.','VOICE|voice|If a voice message asks for money, hang up and call back on a number you already know.','PRIZE|prize|If you did not enter a draw, you did not win a prize.','WORMS|worms|A worm is malware that spreads across networks by itself.','QUERY|query|A search query is the words you type into a search engine.','INPUT|input|Never type your bank PIN into a website you reached from a text message.','DEBUG|debug|In 1947 a real moth was found in the Harvard Mark II computer and logged as a "bug".','MOUSE|mouse|The computer mouse was invented by Douglas Engelbart\'s team in the 1960s.','AUDIO|audio|Audio deepfakes can copy someone\'s voice. Check with a call back.','VIDEO|video|Fake videos made with AI are called deepfakes.','MEDIA|media|Social media is a common place for fake investment ads.','CODES|codes|Never share a one-time code someone texts you: it is the key to your account.','BANKS|banks|Your bank will never ask you to move money to a "safe account".','FRAUD|fraud|In the UK you can report fraud to Report Fraud on 0300 123 2040.','SMART|smart|Smart speakers wait for a wake word before they start sending what you say.','DRONE|drone|In the EU, most drones with a camera or weighing 250 g or more need the operator to register.','LASER|laser|Laser printers use static electricity and fine toner powder.','ADMIN|admin|Use a normal (non-admin) account for everyday computer use when you can.'];
  var PT4=['REDE|rede|Uma rede liga computadores para partilharem informação.','BYTE|byte|Um byte tem 8 bits.','CHIP|chip|Um chip é um circuito minúsculo que faz contas muito depressa.','ISCA|isca|Phishing vem de "pescar": a mensagem falsa é a isca.','SITE|site|Escreve tu o endereço do site do banco, em vez de clicares em links.','FOTO|foto|Uma foto pode ser alterada ou criada por IA.','LINK|link|Um link pode mostrar um texto e levar a outro sítio.','SPAM|spam|Spam é correio que não pediste. Não respondas: confirma que existes.','WIFI|wi-fi|Em Wi-Fi público, evita entrar no banco.','ECRA|ecrã|O ecrã tátil reage ao toque do dedo.','DICA|dica|Na dúvida, pergunta a alguém de confiança antes de pagar.','BLOG|blog|Um blog é um site com artigos, do mais recente para o mais antigo.'];
  var EN4=['BYTE|byte|One byte is 8 bits.','CHIP|chip|A chip is a tiny circuit that does maths very fast.','SPAM|spam|Spam is mail you did not ask for. Do not reply: it confirms you exist.','LINK|link|A link can show one text and take you somewhere else.','SITE|site|Type your bank\'s address yourself instead of clicking links.','WIFI|wi-fi|On public Wi-Fi, avoid online banking.','CODE|code|Computer code is a list of instructions a computer follows.','DATA|data|Your personal data is valuable. Share only what is needed.','HACK|hack|Most account "hacks" start with a stolen or guessed password.','BAIT|bait|Phishing comes from "fishing": the fake message is the bait.','MAIL|mail|Real companies rarely ask you to "verify" your account by email link.','BLOG|blog|A blog is a website with posts, newest first.'];
  var PT6=['FILTRO|filtro|O filtro de spam separa o correio suspeito.','ALERTA|alerta|Alertas a dizer "conta bloqueada" são uma isca comum.','CODIGO|código|Nunca dês a ninguém um código que recebeste por SMS.','PERFIL|perfil|Perfis falsos copiam fotos de pessoas reais.','ROUTER|router|Muda a palavra-passe que vem de fábrica no router de casa.','TABLET|tablet|Um tablet também precisa de atualizações.','CIFRAR|cifrar|Cifrar é baralhar a informação para só quem tem a chave a ler.','BACKUP|backup|Um backup é uma cópia de segurança dos teus ficheiros.','GRAVAR|gravar|Antes de gravar alguém numa chamada, pede autorização.','DIGITO|dígito|O PIN do cartão tem normalmente 4 dígitos: guarda-o só na memória.','PIRATA|pirata|Programas pirateados trazem muitas vezes vírus escondidos.','ONLINE|online|Online quer dizer ligado à internet.'];
  var EN6=['SCREEN|screen|A screen lock stops strangers using your phone.','ROUTER|router|Change the factory password on your home router.','BACKUP|backup|A backup is a safety copy of your files.','TABLET|tablet|Tablets need updates too.','FILTER|filter|A spam filter sorts out suspicious mail.','SECURE|secure|"Secure" in an email subject does not make it safe.','CIPHER|cipher|A cipher scrambles information so only someone with the key can read it.','SERVER|server|A server is a computer that serves websites or files to others.','ONLINE|online|Online means connected to the internet.','PLUGIN|plugin|Only install browser plugins you really need, from trusted stores.','UPDATE|update|Updates fix security holes. Turn on automatic updates.','PHONES|phones|Phones can be tracked if lost: turn on "Find my device".'];
  function parse(a){return a.map(function(s){var p=s.split('|');return {w:p[0],show:p[1],tip:p[2]}})}
  var L5={pt:parse(PT5),en:parse(EN5)},L4={pt:parse(PT4),en:parse(EN4)},L6={pt:parse(PT6),en:parse(EN6)};
  function shuffled(arr,seed){var a=arr.slice(),s=seed;for(var i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;var j=Math.floor(s/233280*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
  var EPOCH=MG.dayNum('2026-12-01');
  function puzzleNo(){return MG.dayNum(MG.today())-EPOCH+1}
  function dailyWord(lang){var list=shuffled(L5[lang],lang==='pt'?7:11);var n=puzzleNo();return list[((n-1)%list.length+list.length)%list.length]}

  var SV=MG.get('daily',{best:{wins:0,played:0,trainWins:0,nohint:0},dist:[0,0,0,0,0,0],streak:{last:null,count:0,best:0},days:{},train:{level:1,word:null,guesses:[],done:false,hints:[]}});
  SV.days=SV.days||{};SV.train=SV.train||{level:1,guesses:[],hints:[]};SV.dist=SV.dist||[0,0,0,0,0,0];
  var mode='daily',G=null,cur='',anim=null,shakeRow=0,tt=0,t0=performance.now();

  function setup(){
    var lang=MG.lang();
    if(mode==='daily'){var key=lang+':'+MG.today(),w=dailyWord(lang);var d=SV.days[key]||(SV.days[key]={guesses:[],done:false,won:false,hints:[]});G={word:w,rec:d,key:key,len:5}}
    else{var tr=SV.train;var len=tr.level<=5?4:(tr.level<=15?5:6);var list=(len===4?L4:len===5?L5:L6)[lang];
      if(!tr.word||tr.done||tr.lang!==lang||tr.word.length!==len){var today=dailyWord(lang).w,pick;do{pick=list[(Math.random()*list.length)|0]}while(pick.w===today&&list.length>1);tr.word=pick.w;tr.lang=lang;tr.guesses=[];tr.done=false;tr.won=false;tr.hints=[]}
      var wd=list.filter(function(x){return x.w===tr.word})[0]||list[0];G={word:wd,rec:tr,len:len}}
    cur='';paintKeys();paintHud();paintMode();
    if(G.rec.done)setTimeout(function(){endScreen(true)},400);
  }
  function maxHints(){return mode==='daily'?2:1}

  /* ---------- avaliação (com letras repetidas, como no original) ---------- */
  function score(guess,word){var res=Array(word.length).fill(0),cnt={};for(var i=0;i<word.length;i++){if(guess[i]===word[i])res[i]=2;else cnt[word[i]]=(cnt[word[i]]||0)+1}for(i=0;i<word.length;i++){if(res[i]!==2&&cnt[guess[i]]){res[i]=1;cnt[guess[i]]--}}return res}
  function keyState(){var st={};G.rec.guesses.forEach(function(g){var r=score(g,G.word.w);for(var i=0;i<g.length;i++){st[g[i]]=Math.max(st[g[i]]==null?-1:st[g[i]],r[i])}});return st}

  /* ---------- teclado ---------- */
  var kbd=document.getElementById('kbd');
  function buildKbd(){
    var rows=['QWERTYUIOP','ASDFGHJKL','>ZXCVBNM<'];
    kbd.innerHTML=rows.map(function(r){return '<div class="d-row">'+r.split('').map(function(k){if(k==='>')return '<button type="button" class="d-key wide" data-k="ENTER">'+T('ENVIAR','ENTER')+'</button>';if(k==='<')return '<button type="button" class="d-key wide" data-k="BACK" aria-label="'+T('Apagar','Delete')+'">'+T('APAGAR','DELETE')+'</button>';return '<button type="button" class="d-key" data-k="'+k+'">'+k+'</button>'}).join('')+'</div>'}).join('');
    kbd.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){press(b.dataset.k)}});paintKeys();
  }
  function paintKeys(){if(!G)return;var st=keyState();kbd.querySelectorAll('[data-k]').forEach(function(b){var k=b.dataset.k;b.classList.remove('s0','s1','s2');if(st[k]!=null)b.classList.add('s'+st[k])})}
  function norm(k){return k.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
  function press(k){
    if(!G||G.rec.done||anim)return;
    if(k==='ENTER')return submit();
    if(k==='BACK'){cur=cur.slice(0,-1);MG.sfx('key');return}
    k=norm(k);if(!/^[A-Z]$/.test(k)||cur.length>=G.len)return;cur+=k;MG.sfx('key');pop={row:G.rec.guesses.length,col:cur.length-1,t:.12};
  }
  var pop=null;
  window.addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;if(!ov.hidden&&!(G&&!G.rec.done))return;var k=e.key;if(k==='Enter')press('ENTER');else if(k==='Backspace')press('BACK');else if(k.length===1)press(k)});

  function submit(){
    if(cur.length<G.len){shakeRow=.4;MG.sfx('bad');MG.toast(T('Faltam letras.','Not enough letters.'));return}
    var g=cur;G.rec.guesses.push(g);cur='';var r=score(g,G.word.w);anim={row:G.rec.guesses.length-1,t:0,res:r};MG.sfx('flip');
    setTimeout(function(){
      anim=null;paintKeys();var won=r.every(function(x){return x===2}),lost=!won&&G.rec.guesses.length>=6;
      if(won||lost){G.rec.done=true;G.rec.won=won;finish(won)}
      persist();
    },G.len*230+380);
  }
  function persist(){MG.put('daily',SV)}
  function finish(won){
    if(mode==='daily'){
      SV.best.played=(SV.best.played||0)+1;
      if(won){SV.best.wins=(SV.best.wins||0)+1;SV.dist[G.rec.guesses.length-1]++;var s=SV.streak,t=MG.today();if(s.last&&MG.dayNum(t)-MG.dayNum(s.last)===1)s.count++;else if(s.last!==t)s.count=1;s.last=t;s.best=Math.max(s.best||0,s.count);
        MG.ach('day_first');if(G.rec.guesses.length<=2)MG.ach('day_two');if(s.count>=3)MG.ach('day_streak3');if(s.count>=7)MG.ach('day_streak7');
        if(!G.rec.hints.length){SV.best.nohint=(SV.best.nohint||0)+1;if(SV.best.nohint>=5)MG.ach('day_nohint')}}
      else{SV.streak.count=0}
    }else{
      if(won){SV.train.level++;SV.best.trainWins=(SV.best.trainWins||0)+1;if(SV.best.trainWins>=10)MG.ach('day_train10')}
    }
    if(won){MG.sfx('ach');confetti()}else MG.sfx('lose');
    paintHud();setTimeout(function(){endScreen(false)},700);
  }
  function confetti(){for(var i=0;i<4;i++)setTimeout(function(){FX.burst(S.w*(.2+Math.random()*.6),S.h*.3,{n:40,colors:['#e8c97e','#5fd39a','#9fd3ff','#ff8fc8','#f7f9fa'],speed:380,life:1.6,up:120})},i*180)}

  /* ---------- pista (power-up) ---------- */
  function hint(){
    if(!G||G.rec.done)return;if(G.rec.hints.length>=maxHints()){MG.toast(T('Já usaste as pistas desta palavra.','You have used all hints for this word.'));return}
    var known={};G.rec.guesses.forEach(function(g){var r=score(g,G.word.w);r.forEach(function(x,i){if(x===2)known[i]=1})});G.rec.hints.forEach(function(i){known[i]=1});
    var free=[];for(var i=0;i<G.len;i++)if(!known[i])free.push(i);if(!free.length)return;
    var p=free[(Math.random()*free.length)|0];G.rec.hints.push(p);MG.sfx('power');persist();paintHud();
    MG.toast(T('A letra n.º '+(p+1)+' é '+G.word.w[p]+'.','Letter '+(p+1)+' is '+G.word.w[p]+'.'),T('Pista','Hint'));
  }

  /* ---------- desenho do tabuleiro ---------- */
  var COLS={2:'#3a8f5f',1:'#b8902f',0:'#2a2a2d'};
  function draw(dt){
    var w=S.w,h=S.h;c.clearRect(0,0,w,h);
    var gr=c.createRadialGradient(w/2,h*.4,10,w/2,h*.4,Math.max(w,h)*.7);gr.addColorStop(0,'#111114');gr.addColorStop(1,'#060607');c.fillStyle=gr;c.fillRect(0,0,w,h);
    if(!G)return;
    var gap=Math.max(5,Math.min(9,w*.012)),pad=14,size=Math.min((w-pad*2-gap*(G.len-1))/G.len,(h-pad*2-gap*5)/6,76);
    var bw=size*G.len+gap*(G.len-1),bx=(w-bw)/2,by=(h-(size*6+gap*5))/2;
    for(var r=0;r<6;r++){
      var guess=G.rec.guesses[r],isCur=r===G.rec.guesses.length&&!G.rec.done,res=guess?score(guess,G.word.w):null;
      var sx=(isCur&&shakeRow>0)?Math.sin(shakeRow*60)*8*shakeRow:0;
      for(var col=0;col<G.len;col++){
        var x=bx+col*(size+gap)+sx,y=by+r*(size+gap),ch='',fill=null,border='rgba(247,249,250,.16)',sc=1;
        if(guess){ch=guess[col];
          if(anim&&anim.row===r){var lt=anim.t-col*.23;if(lt<0){fill=null;border='rgba(247,249,250,.45)'}else if(lt<.32){var k=lt/.32;sc=Math.abs(Math.cos(k*Math.PI));fill=k>.5?COLS[res[col]]:null;if(k<=.5)border='rgba(247,249,250,.45)'}else fill=COLS[res[col]]}
          else fill=COLS[res[col]]}
        else if(isCur&&col<cur.length){ch=cur[col];border='rgba(247,249,250,.55)';if(pop&&pop.row===r&&pop.col===col)sc=1+pop.t}
        c.save();c.translate(x+size/2,y+size/2);c.scale(1,sc);
        if(fill){c.fillStyle=fill;MG.rr(c,-size/2,-size/2,size,size,8);c.fill();if(fill===COLS[2]){c.shadowColor='#5fd39a';c.shadowBlur=12;c.strokeStyle='rgba(95,211,154,.5)';c.lineWidth=1;c.stroke();c.shadowBlur=0}}
        else{c.strokeStyle=border;c.lineWidth=2;MG.rr(c,-size/2+1,-size/2+1,size-2,size-2,8);c.stroke()}
        if(!ch&&isCur&&G.rec.hints.indexOf(col)>=0){c.fillStyle='rgba(232,201,126,.35)';c.font='600 '+Math.round(size*.5)+'px "JetBrains Mono", monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(G.word.w[col],0,2)}
        if(ch){c.fillStyle=fill===COLS[1]?'#090909':'#f7f9fa';c.font='600 '+Math.round(size*.52)+'px "JetBrains Mono", monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,2)}
        c.restore();
      }
    }
    FX.draw(c);
  }

  /* ---------- ecrãs ---------- */
  function grid(){return G.rec.guesses.map(function(g){return score(g,G.word.w).map(function(x){return x===2?'🟩':x===1?'🟨':'⬛'}).join('')}).join('\n')}
  function shareTxt(){
    var tries=G.rec.won?G.rec.guesses.length:'X';
    var head=mode==='daily'?T('MIA FUTURE · Desafio do dia #','MIA FUTURE · Daily challenge #')+puzzleNo()+' · '+tries+'/6'+(SV.streak.count?' · 🔥'+SV.streak.count:''):T('MIA FUTURE · Treino nível ','MIA FUTURE · Practice level ')+(SV.train.level-(G.rec.won?1:0))+' · '+tries+'/6';
    return head+(G.rec.hints.length?' · 💡'+G.rec.hints.length:'')+'\n'+grid();
  }
  function untilNext(){var now=new Date(),t=MG.today(),m=0;for(var i=1;i<=26*60;i++){if(MG.today(new Date(now.getTime()+i*60000))!==t){m=i;break}}return Math.floor(m/60)+' h '+(m%60)+' min'}
  function endScreen(quiet){
    var won=G.rec.won;
    ovb.innerHTML='<h2>'+(won?T('Acertaste!','You got it!'):T('Desta vez não','Not this time'))+'</h2><p>'+T('A palavra era ','The word was ')+'<b style="color:var(--bw-white);font-family:var(--font-mono);letter-spacing:.12em">'+G.word.show.toUpperCase()+'</b>.</p><p style="color:var(--angel)">💡 '+MG.esc(G.word.tip)+'</p><pre class="g-share-pre" style="text-align:center">'+grid()+'</pre>'+
      (mode==='daily'?'<p>'+T('Próximo desafio daqui a ','Next challenge in ')+untilNext()+'.</p>':'')+
      '<div class="row"><button type="button" class="bw-btn-box" id="d-share">📤 '+T('Partilhar','Share')+'</button><button type="button" class="bw-btn-box bw-btn-ghost" id="d-train">'+(mode==='daily'?'🏋️ '+T('Treinar mais','Practise more'):'▶ '+T('Próxima palavra','Next word'))+'</button><button type="button" class="bw-btn-box bw-btn-ghost" id="d-close">'+T('Ver tabuleiro','See board')+'</button></div>';
    ov.hidden=false;
    document.getElementById('d-share').onclick=function(){MG.share(shareTxt(),{page:'games-daily.html'})};
    document.getElementById('d-train').onclick=function(){ov.hidden=true;mode='train';setup()};
    document.getElementById('d-close').onclick=function(){ov.hidden=true};
  }
  function paintHud(){
    var h=document.getElementById('day-hud');if(!G)return;
    h.innerHTML=(mode==='daily'?'<span>'+T('Desafio','Challenge')+' <b>#'+puzzleNo()+'</b></span><span>'+MG.today()+'</span>':'<span>'+T('Treino · nível','Practice · level')+' <b>'+SV.train.level+'</b></span><span>'+G.len+' '+T('letras','letters')+'</span>')+'<span>🔥 <b>'+(SV.streak.count||0)+'</b> '+T('dias seguidos','days in a row')+'</span><span>'+T('Vitórias','Wins')+' <b>'+(SV.best.wins||0)+'</b></span>';
    document.getElementById('hint-n').textContent='('+(maxHints()-G.rec.hints.length)+')';
  }
  function paintMode(){document.getElementById('btn-mode').innerHTML=mode==='daily'?'🏋️ <span class="pt">Treino</span><span class="en">Practice</span>':'📅 <span class="pt">Desafio de hoje</span><span class="en">Today\'s challenge</span>'}
  function help(){
    var ex=function(l,cls){return '<span style="display:inline-flex;width:40px;height:40px;align-items:center;justify-content:center;border-radius:7px;margin:2px;font-family:var(--font-mono);font-weight:600;background:'+(cls==2?'#3a8f5f':cls==1?'#b8902f':'#2a2a2d')+';color:'+(cls==1?'#090909':'#fff')+'">'+l+'</span>'};
    MG.modal(T('Como jogar','How to play'),'<p style="font-size:17px;line-height:1.55">'+T('Adivinha a palavra de tecnologia em 6 tentativas. Escreve uma palavra e carrega em ENVIAR. As cores ajudam:','Guess the tech word in 6 tries. Type a word and press ENTER. The colours help:')+'</p><p>'+ex('B',2)+' '+T('letra certa no sítio certo','right letter, right place')+'<br>'+ex('U',1)+' '+T('a letra existe, mas noutro sítio','the letter is in the word, somewhere else')+'<br>'+ex('R',0)+' '+T('a letra não existe','the letter is not in the word')+'</p><p style="font-size:16px;line-height:1.55;color:var(--bw-muted)">'+T('Há uma palavra nova por dia, igual para todos. Não precisas de acentos. Tens 2 pistas por dia. No Treino jogas quantas vezes quiseres e as palavras ficam mais longas à medida que sobes de nível.','There is a new word every day, the same for everyone. You can use 2 hints a day. In Practice you can play as often as you like, and words get longer as you level up.')+'</p>');
  }
  function stats(){
    var b=SV.best,p=b.played||0,wp=p?Math.round((b.wins||0)/p*100):0,mx=Math.max.apply(null,SV.dist.concat([1]));
    MG.modal(T('Estatísticas','Stats'),'<div class="g-ach-grid" style="grid-template-columns:repeat(4,1fr)">'+[[p,T('jogos','played')],[wp+'%',T('vitórias','wins')],[SV.streak.count||0,T('seguidos','streak')],[SV.streak.best||0,T('melhor','best')]].map(function(x){return '<div class="g-ach" style="text-align:center"><b style="font-size:24px;color:var(--bw-white)">'+x[0]+'</b>'+x[1]+'</div>'}).join('')+'</div><p class="bw-sec-label" style="margin-top:16px">'+T('Tentativas','Guesses')+'</p>'+SV.dist.map(function(n,i){return '<div style="display:flex;align-items:center;gap:8px;margin:5px 0;font-family:var(--font-mono)"><span style="width:14px">'+(i+1)+'</span><span style="height:24px;min-width:26px;width:'+Math.max(8,n/mx*100)+'%;background:'+(n?'#3a8f5f':'#2a2a2d')+';border-radius:5px;display:flex;align-items:center;justify-content:flex-end;padding-right:6px">'+n+'</span></div>'}).join('')+'<p class="g-note">'+T('Treino: ','Practice: ')+(b.trainWins||0)+T(' palavras resolvidas, nível ',' words solved, level ')+SV.train.level+'.</p>');
  }

  /* ---------- arranque ---------- */
  document.getElementById('btn-hint').onclick=hint;
  document.getElementById('btn-mode').onclick=function(){ov.hidden=true;mode=mode==='daily'?'train':'daily';setup()};
  document.getElementById('btn-help').onclick=help;
  document.getElementById('btn-stats').onclick=stats;
  MG.bindMute(document.getElementById('g-mute'));
  document.getElementById('g-ach').onclick=function(){MG.showAch('daily')};
  MG.cloud.mount(document.getElementById('g-account'),true);
  MG.cloud.afterSync=function(){SV=MG.get('daily',SV);setup()};
  MG.onLang(function(){ov.hidden=true;buildKbd();setup()});
  function frame(now){var dt=Math.min(.05,(now-t0)/1000);t0=now;tt+=dt;if(anim)anim.t+=dt;if(shakeRow>0)shakeRow-=dt;if(pop){pop.t-=dt;if(pop.t<=0)pop=null}FX.update(dt);draw(dt);requestAnimationFrame(frame)}
  buildKbd();setup();
  if(!SV.seenHelp){SV.seenHelp=1;persist();setTimeout(help,500)}
  requestAnimationFrame(frame);
})();
