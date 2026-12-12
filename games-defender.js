/* MIA FUTURE · Cyber Defender — arcade: trava e-mails falsos e vírus antes de chegarem ao servidor da Mia */
(function(){
  'use strict';
  var T=MG.t,cv=document.getElementById('cv'),stage=document.getElementById('stage'),c=cv.getContext('2d'),ov=document.getElementById('ov'),ovb=document.getElementById('ov-box');
  var S=MG.fit(cv,stage,function(w){return w<640?0.72:16/9},function(){return Math.max(320,window.innerHeight-250)});
  var FX=new MG.Particles();
  var save=MG.get('defender',{best:{score:0,level:0},checkpoint:1,bought:0,plays:0});
  var PH_PT=['CTT: encomenda retida. Pague 1,99 €','Banco: a sua conta foi bloqueada','Olá mãe, mudei de número','Finanças: tem um reembolso à espera','Ganhou um iPhone! Clique já','MB WAY: confirme o pagamento','Netflix: pagamento recusado','A sua caixa de correio está cheia','Segurança Social: atualize os dados','Multa por pagar: regularize hoje'];
  var PH_EN=['Royal Mail: pay £1.99 to redeliver','Your bank account is locked','Hi Mum, this is my new number','HMRC: tax refund waiting','You won an iPhone! Click now','PayPal: unusual sign-in','Netflix: payment declined','Your mailbox is full','USPS: package on hold','Unpaid fine: settle today'];
  var GD_PT=['Avó: fotos do almoço de domingo','Ana: chego às 8, guarda lugar','Clube de leitura: reunião 5.ª','Filho: obrigado pela prenda!','Vizinha: tenho a sua encomenda'];
  var GD_EN=['Grandma: Sunday lunch photos','Ana: arriving at 8, save a seat','Book club: meeting Thursday','Son: thanks for the present!','Neighbour: I have your parcel'];
  var TIPS=[['Desconfia da pressa: "só hoje", "conta bloqueada", "pague já" são truques clássicos.','Be wary of rush: "today only", "account locked", "pay now" are classic tricks.'],['Nunca dês a ninguém os códigos que recebes por SMS, nem a quem diz ser do banco.','Never give anyone the codes you get by text, not even someone who says they are the bank.'],['Vê o endereço completo de quem envia o e-mail, não só o nome.','Check the full sender address of an email, not just the name.'],['Para pagar uma encomenda, escreve tu o endereço oficial no browser. Não uses o link da mensagem.','To pay for a parcel, type the official address yourself. Do not use the link in the message.'],['"Olá mãe, mudei de número": liga para o número antigo antes de enviar dinheiro.','"Hi Mum, new number": call the old number before you send any money.'],['Mantém o telemóvel e o computador atualizados: as atualizações fecham falhas de segurança.','Keep your phone and computer updated: updates close security holes.'],['Ativa a verificação em dois passos no e-mail e no banco.','Turn on two-step verification for your email and bank.'],['Faz cópias de segurança: são a melhor defesa contra ransomware.','Make backups: they are the best defence against ransomware.'],['Ninguém oferece iPhones por e-mail. Se não concorreste, não ganhaste.','Nobody gives away iPhones by email. If you did not enter, you did not win.'],['Na dúvida, cola a mensagem no Escudo Anti-Burlas da Mia antes de clicar.','When in doubt, paste the message into Mia\'s Scam Shield before clicking.'],['Anexos inesperados (faturas, multas) podem trazer vírus.','Unexpected attachments (invoices, fines) can carry viruses.'],['O teu banco nunca te pede para mudar dinheiro para uma "conta segura".','Your bank will never ask you to move money to a "safe account".']];
  var UPG=[['laser','🎯','Mira maior','Bigger aim','Acertas mais fácil e, nos níveis 2 e 4, com mais força.','Easier to hit, and stronger at levels 2 and 4.'],['rapid','⚡','Disparo rápido','Rapid fire','Disparas mais vezes por segundo.','Fire more times per second.'],['wall','🛡','Firewall','Firewall','Mais vida para o servidor e reparação lenta.','More server health and slow repair.'],['drone','🛸','Drone ajudante','Helper drone','Um drone que trava ameaças sozinho.','A drone that stops threats on its own.'],['filter','🧲','Filtro anti-spam','Spam filter','As ameaças andam mais devagar.','Threats move more slowly.']];
  var COST=[10,20,35,55,80];
  var G=null,state='menu',t0=performance.now(),tt=0;

  function newGame(startLevel){
    save.plays++;
    G={lvl:startLevel||1,score:0,credits:(startLevel>1?20*startLevel:0),hp:100,up:{laser:0,rapid:0,wall:0,drone:0,filter:0},emp:1,ents:[],beams:[],caps:[],spawned:0,quota:0,spawnT:1,cool:0,combo:0,bestCombo:0,slow:0,chain:0,goodHit:0,boss:null,droneT:2,shake:0,lvlKills:0};
    G.maxHp=100;startLevel_();
  }
  function startLevel_(){
    G.quota=8+G.lvl*3;G.spawned=0;G.spawnT=1.2;G.goodHit=0;G.ents=[];G.caps=[];G.lvlKills=0;G.maxHp=100+20*G.up.wall;G.hp=Math.min(G.maxHp,G.hp+25);
    if(G.lvl%5===0)spawnBoss();
    state='play';ov.hidden=true;ovb.classList.remove('wide');paintEmp();
    banner(T('Nível ','Level ')+G.lvl+(G.boss?' · '+T('CHEFE','BOSS'):''),2);
  }
  var bannerTxt='',bannerT=0;function banner(t,s){bannerTxt=t;bannerT=s}
  function server(){return {x:S.w/2,y:S.h-34,r:Math.min(S.w,S.h)*.2}}
  function speedMul(){return (1+.07*(G.lvl-1))*(G.slow>0?.5:1)*(1-.06*G.up.filter)*(S.h/480)}

  /* ---------- inimigos ---------- */
  function pick(a){return a[(Math.random()*a.length)|0]}
  function spawn(kind,x,y){
    var L=MG.lang(),e={k:kind,x:x==null?freeX():x,y:y==null?-30:y,ph:Math.random()*6,hp:1,born:tt};
    var base=46;
    if(kind==='phish'){e.hp=1;e.dmg=10;e.r=28;e.sp=base;e.txt=pick(L==='pt'?PH_PT:PH_EN);e.pts=100;e.cr=1}
    if(kind==='virus'){e.hp=1;e.dmg=8;e.r=19;e.sp=base*1.4;e.pts=80;e.cr=1}
    if(kind==='worm'){e.hp=2;e.dmg=12;e.r=24;e.sp=base*.9;e.pts=150;e.cr=2}
    if(kind==='trojan'){e.hp=3;e.dmg=15;e.r=28;e.sp=base*.8;e.pts=200;e.cr=3;e.txt=T('PRÉMIO GRÁTIS','FREE GIFT')}
    if(kind==='good'){e.hp=1;e.r=28;e.sp=base*.95;e.txt=pick(L==='pt'?GD_PT:GD_EN);e.good=true}
    if(kind==='lock'){e.hp=1;e.dmg=12;e.r=16;e.sp=base*2.4;e.pts=50;e.cr=0}
    e.max=e.hp;G.ents.push(e);return e;
  }
  function freeX(){var best=0,bx=S.w/2;for(var i=0;i<8;i++){var x=60+Math.random()*(S.w-120),d=1e9;G.ents.forEach(function(e){if(e.y<120)d=Math.min(d,Math.abs(e.x-x))});if(d>best){best=d;bx=x}if(d>180)break}return bx}
  function spawnWave(){
    var l=G.lvl,r=Math.random(),k='phish';
    if(Math.random()<.17)k='good';
    else if(l>=7&&r<.15)k='trojan';else if(l>=5&&r<.32)k='worm';else if(l>=3&&r<.6)k='virus';
    spawn(k);if(k!=='good')G.spawned++;
  }
  function spawnBoss(){
    var two=(G.lvl/5)%2===0;
    G.boss={k:two?'ransom':'king',x:S.w/2,y:S.h*.2,hp:(two?60:40)+12*G.lvl,max:(two?60:40)+12*G.lvl,t:0,dir:1,shield:0,r:Math.min(70,S.w*.1)};
    G.quota=0;
  }

  /* ---------- disparo ---------- */
  function hitR(){return 30+G.up.laser*8+(S.w<640?10:0)}
  function dmg(){return 1+(G.up.laser>=2?1:0)+(G.up.laser>=4?1:0)}
  function cooldown(){return .24*Math.pow(.85,G.up.rapid)}
  function fire(x,y){
    if(state!=='play')return;
    // cápsulas primeiro
    for(var i=0;i<G.caps.length;i++){var cp=G.caps[i];if(Math.hypot(cp.x-x,cp.y-y)<40){collect(cp);G.caps.splice(i,1);return}}
    if(G.cool>0)return;G.cool=cooldown();
    var tg=nearest(x,y,hitR());
    var sv=server();
    if(!tg){G.beams.push({x1:sv.x,y1:sv.y-30,x2:x,y2:y,t:.1,miss:true});MG.sfx('tap');return}
    zap(tg,sv);
    if(G.chain>0){var others=G.ents.filter(function(e){return e!==tg&&!e.good&&e.hp>0}).sort(function(a,b){return Math.hypot(a.x-tg.x,a.y-tg.y)-Math.hypot(b.x-tg.x,b.y-tg.y)}).slice(0,2);others.forEach(function(o){if(Math.hypot(o.x-tg.x,o.y-tg.y)<220){G.beams.push({x1:tg.x,y1:tg.y,x2:o.x,y2:o.y,t:.15,chain:true});hurt(o,dmg())}})}
  }
  function nearest(x,y,r){
    var best=null,bd=r;
    G.ents.forEach(function(e){var d=Math.hypot(e.x-x,e.y-y)-e.r*.5;if(d<bd){bd=d;best=e}});
    if(G.boss){var d=Math.hypot(G.boss.x-x,G.boss.y-y)-G.boss.r*.6;if(d<bd)best=G.boss}
    return best;
  }
  function zap(tg,sv){G.beams.push({x1:sv.x,y1:sv.y-30,x2:tg.x,y2:tg.y,t:.14});MG.sfx('zap');if(tg===G.boss)hurtBoss(dmg());else hurt(tg,dmg())}
  function hurt(e,d){
    if(e.good){goodHit(e);return}
    e.hp-=d;FX.burst(e.x,e.y,{n:6,color:'#fff',speed:120,life:.3});
    if(e.hp<=0)kill(e);
  }
  function kill(e,silent){
    var i=G.ents.indexOf(e);if(i>=0)G.ents.splice(i,1);
    G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo);if(G.combo>=25)MG.ach('def_combo25');
    var mul=Math.min(3,1+Math.floor(G.combo/10)*.5),p=Math.round((e.pts||0)*mul);G.score+=p;G.credits+=e.cr||0;G.lvlKills++;
    MG.ach('def_first');
    FX.burst(e.x,e.y,{n:e.k==='virus'?18:24,colors:e.k==='phish'?['#e04856','#f7f9fa','#e8c97e']:['#5fd39a','#e04856','#fff'],speed:240});
    FX.text(e.x,e.y-18,'+'+p+(mul>1?' ×'+mul:''));
    if(!silent)MG.sfx('boom');G.shake=Math.max(G.shake,.08);
    if(e.k==='worm'){for(var k=0;k<2;k++){var v=spawn('virus',e.x+(k?18:-18),e.y);v.sp*=1.1}}
    if(Math.random()<.09&&e.k!=='lock')dropCap(e.x,e.y);
  }
  function goodHit(e){
    var i=G.ents.indexOf(e);if(i>=0)G.ents.splice(i,1);
    G.combo=0;G.goodHit++;G.score=Math.max(0,G.score-150);MG.sfx('bad');G.shake=.25;
    FX.burst(e.x,e.y,{n:16,color:'#5fd39a',speed:160});FX.text(e.x,e.y-20,T('Era verdadeira! −150','It was real! −150'),'#5fd39a');
  }
  function hurtBoss(d){
    var b=G.boss;if(!b)return;if(b.shield>0){FX.text(b.x,b.y-b.r-10,T('Protegido!','Shielded!'),'#9fd3ff');MG.sfx('bad');return}
    b.hp-=d;FX.burst(b.x+(Math.random()-.5)*b.r,b.y+(Math.random()-.5)*b.r,{n:8,color:'#fff',speed:160,life:.35});
    if(b.hp<=0){G.score+=2000;G.credits+=25;FX.burst(b.x,b.y,{n:120,colors:['#e04856','#e8c97e','#fff','#5fd39a'],speed:420,life:1.4});MG.sfx('ach');G.shake=.6;
      MG.ach(b.k==='king'?'def_boss1':'def_boss2');G.boss=null;banner(T('Chefe vencido!','Boss defeated!'),2)}
  }
  function dropCap(x,y){var k=pick(['shield','slow','chain','emp']);G.caps.push({k:k,x:x,y:y,t:0})}
  function collect(cp){
    MG.sfx('power');FX.burst(cp.x,cp.y,{n:20,color:'#9fd3ff',speed:200});
    if(cp.k==='shield'){G.hp=Math.min(G.maxHp,G.hp+30);FX.text(cp.x,cp.y-20,T('+30 vida','+30 health'),'#9fd3ff')}
    if(cp.k==='slow'){G.slow=6;FX.text(cp.x,cp.y-20,T('Câmara lenta','Slow motion'),'#9fd3ff')}
    if(cp.k==='chain'){G.chain=8;FX.text(cp.x,cp.y-20,T('Raio em cadeia','Chain zap'),'#9fd3ff')}
    if(cp.k==='emp'){G.emp=Math.min(3,G.emp+1);paintEmp();FX.text(cp.x,cp.y-20,'+1 EMP','#9fd3ff')}
  }
  function emp(){
    if(state!=='play'||G.emp<=0)return;G.emp--;paintEmp();MG.sfx('boom');MG.sfx('power');G.shake=.5;
    var sv=server();FX.burst(sv.x,sv.y-30,{n:90,colors:['#9fd3ff','#fff'],speed:520,life:1,grav:0});
    G.ents.slice().forEach(function(e){if(!e.good)kill(e,true)});
    if(G.boss){var s=G.boss.shield;G.boss.shield=0;hurtBoss(Math.ceil(G.boss.max*.25));if(G.boss)G.boss.shield=s}
    G.empFlash=.5;
  }
  function paintEmp(){var n=document.getElementById('emp-n');if(n)n.textContent=G?'× '+G.emp:'';var b=document.getElementById('btn-emp');if(b)b.disabled=!G||G.emp<=0||state!=='play'}

  /* ---------- atualização ---------- */
  function step(dt){
    if(G.slow>0)G.slow-=dt;if(G.chain>0)G.chain-=dt;if(G.cool>0)G.cool-=dt;if(G.shake>0)G.shake-=dt;if(G.empFlash>0)G.empFlash-=dt;if(bannerT>0)bannerT-=dt;
    if(G.up.wall)G.hp=Math.min(G.maxHp,G.hp+.25*G.up.wall*dt);
    var sv=server(),sm=speedMul();
    if(G.spawned<G.quota){G.spawnT-=dt;if(G.spawnT<=0){G.spawnT=Math.max(.45,1.6-G.lvl*.09)*(.7+Math.random()*.6);spawnWave()}}
    var b=G.boss;
    if(b){b.t+=dt;b.x+=b.dir*Math.min(160,S.w*.18)*dt*(G.slow>0?.5:1);if(b.x<b.r+10||b.x>S.w-b.r-10)b.dir*=-1;
      if(b.k==='king'){b.spawnT=(b.spawnT||1.5)-dt;if(b.spawnT<=0){b.spawnT=Math.max(1,1.9-G.lvl*.02);spawn(Math.random()<.2?'good':'phish',b.x,b.y+b.r)}}
      else{b.fireT=(b.fireT||2)-dt;if(b.fireT<=0){b.fireT=2.2;spawn('lock',b.x,b.y+b.r)}b.shT=(b.shT||7)-dt;if(b.shT<=0){b.shT=7;b.shield=2}if(b.shield>0)b.shield-=dt;b.spawnT=(b.spawnT||3)-dt;if(b.spawnT<=0){b.spawnT=3;spawn('virus',b.x,b.y+b.r)}}}
    for(var i=G.ents.length-1;i>=0;i--){var e=G.ents[i],dx=sv.x-e.x,dy=sv.y-e.y,d=Math.hypot(dx,dy);
      var v=e.sp*sm;e.x+=dx/d*v*dt+Math.sin(tt*2+e.ph)*(e.k==='virus'?40:14)*dt;e.y+=dy/d*v*dt;
      if(d<sv.r+e.r*.4){G.ents.splice(i,1);
        if(e.good){G.score+=50;FX.text(e.x,e.y-20,T('Entregue ✓ +50','Delivered ✓ +50'),'#5fd39a');MG.sfx('good');FX.burst(e.x,e.y,{n:12,color:'#5fd39a',speed:120})}
        else{G.hp-=e.dmg;G.combo=0;G.shake=.3;MG.sfx('hurt');FX.burst(e.x,e.y,{n:26,colors:['#e04856','#ff9f43'],speed:260});FX.text(e.x,e.y-20,'−'+e.dmg,'#e04856')}}}
    G.caps.forEach(function(cp){cp.t+=dt;cp.y+=30*dt});G.caps=G.caps.filter(function(cp){return cp.t<7&&cp.y<S.h-10});
    if(G.up.drone){G.droneT-=dt;if(G.droneT<=0){G.droneT=Math.max(.8,3.2-.45*G.up.drone);var dr=dronePos(),tg=null,bd=1e9;G.ents.forEach(function(e){if(e.good)return;var dd=Math.hypot(e.x-dr.x,e.y-dr.y);if(dd<bd){bd=dd;tg=e}});if(tg){G.beams.push({x1:dr.x,y1:dr.y,x2:tg.x,y2:tg.y,t:.12,drone:true});hurt(tg,1);MG.sfx('zap')}}}
    G.beams.forEach(function(bm){bm.t-=dt});G.beams=G.beams.filter(function(bm){return bm.t>0});
    if(G.hp<=0)return gameOver();
    if(!G.boss&&G.spawned>=G.quota&&!G.ents.some(function(e){return !e.good}))levelDone();
  }
  function dronePos(){var sv=server();return {x:sv.x+Math.cos(tt*1.4)*sv.r*1.25,y:sv.y-sv.r*.8+Math.sin(tt*1.4)*sv.r*.35}}

  /* ---------- desenho ---------- */
  var grid=[];for(var i=0;i<70;i++)grid.push([Math.random(),Math.random(),Math.random()]);
  function draw(){
    var w=S.w,h=S.h;
    var gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#07070a');gr.addColorStop(1,'#0d0a0c');c.fillStyle=gr;c.fillRect(0,0,w,h);
    // linhas de dados ao fundo
    c.font='500 11px "JetBrains Mono", monospace';c.textAlign='center';
    grid.forEach(function(g){var y=((g[1]*h+tt*30*(.4+g[2]))%h);c.fillStyle='rgba(224,72,86,'+(.05+g[2]*.07)+')';c.fillText(g[2]>.5?'1':'0',g[0]*w,y)});
    c.strokeStyle='rgba(247,249,250,.05)';c.lineWidth=1;for(var x=0;x<w;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    if(!G)return;
    var sv=server();
    // escudo
    var hpP=Math.max(0,G.hp/G.maxHp);
    c.save();c.shadowColor=hpP>.35?'#9fd3ff':'#e04856';c.shadowBlur=24;c.strokeStyle=hpP>.35?'rgba(159,211,255,'+(.35+.4*hpP)+')':'rgba(224,72,86,.7)';c.lineWidth=3+hpP*3;c.beginPath();c.arc(sv.x,sv.y,sv.r,Math.PI,0);c.stroke();c.restore();
    // servidor
    c.fillStyle='#16161a';MG.rr(c,sv.x-46,sv.y-40,92,62,8);c.fill();c.strokeStyle='rgba(247,249,250,.3)';c.stroke();
    for(var k=0;k<3;k++){c.fillStyle='#0b0b0d';c.fillRect(sv.x-38,sv.y-32+k*17,76,12);for(var j=0;j<4;j++){c.fillStyle=(Math.sin(tt*6+j*2+k)>0)?'#5fd39a':'#1f3b2c';c.fillRect(sv.x+14+j*6,sv.y-29+k*17,4,6)}}
    c.fillStyle='#e8c97e';c.font='600 11px "JetBrains Mono", monospace';c.textAlign='left';c.fillText('MIA',sv.x-34,sv.y-21);
    // torre
    c.fillStyle='#e8c97e';c.beginPath();c.arc(sv.x,sv.y-42,8,0,7);c.fill();
    // drone
    if(G.up.drone){var dr=dronePos();c.save();c.shadowColor='#9fd3ff';c.shadowBlur=14;c.fillStyle='#9fd3ff';c.beginPath();c.ellipse(dr.x,dr.y,13,6,0,0,7);c.fill();c.restore()}
    // inimigos
    G.ents.forEach(drawEnt);
    if(G.boss)drawBoss(G.boss);
    // cápsulas
    G.caps.forEach(function(cp){var ic={shield:'🛡',slow:'⏱',chain:'⚡',emp:'💥'}[cp.k];c.save();c.globalAlpha=cp.t>5.5?(Math.sin(tt*20)>0?1:.3):1;c.shadowColor='#9fd3ff';c.shadowBlur=20;c.fillStyle='rgba(159,211,255,.18)';c.strokeStyle='#9fd3ff';c.lineWidth=2;c.beginPath();c.arc(cp.x,cp.y,22,0,7);c.fill();c.stroke();c.shadowBlur=0;c.font='22px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ic,cp.x,cp.y+1);c.restore()});
    // raios
    G.beams.forEach(function(bm){c.save();c.globalAlpha=Math.min(1,bm.t*9);c.shadowColor=bm.miss?'#8a8b8e':(bm.drone?'#9fd3ff':'#e8c97e');c.shadowBlur=18;c.strokeStyle=c.shadowColor;c.lineWidth=bm.miss?1.5:3.5;c.beginPath();c.moveTo(bm.x1,bm.y1);c.lineTo(bm.x2,bm.y2);c.stroke();if(!bm.miss){c.lineWidth=1.2;c.strokeStyle='#fff';c.stroke()}c.restore()});
    FX.draw(c);
    if(G.slow>0){c.fillStyle='rgba(159,211,255,.06)';c.fillRect(0,0,w,h)}
    if(G.empFlash>0){c.fillStyle='rgba(159,211,255,'+G.empFlash+')';c.fillRect(0,0,w,h)}
    hud();
  }
  function drawEnt(e){
    c.save();c.translate(e.x,e.y);
    if(e.k==='phish'||e.k==='good'){
      var col=e.good?'#5fd39a':'#e04856',ew=58,eh=38;
      c.shadowColor=col;c.shadowBlur=16;c.fillStyle='#f7f9fa';MG.rr(c,-ew/2,-eh/2,ew,eh,5);c.fill();c.shadowBlur=0;
      c.strokeStyle=e.good?'#2e8a5c':'#9c2a35';c.lineWidth=2;c.beginPath();c.moveTo(-ew/2+3,-eh/2+4);c.lineTo(0,4);c.lineTo(ew/2-3,-eh/2+4);c.stroke();
      c.fillStyle=col;c.beginPath();c.arc(ew/2-4,-eh/2+4,9,0,7);c.fill();c.fillStyle='#fff';c.font='700 12px Inter, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e.good?'✓':'!',ew/2-4,-eh/2+5);
      label(e.txt,eh/2+15,col);
    }else if(e.k==='virus'||e.k==='lock'){
      if(e.k==='lock'){c.rotate(Math.sin(tt*8)*.3);c.fillStyle='#ffb347';c.shadowColor='#ffb347';c.shadowBlur=14;MG.rr(c,-11,-4,22,16,3);c.fill();c.strokeStyle='#ffb347';c.lineWidth=3;c.beginPath();c.arc(0,-4,7,Math.PI,0);c.stroke()}
      else{c.rotate(tt*2+e.ph);c.fillStyle='#e04856';c.shadowColor='#e04856';c.shadowBlur=16;c.beginPath();for(var i=0;i<18;i++){var a=i/18*Math.PI*2,r=i%2?e.r*.8:e.r*1.15;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.shadowBlur=0;c.fillStyle='#2b0a0e';c.beginPath();c.arc(-5,-3,3.5,0,7);c.arc(5,-3,3.5,0,7);c.fill()}
    }else if(e.k==='worm'){
      for(var s=3;s>=0;s--){var ox=-Math.sin(tt*5+s)*6,oy=-s*11;c.fillStyle=s===0?'#ff6b7a':'#c23a48';c.shadowColor='#e04856';c.shadowBlur=10;c.beginPath();c.arc(ox,oy,e.r*.55-(s*1.5),0,7);c.fill()}
      if(e.hp<e.max){c.shadowBlur=0;c.fillStyle='#fff';c.fillRect(-12,12,24*(e.hp/e.max),3)}
    }else if(e.k==='trojan'){
      c.rotate(Math.sin(tt*3+e.ph)*.15);c.fillStyle='#e8c97e';c.shadowColor='#e8c97e';c.shadowBlur=14;MG.rr(c,-22,-16,44,34,4);c.fill();c.shadowBlur=0;c.fillStyle='#e04856';c.fillRect(-4,-16,8,34);c.fillRect(-22,-3,44,7);
      c.strokeStyle='#e04856';c.lineWidth=3;c.beginPath();c.ellipse(-7,-20,7,5,-.5,0,7);c.ellipse(7,-20,7,5,.5,0,7);c.stroke();
      label(e.txt,32,'#e8c97e');if(e.hp<e.max){c.fillStyle='#fff';c.fillRect(-16,22,32*(e.hp/e.max),3)}
    }
    c.restore();
  }
  function label(t,y,col){c.font='500 '+(S.w<640?11:12.5)+'px "JetBrains Mono", monospace';var tw=c.measureText(t).width+14,dx=0;try{var m=c.getTransform(),k=cv.width/S.w,wx=m.e/k,sc=(m.a/k)||1,h=tw/2*sc;if(wx-h<4)dx=(4-(wx-h))/sc;else if(wx+h>S.w-4)dx=(S.w-4-(wx+h))/sc}catch(e){}c.fillStyle='rgba(6,6,7,.86)';MG.rr(c,dx-tw/2,y-10,tw,20,5);c.fill();c.strokeStyle=col;c.lineWidth=1;c.stroke();c.fillStyle='#f7f9fa';c.textAlign='center';c.textBaseline='middle';c.fillText(t,dx,y+1)}
  function drawBoss(b){
    c.save();c.translate(b.x,b.y+Math.sin(tt*2)*6);var r=b.r;
    if(b.k==='king'){c.shadowColor='#e04856';c.shadowBlur=30;c.fillStyle='#f7f9fa';MG.rr(c,-r,-r*.62,r*2,r*1.25,10);c.fill();c.shadowBlur=0;c.strokeStyle='#9c2a35';c.lineWidth=4;c.beginPath();c.moveTo(-r+6,-r*.55);c.lineTo(0,r*.1);c.lineTo(r-6,-r*.55);c.stroke();
      c.fillStyle='#e8c97e';c.beginPath();c.moveTo(-r*.6,-r*.62);c.lineTo(-r*.6,-r*1.05);c.lineTo(-r*.3,-r*.8);c.lineTo(0,-r*1.15);c.lineTo(r*.3,-r*.8);c.lineTo(r*.6,-r*1.05);c.lineTo(r*.6,-r*.62);c.closePath();c.fill();
      c.fillStyle='#e04856';c.beginPath();c.arc(-r*.35,r*.25,r*.12,0,7);c.arc(r*.35,r*.25,r*.12,0,7);c.fill()}
    else{c.shadowColor='#ffb347';c.shadowBlur=30;c.fillStyle='#ffb347';MG.rr(c,-r*.8,-r*.25,r*1.6,r*1.1,12);c.fill();c.shadowBlur=0;c.strokeStyle='#ffb347';c.lineWidth=r*.18;c.beginPath();c.arc(0,-r*.25,r*.5,Math.PI,0);c.stroke();c.fillStyle='#2b1600';c.beginPath();c.arc(0,r*.2,r*.14,0,7);c.fill();c.fillRect(-r*.05,r*.2,r*.1,r*.3);
      if(b.shield>0){c.strokeStyle='rgba(159,211,255,.8)';c.lineWidth=4;c.shadowColor='#9fd3ff';c.shadowBlur=20;c.beginPath();c.arc(0,r*.1,r*1.25,0,7);c.stroke()}}
    c.restore();
    // barra de vida do chefe
    var bw=Math.min(420,S.w*.6),bx=(S.w-bw)/2,by=62;c.fillStyle='rgba(247,249,250,.1)';c.fillRect(bx,by,bw,10);c.fillStyle='#e04856';c.fillRect(bx,by,bw*Math.max(0,b.hp/b.max),10);
    c.fillStyle='#f7f9fa';c.font='500 12px "JetBrains Mono", monospace';c.textAlign='center';c.fillText((b.k==='king'?T('REI DO PHISHING','PHISHING KING'):'RANSOMWARE'),S.w/2,by-6);
  }
  function hud(){
    var w=S.w;c.fillStyle='rgba(6,6,7,.72)';c.fillRect(0,0,w,40);
    c.font='500 '+(w<640?12:14)+'px "JetBrains Mono", monospace';c.textBaseline='middle';c.textAlign='left';
    c.fillStyle='#8a8b8e';c.fillText(T('NÍVEL ','LEVEL ')+G.lvl,12,20);
    c.fillStyle='#f7f9fa';c.fillText(String(G.score).padStart(6,'0'),w<640?82:110,20);
    var hpW=w<640?80:150,hx=w-hpW-12;c.fillStyle='rgba(247,249,250,.12)';c.fillRect(hx,14,hpW,12);var p=Math.max(0,G.hp/G.maxHp);c.fillStyle=p>.35?'#5fd39a':'#e04856';c.fillRect(hx,14,hpW*p,12);
    c.textAlign='right';c.fillStyle='#8a8b8e';c.fillText(T('SERVIDOR','SERVER'),hx-8,20);
    if(G.combo>=5){c.textAlign='center';c.fillStyle='#e8c97e';c.fillText('COMBO '+G.combo,w/2,G.boss?88:56)}
    var pw=[];if(G.slow>0)pw.push('⏱ '+Math.ceil(G.slow));if(G.chain>0)pw.push('⚡ '+Math.ceil(G.chain));if(pw.length){c.textAlign='left';c.fillStyle='#9fd3ff';c.fillText(pw.join('  '),12,56)}
    if(bannerT>0){c.save();c.globalAlpha=Math.min(1,bannerT);c.textAlign='center';c.fillStyle='#f7f9fa';c.font='500 '+(w<640?24:34)+'px "JetBrains Mono", monospace';c.fillText(bannerTxt.toUpperCase(),w/2,S.h*.42);c.restore()}
  }

  /* ---------- fim de nível, loja, fim de jogo ---------- */
  function levelDone(){
    state='shop';MG.sfx('level');var bonus=5+G.lvl;G.credits+=bonus;
    if(G.goodHit===0&&G.lvlKills>=6)MG.ach('def_clean');
    if(G.lvl>=5)MG.ach('def_lvl5');if(G.lvl>=10)MG.ach('def_lvl10');
    if(G.lvl%5===0)save.checkpoint=Math.max(save.checkpoint||1,G.lvl+1);
    record();var tip=TIPS[(G.lvl-1)%TIPS.length];
    shop(T('Nível '+G.lvl+' concluído!','Level '+G.lvl+' cleared!'),'<p>'+T('Bónus: +'+bonus+' créditos. ','Bonus: +'+bonus+' credits. ')+(G.goodHit?T('Bloqueaste '+G.goodHit+' mensagem(ns) verdadeira(s).','You blocked '+G.goodHit+' real message(s).'):T('Nenhuma mensagem verdadeira bloqueada. 👏','No real messages blocked. 👏'))+'</p><p style="color:var(--angel)">💡 '+MG.esc(T(tip[0],tip[1]))+'</p>');
  }
  function shop(title,intro){
    var h='<h2>'+title+'</h2>'+intro+'<p class="bw-sec-label" style="margin:6px 0 10px">'+T('Melhorias','Upgrades')+' · '+G.credits+' '+T('créditos','credits')+'</p><div class="g-upg">';
    UPG.forEach(function(u){var lv=G.up[u[0]],cost=COST[lv];h+='<button type="button" class="bw-btn-box bw-btn-ghost" style="justify-content:space-between;text-align:left" data-u="'+u[0]+'"'+(lv>=5||G.credits<cost?' disabled':'')+'><span>'+u[1]+' '+T(u[2],u[3])+' <small style="color:var(--bw-muted)">'+'●'.repeat(lv)+'○'.repeat(5-lv)+'</small><br><small style="color:var(--bw-muted);font-weight:400">'+T(u[4],u[5])+'</small></span><span>'+(lv>=5?'MAX':cost)+'</span></button>'});
    h+='</div><div class="row" style="margin-top:14px"><button type="button" class="bw-btn-box" id="next-lvl">'+T('Nível ','Level ')+(G.lvl+1)+' →</button></div>';
    ovb.innerHTML=h;ovb.classList.add('wide');ov.hidden=false;ovb.parentNode.scrollTop=0;
    ovb.querySelectorAll('[data-u]').forEach(function(b){b.onclick=function(){var k=b.dataset.u,lv=G.up[k];if(lv>=5||G.credits<COST[lv])return;G.credits-=COST[lv];G.up[k]++;save.bought=(save.bought||0)+1;if(save.bought>=5)MG.ach('def_upg5');MG.sfx('power');MG.put('defender',save);shop(title,intro)}});
    document.getElementById('next-lvl').onclick=function(){G.lvl++;startLevel_()};
  }
  function record(){save.best=save.best||{};var nb=G.score>(save.best.score||0);save.best.score=Math.max(save.best.score||0,G.score);save.best.level=Math.max(save.best.level||0,G.lvl);MG.put('defender',save);return nb}
  function gameOver(){
    state='over';MG.sfx('lose');var nb=record();var cp=save.checkpoint||1;
    ovb.innerHTML='<h2>'+T('O servidor caiu','The server went down')+'</h2><p>'+T('Pontos: ','Score: ')+G.score+' · '+T('nível ','level ')+G.lvl+'<br>'+(nb?'🏆 '+T('Novo recorde!','New record!'):T('Recorde: ','Best: ')+save.best.score)+'</p><div class="row"><button type="button" class="bw-btn-box" id="again">'+T('Jogar de novo','Play again')+'</button>'+(cp>1?'<button type="button" class="bw-btn-box bw-btn-ghost" id="cont">'+T('Continuar no nível ','Continue at level ')+cp+'</button>':'')+'<button type="button" class="bw-btn-box bw-btn-ghost" id="sh">📤 '+T('Partilhar','Share')+'</button></div>';
    ov.hidden=false;paintEmp();
    document.getElementById('again').onclick=function(){newGame(1)};
    var c2=document.getElementById('cont');if(c2)c2.onclick=function(){newGame(cp)};
    document.getElementById('sh').onclick=shareScore;
  }
  function shareScore(){
    var sc=G?Math.max(G.score,0):0,lv=G?G.lvl:0,best=save.best||{};
    MG.share(T('🛡️ Defendi o servidor da Mia no Cyber Defender: '+sc+' pontos, nível '+lv+' (recorde '+(best.score||0)+'). Consegues fazer melhor?','🛡️ I defended Mia\'s server in Cyber Defender: '+sc+' points, level '+lv+' (best '+(best.score||0)+'). Can you beat it?'),{page:'games-defender.html'});
  }
  function menu(){
    state='menu';var best=save.best||{};
    ovb.innerHTML='<h2>Cyber Defender</h2><p>'+T('Os e-mails falsos (vermelhos) e os vírus atacam o servidor da Mia. Toca neles para os travar. As mensagens verdes são verdadeiras: deixa-as chegar.','Fake emails (red) and viruses are attacking Mia\'s server. Tap them to stop them. Green messages are real: let them arrive.')+'</p><p>'+T('Apanha as bolhas azuis para ganhar poderes. A cada 5 níveis aparece um chefe.','Grab the blue bubbles for power-ups. Every 5 levels a boss appears.')+'</p>'+(best.score?'<p style="color:var(--angel)">'+T('Recorde: ','Best: ')+best.score+' · '+T('nível ','level ')+best.level+'</p>':'')+'<div class="row"><button type="button" class="bw-btn-box" id="go">▶ '+T('Começar','Start')+'</button>'+((save.checkpoint||1)>1?'<button type="button" class="bw-btn-box bw-btn-ghost" id="cont">'+T('Continuar no nível ','Continue at level ')+save.checkpoint+'</button>':'')+'</div>';
    ov.hidden=false;document.getElementById('go').onclick=function(){newGame(1)};var c2=document.getElementById('cont');if(c2)c2.onclick=function(){newGame(save.checkpoint)};
  }
  function pause(){if(state==='play'){state='pause';ovb.innerHTML='<h2>'+T('Pausa','Paused')+'</h2><div class="row"><button type="button" class="bw-btn-box" id="res">▶ '+T('Continuar','Resume')+'</button></div>';ov.hidden=false;document.getElementById('res').onclick=function(){state='play';ov.hidden=true}}}

  /* ---------- entrada ---------- */
  MG.pointer(cv,function(type,x,y){if(type==='down')fire(x,y)});
  document.getElementById('btn-emp').onclick=emp;
  document.getElementById('btn-pause').onclick=pause;
  document.getElementById('btn-share').onclick=shareScore;
  window.addEventListener('keydown',function(e){if(e.code==='Space'){e.preventDefault();emp()}if(e.key==='p'||e.key==='Escape')pause()});
  document.addEventListener('visibilitychange',function(){if(document.hidden)pause()});
  MG.bindMute(document.getElementById('g-mute'));
  document.getElementById('g-ach').onclick=function(){if(state==='play')pause();MG.showAch('defender')};
  MG.cloud.mount(document.getElementById('g-account'),true);
  MG.cloud.afterSync=function(){save=MG.get('defender',save);if(state==='menu')menu()};
  MG.onLang(function(){if(state==='menu')menu()});
  function frame(now){var dt=Math.min(.05,(now-t0)/1000);t0=now;tt+=dt;
    if(state==='play')step(dt);FX.update(dt);
    c.save();if(G&&G.shake>0)c.translate((Math.random()-.5)*12*G.shake*3,(Math.random()-.5)*8*G.shake*3);draw();c.restore();
    requestAnimationFrame(frame)}
  menu();paintEmp();requestAnimationFrame(frame);
})();
