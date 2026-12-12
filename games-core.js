/* MIA FUTURE · Jogos — núcleo partilhado: idioma, gravação, conquistas, som, partículas, partilha.
   Sem bibliotecas externas e sem rastreio. */
(function(){
  'use strict';
  var KEY='mia_games_v1', MUTE='mia_games_mute';
  var MG=window.MG={};

  /* ---------- idioma (segue o seletor do site: html[lang]) ---------- */
  MG.lang=function(){return ((document.documentElement.lang||'')+'').toLowerCase().indexOf('pt')===0?'pt':'en'};
  MG.t=function(pt,en){return MG.lang()==='pt'?pt:en};
  var langCbs=[];
  MG.onLang=function(fn){langCbs.push(fn)};
  new MutationObserver(function(){langCbs.forEach(function(f){try{f(MG.lang())}catch(e){}})}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  /* ---------- datas (dia de Lisboa, igual para todos) ---------- */
  MG.today=function(d){
    try{var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit'}).format(d||new Date());return p}catch(e){return (d||new Date()).toISOString().slice(0,10)}
  };
  MG.dayNum=function(s){var a=s.split('-');return Math.round(Date.UTC(+a[0],+a[1]-1,+a[2])/864e5)};

  /* ---------- gravação local (e nuvem, via games-cloud.js) ---------- */
  function blank(){return {v:1,updated:0,owner:null,games:{},ach:{}}}
  function load(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===1){s.games=s.games||{};s.ach=s.ach||{};return s}}catch(e){}return blank()}
  var SAVE=load();
  MG.raw=function(){return SAVE};
  MG.replace=function(s){SAVE=s;persist(true)};
  function persist(silent){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){} if(!silent&&MG.cloud&&MG.cloud.queue)MG.cloud.queue()}
  MG.get=function(g,def){if(!SAVE.games[g])SAVE.games[g]=def?JSON.parse(JSON.stringify(def)):{};return SAVE.games[g]};
  MG.put=function(g,obj){obj.updated=Date.now();SAVE.games[g]=obj;SAVE.updated=obj.updated;persist()};
  /* fusão: o mais recente é a base; recordes ficam com o máximo; conquistas somam-se */
  MG.merge=function(a,b){
    a=a||blank();b=b||blank();var out=blank();out.owner=a.owner||b.owner;out.updated=Math.max(a.updated||0,b.updated||0);
    var keys={};Object.keys(a.games||{}).concat(Object.keys(b.games||{})).forEach(function(k){keys[k]=1});
    Object.keys(keys).forEach(function(k){
      var x=(a.games||{})[k],y=(b.games||{})[k];
      if(!x||!y){out.games[k]=JSON.parse(JSON.stringify(x||y));return}
      var base=JSON.parse(JSON.stringify((x.updated||0)>=(y.updated||0)?x:y));
      var bx=x.best||{},by=y.best||{};base.best=base.best||{};
      Object.keys(bx).concat(Object.keys(by)).forEach(function(n){var v=Math.max(+bx[n]||0,+by[n]||0);base.best[n]=v});
      if(x.streak&&y.streak){base.streak=base.streak||{};base.streak.best=Math.max(x.streak.best||0,y.streak.best||0)}
      out.games[k]=base;
    });
    [a.ach||{},b.ach||{}].forEach(function(src){Object.keys(src).forEach(function(id){if(!out.ach[id]||src[id]<out.ach[id])out.ach[id]=src[id]})});
    return out;
  };
  /* sequência de dias (streak) */
  MG.markDay=function(obj){
    var t=MG.today(),s=obj.streak=obj.streak||{last:null,count:0,best:0};
    if(s.last===t)return s;
    if(s.last&&MG.dayNum(t)-MG.dayNum(s.last)===1)s.count++;else s.count=1;
    s.last=t;if(s.count>s.best)s.best=s.count;return s;
  };

  /* ---------- conquistas ---------- */
  MG.ACH={
    pet_hello:['pet','Olá, pequenote!','Hello, little one!','Adotaste o teu pet de IA.','You adopted your AI pet.'],
    pet_feed10:['pet','Bem alimentado','Well fed','Deste 10 refeições de dados.','You served 10 data meals.'],
    pet_evolve1:['pet','Primeira evolução','First evolution','O teu pet saiu do ovo.','Your pet hatched.'],
    pet_teen:['pet','A crescer','Growing up','O teu pet chegou a jovem.','Your pet became a teen.'],
    pet_adult:['pet','IA adulta','Grown-up AI','O teu pet chegou à forma final.','Your pet reached its final form.'],
    pet_quiz5:['pet','Bom professor','Great teacher','5 respostas certas seguidas.','5 right answers in a row.'],
    pet_clean:['pet','Antivírus humano','Human antivirus','Limpeza sem deixar fugir nenhum vírus.','A clean-up with no virus escaping.'],
    pet_catch30:['pet','Mãos rápidas','Quick hands','30 bits apanhados num só jogo.','30 bits caught in one game.'],
    pet_streak3:['pet','3 dias seguidos','3 days in a row','Cuidaste do pet 3 dias seguidos.','You cared for your pet 3 days in a row.'],
    pet_streak7:['pet','Uma semana inteira','A whole week','7 dias seguidos com o teu pet.','7 days in a row with your pet.'],
    pet_card:['pet','Pet famoso','Famous pet','Partilhaste o cartão do teu pet.','You shared your pet card.'],
    def_first:['defender','Primeiro bloqueio','First block','Bloqueaste a primeira ameaça.','You blocked your first threat.'],
    def_lvl5:['defender','Nível 5','Level 5','Chegaste ao nível 5.','You reached level 5.'],
    def_lvl10:['defender','Nível 10','Level 10','Chegaste ao nível 10.','You reached level 10.'],
    def_boss1:['defender','Adeus, Rei do Phishing','Bye, Phishing King','Venceste o primeiro chefe.','You beat the first boss.'],
    def_boss2:['defender','Cadeado partido','Lock broken','Venceste o chefe Ransomware.','You beat the Ransomware boss.'],
    def_combo25:['defender','Combo 25','Combo 25','25 bloqueios seguidos sem falhar.','25 blocks in a row without a miss.'],
    def_clean:['defender','Olho de águia','Eagle eye','Um nível inteiro sem bloquear mensagens boas.','A whole level without blocking good messages.'],
    def_upg5:['defender','Servidor reforçado','Hardened server','Compraste 5 melhorias.','You bought 5 upgrades.'],
    day_first:['daily','Primeiro desafio','First challenge','Resolveste o teu primeiro desafio.','You solved your first challenge.'],
    day_two:['daily','Génio','Genius','Acertaste em 2 tentativas ou menos.','You got it in 2 tries or fewer.'],
    day_streak3:['daily','3 dias seguidos','3 days in a row','3 desafios do dia seguidos.','3 daily challenges in a row.'],
    day_streak7:['daily','Semana perfeita','Perfect week','7 desafios do dia seguidos.','7 daily challenges in a row.'],
    day_nohint:['daily','Sem ajudas','No help needed','5 vitórias sem usar pistas.','5 wins without hints.'],
    day_train10:['daily','Treino a sério','Serious training','10 palavras resolvidas no treino.','10 words solved in practice.']
  };
  MG.hasAch=function(id){return !!SAVE.ach[id]};
  MG.ach=function(id){
    if(SAVE.ach[id]||!MG.ACH[id])return false;
    SAVE.ach[id]=Date.now();persist();
    var a=MG.ACH[id];MG.toast(MG.t(a[1],a[2]),MG.t('Conquista','Achievement'));MG.sfx('ach');return true;
  };

  /* ---------- toast e modais ---------- */
  function wrap(){var w=document.querySelector('.g-toast-wrap');if(!w){w=document.createElement('div');w.className='g-toast-wrap';w.setAttribute('aria-live','polite');document.body.appendChild(w)}return w}
  MG.toast=function(text,label){var d=document.createElement('div');d.className='g-toast';d.innerHTML=(label?'<small>'+esc(label)+'</small>':'')+esc(text);wrap().appendChild(d);setTimeout(function(){d.remove()},3200)};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  MG.esc=esc;
  MG.modal=function(title,html){
    var m=document.getElementById('g-modal');
    if(!m){m=document.createElement('div');m.id='g-modal';m.className='g-modal';m.hidden=true;m.innerHTML='<div class="g-modal-box" role="dialog" aria-modal="true"><div class="g-modal-top"><strong id="g-modal-title"></strong><button type="button" class="bw-btn-box" id="g-modal-close"></button></div><div id="g-modal-body"></div></div>';document.body.appendChild(m);
      m.addEventListener('click',function(e){if(e.target===m)m.hidden=true});document.getElementById('g-modal-close').onclick=function(){m.hidden=true}}
    document.getElementById('g-modal-title').textContent=title;document.getElementById('g-modal-close').textContent=MG.t('Fechar','Close');
    document.getElementById('g-modal-body').innerHTML=html;m.hidden=false;return m;
  };
  MG.closeModal=function(){var m=document.getElementById('g-modal');if(m)m.hidden=true};

  /* ---------- partilha: WhatsApp + copiar (+ partilha nativa) ---------- */
  MG.share=function(text,opts){
    opts=opts||{};
    var url='https://miafuture.com/'+(opts.page||'games.html');
    var full=text+'\n'+url;
    var html='<pre class="g-share-pre">'+esc(full)+'</pre><div class="g-share-btns">'+
      '<a class="bw-btn-box g-wa" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(full)+'">WhatsApp</a>'+
      '<button type="button" class="bw-btn-box bw-btn-ghost" id="g-copy">'+MG.t('Copiar texto','Copy text')+'</button>'+
      (navigator.share?'<button type="button" class="bw-btn-box bw-btn-ghost" id="g-native">'+MG.t('Mais opções','More options')+'</button>':'')+
      (opts.image?'<a class="bw-btn-box bw-btn-ghost" download="'+(opts.filename||'mia-future.png')+'" href="'+opts.image+'">'+MG.t('Guardar imagem','Save image')+'</a>':'')+
      '</div>'+(opts.image?'<img alt="" src="'+opts.image+'" style="width:100%;margin-top:14px;border-radius:12px;border:1px solid var(--bw-line)">':'');
    MG.modal(MG.t('Partilhar','Share'),html);
    document.getElementById('g-copy').onclick=function(){copy(full);MG.toast(MG.t('Copiado!','Copied!'))};
    var n=document.getElementById('g-native');if(n)n.onclick=function(){navigator.share({text:full}).catch(function(){})};
    if(opts.onShare)opts.onShare();
  };
  function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).catch(function(){fallback(t)})}else fallback(t)}
  function fallback(t){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}

  /* ---------- som (sintetizado, sem ficheiros) ---------- */
  var AC=null;MG.muted=localStorage.getItem(MUTE)==='1';
  function ac(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}
  function tone(f,d,type,vol,to,delay){var a=ac();if(!a)return;var t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
  function noise(d,vol){var a=ac();if(!a)return;var n=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),c=n.getChannelData(0);for(var i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);var s=a.createBufferSource(),g=a.createGain();s.buffer=n;g.gain.value=vol||.12;s.connect(g);g.connect(a.destination);s.start()}
  var SFX={
    tap:function(){tone(660,.06,'square',.05)},
    zap:function(){tone(880,.12,'sawtooth',.06,220)},
    boom:function(){noise(.25,.14);tone(120,.25,'sine',.12,40)},
    hurt:function(){tone(200,.3,'square',.08,70)},
    good:function(){tone(523,.09,'sine',.1);tone(784,.12,'sine',.1,null,.08)},
    bad:function(){tone(300,.15,'triangle',.1,180)},
    eat:function(){tone(420,.07,'square',.06,620);tone(520,.07,'square',.06,760,.08)},
    power:function(){tone(400,.35,'sine',.1,1200)},
    ach:function(){[523,659,784,1046].forEach(function(f,i){tone(f,.16,'triangle',.09,null,i*.09)})},
    level:function(){[392,523,659,784].forEach(function(f,i){tone(f,.14,'square',.06,null,i*.1)})},
    lose:function(){[392,330,262].forEach(function(f,i){tone(f,.25,'triangle',.1,null,i*.18)})},
    key:function(){tone(1200,.03,'square',.03)},
    flip:function(){tone(700,.05,'sine',.06,900)}
  };
  MG.sfx=function(n){if(MG.muted||!SFX[n])return;try{SFX[n]()}catch(e){}};
  MG.setMuted=function(m){MG.muted=m;localStorage.setItem(MUTE,m?'1':'0');document.querySelectorAll('[data-mute-label]').forEach(paintMute)};
  function paintMute(b){b.innerHTML=MG.muted?'🔇 <span class="pt">Som desligado</span><span class="en">Sound off</span>':'🔊 <span class="pt">Som ligado</span><span class="en">Sound on</span>';b.setAttribute('aria-pressed',MG.muted?'true':'false')}
  MG.bindMute=function(btn){btn.setAttribute('data-mute-label','1');paintMute(btn);btn.onclick=function(){MG.setMuted(!MG.muted);if(!MG.muted)MG.sfx('tap')}};

  /* ---------- partículas ---------- */
  MG.Particles=function(){this.p=[]};
  MG.Particles.prototype.burst=function(x,y,o){o=o||{};var n=o.n||16;for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,s=(o.speed||160)*(.35+Math.random()*.9);this.p.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(o.up||0),life:(o.life||.7)*(.6+Math.random()*.6),max:0,size:(o.size||3)*(.6+Math.random()*.8),color:o.colors?o.colors[i%o.colors.length]:(o.color||'#e8c97e'),g:o.grav==null?260:o.grav,ch:o.chars?o.chars[(Math.random()*o.chars.length)|0]:null})}this.p.forEach(function(q){if(!q.max)q.max=q.life})};
  MG.Particles.prototype.text=function(x,y,txt,color){this.p.push({x:x,y:y,vx:0,vy:-60,life:1,max:1,size:18,color:color||'#e8c97e',g:0,txt:txt})};
  MG.Particles.prototype.update=function(dt){var p=this.p;for(var i=p.length-1;i>=0;i--){var q=p[i];q.life-=dt;if(q.life<=0){p.splice(i,1);continue}q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.985}};
  MG.Particles.prototype.draw=function(c){this.p.forEach(function(q){var a=Math.max(0,q.life/q.max);c.globalAlpha=a;c.fillStyle=q.color;if(q.txt){c.font='600 '+q.size+'px Inter, sans-serif';c.textAlign='center';c.fillText(q.txt,q.x,q.y)}else if(q.ch){c.font='500 '+(q.size*4)+'px "JetBrains Mono", monospace';c.textAlign='center';c.fillText(q.ch,q.x,q.y)}else{c.beginPath();c.arc(q.x,q.y,q.size,0,7);c.fill()}});c.globalAlpha=1};

  /* ---------- canvas que se ajusta ao ecrã (nítido em telemóveis) ---------- */
  MG.fit=function(canvas,stage,ratio,maxH){
    var st={w:0,h:0,dpr:1};
    function r(){var w=stage.clientWidth,rt=typeof ratio==='function'?ratio(w):ratio,h=Math.round(w/rt);var mh=maxH?maxH():0;if(mh&&h>mh)h=mh;stage.style.height=h+'px';var d=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);st.w=w;st.h=h;st.dpr=d;canvas.getContext('2d').setTransform(d,0,0,d,0,0);if(st.onresize)st.onresize()}
    window.addEventListener('resize',r);r();return st;
  };
  MG.pointer=function(canvas,fn){
    function at(e){var r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
    canvas.addEventListener('pointerdown',function(e){e.preventDefault();var p=at(e);fn('down',p.x,p.y,e)});
    canvas.addEventListener('pointermove',function(e){var p=at(e);fn('move',p.x,p.y,e)});
    window.addEventListener('pointerup',function(e){var p=at(e);fn('up',p.x,p.y,e)});
  };
  MG.rr=function(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};

  /* ---------- link "Jogos" no menu (o menu do site é refeito pelo mia-future-fx.js) ---------- */
  function navGames(){var n=document.querySelector('.v3-nav-inner .v3-links');if(!n||n.querySelector('.g-nav-games,[data-nav-id="games"]'))return;n.querySelectorAll('a.active').forEach(function(a){a.classList.remove('active')});var a=document.createElement('a');a.href='games.html';a.className='active g-nav-games';a.innerHTML='<span class="pt">Jogos</span><span class="en">Games</span>';n.appendChild(a)}
  window.addEventListener('load',function(){navGames();setTimeout(navGames,400)});

  /* ---------- painel de conquistas ---------- */
  MG.showAch=function(game){
    var html='<div class="g-ach-grid">'+Object.keys(MG.ACH).filter(function(id){return !game||MG.ACH[id][0]===game}).map(function(id){var a=MG.ACH[id],on=MG.hasAch(id);return '<div class="g-ach'+(on?' on':'')+'"><b>'+(on?'✓ ':'🔒 ')+esc(MG.t(a[1],a[2]))+'</b>'+esc(MG.t(a[3],a[4]))+'</div>'}).join('')+'</div>';
    MG.modal(MG.t('Conquistas','Achievements'),html);
  };
})();
