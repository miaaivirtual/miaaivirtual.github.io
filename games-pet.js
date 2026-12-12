/* MIA FUTURE · O teu pet de IA — robô bebé em tempo real (Canvas 2D, sem bibliotecas) */
(function(){
  'use strict';
  var T=MG.t, cv=document.getElementById('cv'), stage=document.getElementById('stage'), c=cv.getContext('2d');
  var ov=document.getElementById('ov'), ovb=document.getElementById('ov-box');
  var S=MG.fit(cv,stage,function(w){return w<640?0.92:16/8},function(){return Math.max(300,window.innerHeight-330)});
  var FX=new MG.Particles();
  var FLOOR=10, H=3600e3;
  var DEF={name:'',born:0,stage:0,form:null,xp:0,stats:{food:80,fun:80,know:20,clean:90,energy:85},last:0,asleep:false,counts:{feed:0},care:{teach:0,play:0,clean:0},quizStreak:0,best:{catch:0},seen:[]};
  var pet=MG.get('pet',DEF);
  if(!pet.stats)pet=MG.get('pet',DEF);
  var STG=[['Ovo de dados','Data egg'],['Bebé','Baby'],['Criança','Kid'],['Jovem','Teen'],['Adulto','Adult']];
  var FORMS={sage:['Sábio','Sage','#7fb8ff'],artist:['Artista','Artist','#ff8fc8'],guardian:['Guardião','Guardian','#e8c97e']};
  var NEED=[null,{xp:20,h:0},{xp:200,h:20},{xp:600,h:72},{xp:1400,h:168}];
  var COL=['#e8c97e','#cfd8e3','#9fd3ff','#b6a4ff'];
  var mode='home', bubble=null, eatT=0, flash=0, shake=0, t0=performance.now(), tt=0, blinkT=0, lastSave=0;

  /* ---------- tempo real ---------- */
  function clamp(v){return Math.max(FLOOR,Math.min(100,v))}
  function decay(hours,floor){
    var s=pet.stats,f=floor||FLOOR;if(pet.stage===0)return;
    if(pet.asleep){s.energy+=30*hours;s.food-=3*hours;s.fun-=2*hours;s.clean-=2*hours}
    else{s.food-=6*hours;s.fun-=7*hours;s.clean-=4*hours;s.energy-=5*hours;s.know-=.8*hours}
    ['food','fun','know','clean','energy'].forEach(function(k){s[k]=Math.max(f,Math.min(100,s[k]))});
    if(pet.asleep&&s.energy>=100){pet.asleep=false;say(T(pet.name+' acordou cheio de energia!',pet.name+' woke up full of energy!'));paintSleep()}
  }
  function ageH(){return pet.born?(Date.now()-pet.born)/H:0}
  function mood(){var s=pet.stats;return (s.food+s.fun+s.clean+s.energy)/4}
  function save(){pet.last=Date.now();MG.put('pet',pet)}
  function gain(x){pet.xp+=x;checkEvolve();}
  function checkEvolve(){
    var n=pet.stage+1;if(n>4)return;var r=NEED[n];
    if(pet.xp>=r.xp&&ageH()>=r.h){
      pet.stage=n;flash=1;MG.sfx('level');
      FX.burst(S.w/2,S.h*.55,{n:70,speed:320,colors:['#e8c97e','#fff','#9fd3ff','#ff8fc8'],life:1.3});
      if(n===4){var c2=pet.care,m=Math.max(c2.teach,c2.play,c2.clean);pet.form=m===c2.teach?'sage':(m===c2.play?'artist':'guardian')}
      var nm=n===4?T(FORMS[pet.form][0],FORMS[pet.form][1]):T(STG[n][0],STG[n][1]);
      say(T('Evoluí! Agora sou '+nm.toLowerCase()+'!','I evolved! Now I am a '+nm.toLowerCase()+'!'),5);
      if(n===1)MG.ach('pet_evolve1');if(n===3)MG.ach('pet_teen');if(n===4)MG.ach('pet_adult');
      save();paintHud();
    }
  }
  function nextInfo(){
    var n=pet.stage+1;if(n>4)return T('Forma final: '+T(FORMS[pet.form][0],'')+'. Continua a cuidar para manter o teu pet feliz.','Final form: '+FORMS[pet.form][1]+'. Keep caring to keep your pet happy.');
    var r=NEED[n],need=Math.max(0,r.xp-pet.xp),wait=Math.max(0,r.h-ageH());
    if(n===1)return T('Toca no ovo ou dá-lhe dados para o aquecer: faltam '+need+' pontos.','Tap the egg or feed it data to warm it: '+need+' points to go.');
    var s=T('Próxima evolução ('+STG[n][0]+'): ','Next evolution ('+STG[n][1]+'): ');
    if(need>0)s+=T('faltam '+need+' pontos de experiência','needs '+need+' more experience points');
    if(wait>0)s+=(need>0?' · ':'')+T('e mais '+fmtH(wait)+' de vida','and '+fmtH(wait)+' more of life');
    if(need<=0&&wait<=0)s+=T('já!','now!');
    return s;
  }
  function fmtH(h){if(h<1)return Math.ceil(h*60)+' min';if(h<48)return Math.ceil(h)+' h';return Math.ceil(h/24)+T(' dias',' days')}

  /* ---------- HUD (HTML grande e legível) ---------- */
  var hud=document.getElementById('pet-hud');
  function paintHud(){
    if(!pet.name){hud.innerHTML='';return}
    var s=pet.stats,lab=[['food','🍪',T('Dados','Data')],['fun','🎮',T('Alegria','Fun')],['know','📚',T('Saber','Knowledge')],['clean','🧼',T('Limpeza','Clean')],['energy','🌙',T('Energia','Energy')]];
    var st=pet.stage===4&&pet.form?T(FORMS[pet.form][0],FORMS[pet.form][1]):T(STG[pet.stage][0],STG[pet.stage][1]);
    var day=1+Math.floor(ageH()/24),stk=(pet.streak&&pet.streak.count)||1;
    hud.className='';
    hud.innerHTML='<div class="p-head"><span class="p-name">'+MG.esc(pet.name)+'</span><span class="p-meta">'+st+' · '+T('dia ','day ')+day+' · '+pet.xp+' XP · '+stk+' 🔥</span></div>'+
      (pet.stage>0?'<div class="p-hud">'+lab.map(function(l){var v=Math.round(s[l[0]]);return '<div class="p-bar"><div class="lab"><span>'+l[1]+' '+l[2]+'</span><b>'+v+'</b></div><div class="p-track"><div class="p-fill'+(v<35?' low':'')+'" style="width:'+v+'%"></div></div></div>'}).join('')+'<div class="p-next">'+nextInfo()+'</div></div>':'<div class="p-hud"><div class="p-next">'+nextInfo()+'</div></div>');
  }
  function paintSleep(){var b=document.getElementById('btn-sleep');b.innerHTML=pet.asleep?'☀️ <span class="pt">Acordar</span><span class="en">Wake up</span>':'🌙 <span class="pt">Dormir</span><span class="en">Sleep</span>'}

  /* ---------- falas ---------- */
  function say(txt,sec){bubble={txt:txt,until:tt+(sec||4)}}
  function idleTalk(){
    if(pet.stage===0||pet.asleep||mode!=='home')return;
    var s=pet.stats,o=[];
    if(s.food<35)o.push(T('Tenho fome de dados!','I am hungry for data!'));
    if(s.fun<35)o.push(T('Brincas comigo?','Will you play with me?'));
    if(s.clean<35)o.push(T('Sinto vírus a fazer comichão!','Viruses are making me itchy!'));
    if(s.energy<25)o.push(T('Estou com tanto sono…','I am so sleepy…'));
    if(s.know<30)o.push(T('Ensina-me coisas novas!','Teach me something new!'));
    if(!o.length)o=[T('Gosto muito de ti!','I like you a lot!'),T('Sabias que um byte tem 8 bits?','Did you know a byte has 8 bits?'),T('Hoje sinto-me um génio!','I feel like a genius today!'),T('Bip bup! Tudo a funcionar.','Beep boop! All systems go.'),T('Nunca cliques em links estranhos, combinado?','Never click strange links, deal?')];
    say(o[(Math.random()*o.length)|0],4);
  }

  /* ---------- desenho do robô ---------- */
  function color(){return pet.stage===4?FORMS[pet.form||'guardian'][2]:COL[pet.stage]}
  function face(){if(pet.asleep)return 'sleep';if(eatT>0)return 'eat';var m=mood();return m>=65?'happy':(m>=35?'ok':'sad')}
  function drawBot(g,x,y,s,o){
    o=o||{};var st=o.stage,col=o.color,fc=o.face,t=o.t||0,bob=Math.sin(t*2.2)*s*.04*(fc==='sleep'?.3:1);
    g.save();g.translate(x,y+bob);
    // sombra
    g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(0,s*.62-bob,s*.5,s*.09,0,0,7);g.fill();
    if(st===0){
      var wob=Math.sin(t*3)*.05*(o.warm||0.3);g.rotate(wob);
      var gr=g.createLinearGradient(0,-s*.6,0,s*.55);gr.addColorStop(0,'#f6e7bd');gr.addColorStop(1,'#b8913b');
      g.shadowColor='#e8c97e';g.shadowBlur=30;g.fillStyle=gr;g.beginPath();g.ellipse(0,0,s*.42,s*.55,0,0,7);g.fill();g.shadowBlur=0;
      g.strokeStyle='rgba(9,9,9,.55)';g.lineWidth=2;
      [[-.2,-.3,-.05,-.3,-.05,-.1],[.1,.1,.25,.1,.25,.3],[-.25,.2,-.1,.2,-.1,.38]].forEach(function(l){g.beginPath();g.moveTo(l[0]*s,l[1]*s);g.lineTo(l[2]*s,l[3]*s);g.lineTo(l[4]*s,l[5]*s);g.stroke();g.beginPath();g.arc(l[4]*s,l[5]*s,3,0,7);g.fillStyle='rgba(9,9,9,.6)';g.fill()});
      var cr=Math.min(1,(o.xp||0)/20);if(cr>.3){g.strokeStyle='#090909';g.lineWidth=2.5;g.beginPath();g.moveTo(-s*.3,-s*.05);g.lineTo(-s*.15,-s*.15);g.lineTo(0,-s*.02);if(cr>.65){g.lineTo(s*.14,-s*.16);g.lineTo(s*.3,-s*.04)}g.stroke()}
      g.restore();return;
    }
    var big=st>=3, bw=s*(st===1?1.0:st===2?1.0:.9), bh=s*(st===1?.95:st===2?1.0:1.15);
    // capa do guardião
    if(st===4&&o.form==='guardian'){g.fillStyle='#e04856';g.beginPath();g.moveTo(-s*.32,-s*.05);g.lineTo(s*.32,-s*.05);g.lineTo(s*.48,s*.55);g.lineTo(-s*.48,s*.55);g.closePath();g.fill()}
    // pés
    g.fillStyle=shade(col,-40);
    if(big){g.fillRect(-s*.2,s*.32,s*.11,s*.22);g.fillRect(s*.09,s*.32,s*.11,s*.22);g.beginPath();g.ellipse(-s*.15,s*.56,s*.12,s*.05,0,0,7);g.ellipse(s*.15,s*.56,s*.12,s*.05,0,0,7);g.fill()}
    else{g.beginPath();g.ellipse(-s*.2,s*.5,s*.13,s*.07,0,0,7);g.ellipse(s*.2,s*.5,s*.13,s*.07,0,0,7);g.fill()}
    var gr2=g.createLinearGradient(0,-s*.6,0,s*.5);gr2.addColorStop(0,shade(col,35));gr2.addColorStop(1,shade(col,-25));
    var headY,headW,headH;
    if(big){
      // corpo
      g.fillStyle=gr2;MG.rr(g,-s*.3,-s*.08,s*.6,s*.46,s*.12);g.fill();
      // braços
      var sw=Math.sin(t*2.6)*.25;g.strokeStyle=shade(col,-30);g.lineWidth=s*.07;g.lineCap='round';
      g.beginPath();g.moveTo(-s*.3,s*.02);g.lineTo(-s*.46,s*.2+sw*s*.2);g.stroke();g.beginPath();g.moveTo(s*.3,s*.02);g.lineTo(s*.46,s*.2-sw*s*.2);g.stroke();
      g.fillStyle=shade(col,10);g.beginPath();g.arc(-s*.46,s*.2+sw*s*.2,s*.06,0,7);g.arc(s*.46,s*.2-sw*s*.2,s*.06,0,7);g.fill();
      // emblema no peito
      g.save();g.shadowColor=st===4?col:'#e8c97e';g.shadowBlur=16;g.fillStyle=st===4?'#090909':'#e8c97e';
      if(st===3){g.beginPath();g.arc(0,s*.14,s*.05,0,7);g.fill()}
      else{g.beginPath();g.arc(0,s*.14,s*.1,0,7);g.fill();g.fillStyle=col;g.font='700 '+Math.round(s*.13)+'px Inter, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.form==='sage'?'∑':(o.form==='artist'?'★':'⛨'),0,s*.15)}
      g.restore();
      headW=s*.86;headH=s*.6;headY=-s*.42;
      g.fillStyle=gr2;MG.rr(g,-headW/2,headY-headH/2,headW,headH,s*.16);g.fill();
    }else{
      headW=bw*.92;headH=bh*.86;headY=-s*.02;
      g.fillStyle=gr2;
      if(st===1){g.beginPath();g.ellipse(0,headY,headW/2,headH/2,0,0,7);g.fill()}else{MG.rr(g,-headW/2,headY-headH/2,headW,headH,s*.26);g.fill()}
      if(st===2){var sw2=Math.sin(t*3)*.2;g.fillStyle=shade(col,-20);g.beginPath();g.ellipse(-headW/2-s*.04,headY+s*.12,s*.07,s*.11,sw2,0,7);g.ellipse(headW/2+s*.04,headY+s*.12,s*.07,s*.11,-sw2,0,7);g.fill()}
    }
    // antenas
    var ant=st===1?[0]:[-.18,.18];
    ant.forEach(function(ax,i){var top=headY-headH/2;g.strokeStyle=shade(col,-35);g.lineWidth=3;g.beginPath();g.moveTo(ax*s,top+2);g.lineTo(ax*s*1.2,top-s*.18);g.stroke();
      g.save();var bc=o.form==='artist'?['#ff8fc8','#9fd3ff'][i]:'#e8c97e';g.shadowColor=bc;g.shadowBlur=18+Math.sin(t*4+i)*8;g.fillStyle=bc;g.beginPath();g.arc(ax*s*1.2,top-s*.2,s*.055,0,7);g.fill();g.restore()});
    // auscultadores do artista
    if(st===4&&o.form==='artist'){g.strokeStyle='#2a2a2d';g.lineWidth=s*.06;g.beginPath();g.arc(0,headY,headW*.56,Math.PI*1.1,Math.PI*1.9);g.stroke();g.fillStyle='#ff8fc8';MG.rr(g,-headW/2-s*.07,headY-s*.1,s*.1,s*.2,s*.04);g.fill();MG.rr(g,headW/2-s*.03,headY-s*.1,s*.1,s*.2,s*.04);g.fill()}
    // ecrã (cara)
    var fw=headW*.72,fh=headH*.56,fy=headY+headH*.02;
    g.fillStyle='#0b0d12';MG.rr(g,-fw/2,fy-fh/2,fw,fh,s*.1);g.fill();
    g.save();g.shadowColor='#7ff3ff';g.shadowBlur=14;g.strokeStyle='#7ff3ff';g.fillStyle='#7ff3ff';g.lineWidth=Math.max(2.5,s*.035);g.lineCap='round';
    var ex=fw*.22,ey=fy-fh*.08,er=Math.max(3,s*.055),blink=o.blink;
    if(fc==='sleep'){[-1,1].forEach(function(d){g.beginPath();g.moveTo(d*ex-er,ey);g.lineTo(d*ex+er,ey);g.stroke()})}
    else if(fc==='happy'){[-1,1].forEach(function(d){g.beginPath();g.arc(d*ex,ey+er*.4,er,Math.PI*1.1,Math.PI*1.9);g.stroke()})}
    else if(blink){[-1,1].forEach(function(d){g.beginPath();g.moveTo(d*ex-er,ey);g.lineTo(d*ex+er,ey);g.stroke()})}
    else{[-1,1].forEach(function(d){g.beginPath();g.ellipse(d*ex,ey+(fc==='sad'?er*.3:0),er*.8,er*1.1,0,0,7);g.fill()})}
    var my=fy+fh*.24;
    if(fc==='eat'){g.beginPath();g.ellipse(0,my,er*1.1,er*(.6+Math.abs(Math.sin(t*14))*.7),0,0,7);g.fill()}
    else if(fc==='happy'){g.beginPath();g.arc(0,my-er*.8,er*1.4,Math.PI*.15,Math.PI*.85);g.stroke()}
    else if(fc==='sad'){g.beginPath();g.arc(0,my+er*1.2,er*1.2,Math.PI*1.2,Math.PI*1.8);g.stroke();g.fillStyle='#9fd3ff';g.beginPath();var ty=ey+er*1.6+((t*30)%(s*.2));g.ellipse(ex+er*.3,ty,er*.35,er*.55,0,0,7);g.fill()}
    else if(fc!=='sleep'){g.beginPath();g.moveTo(-er,my);g.lineTo(er,my);g.stroke()}
    g.restore();
    // óculos do sábio
    if(st===4&&o.form==='sage'){g.strokeStyle='#e8c97e';g.lineWidth=3;g.beginPath();g.arc(-ex,ey,er*2,0,7);g.stroke();g.beginPath();g.arc(ex,ey,er*2,0,7);g.stroke();g.beginPath();g.moveTo(-ex+er*2,ey);g.lineTo(ex-er*2,ey);g.stroke()}
    // bochechas
    if(fc==='happy'||fc==='eat'){g.fillStyle='rgba(255,143,200,.35)';g.beginPath();g.arc(-fw*.42,fy+fh*.18,s*.05,0,7);g.arc(fw*.42,fy+fh*.18,s*.05,0,7);g.fill()}
    // sujidade / vírus
    var d=o.dirty||0;if(d>0){var pts=[[-.3,-.1],[.28,.05],[-.12,.3],[.18,-.32],[.34,.3],[-.36,.2]];for(var i=0;i<Math.round(d*pts.length);i++){virus(g,pts[i][0]*s,pts[i][1]*s,s*.06,t+i)}}
    g.restore();
  }
  function virus(g,x,y,r,t){g.save();g.translate(x,y);g.rotate(t*.8);g.fillStyle='#5fd39a';g.shadowColor='#5fd39a';g.shadowBlur=10;g.beginPath();for(var i=0;i<16;i++){var a=i/16*Math.PI*2,rr=i%2?r:r*1.45;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.shadowBlur=0;g.fillStyle='#0b3d26';g.beginPath();g.arc(-r*.3,-r*.15,r*.18,0,7);g.arc(r*.3,-r*.15,r*.18,0,7);g.fill();g.restore()}
  function shade(hex,p){var n=parseInt(hex.slice(1),16),r=(n>>16)+p,gg=((n>>8)&255)+p,b=(n&255)+p;r=Math.max(0,Math.min(255,r));gg=Math.max(0,Math.min(255,gg));b=Math.max(0,Math.min(255,b));return 'rgb('+r+','+gg+','+b+')'}

  /* ---------- cenário ---------- */
  var stars=[];for(var i=0;i<60;i++)stars.push([Math.random(),Math.random()*.6,Math.random()]);
  var floaters=[];for(i=0;i<22;i++)floaters.push({x:Math.random(),y:Math.random(),v:.02+Math.random()*.04,ch:Math.random()<.5?'0':'1'});
  function room(dt){
    var w=S.w,h=S.h,night=pet.asleep;
    var gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,night?'#04050a':'#0c0d12');gr.addColorStop(1,night?'#020203':'#060607');c.fillStyle=gr;c.fillRect(0,0,w,h);
    if(night){stars.forEach(function(s){c.globalAlpha=.3+.7*Math.abs(Math.sin(tt*1.5+s[2]*9));c.fillStyle='#fff';c.fillRect(s[0]*w,s[1]*h,1.6,1.6)});c.globalAlpha=1;c.fillStyle='#f6e7bd';c.shadowColor='#f6e7bd';c.shadowBlur=30;c.beginPath();c.arc(w*.85,h*.16,Math.min(w,h)*.05,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#04050a';c.beginPath();c.arc(w*.85+Math.min(w,h)*.022,h*.16-6,Math.min(w,h)*.045,0,7);c.fill()}
    else{c.font='500 13px "JetBrains Mono", monospace';c.textAlign='center';floaters.forEach(function(f){f.y-=f.v*dt;if(f.y<-.05){f.y=1.05;f.x=Math.random()}c.fillStyle='rgba(232,201,126,'+(.08+.1*Math.sin(tt+f.x*10))+')';c.fillText(f.ch,f.x*w,f.y*h)})}
    // chão em grelha
    var fy=h*.72;c.strokeStyle=night?'rgba(127,184,255,.10)':'rgba(247,249,250,.10)';c.lineWidth=1;
    for(var k=0;k<9;k++){var yy=fy+(h-fy)*Math.pow(k/8,1.7);c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke()}
    for(k=-10;k<=10;k++){c.beginPath();c.moveTo(w/2+k*w*.03,fy);c.lineTo(w/2+k*w*.16,h);c.stroke()}
    c.fillStyle='rgba(247,249,250,.35)';c.font='500 11px "JetBrains Mono", monospace';c.textAlign='left';c.fillText('MIA FUTURE · LAB '+(night?'· ZZZ':'· ONLINE'),14,22);
  }
  function drawBubble(x,y,txt){
    c.font='500 '+(S.w<500?15:17)+'px Inter, sans-serif';var maxW=Math.min(S.w*.8,340),words=txt.split(' '),lines=[],cur='';
    words.forEach(function(wd){var tst=cur?cur+' '+wd:wd;if(c.measureText(tst).width>maxW){lines.push(cur);cur=wd}else cur=tst});lines.push(cur);
    var lh=S.w<500?20:23,bw=Math.max.apply(null,lines.map(function(l){return c.measureText(l).width}))+28,bh=lines.length*lh+18;
    var bx=Math.max(8,Math.min(S.w-bw-8,x-bw/2)),by=Math.max(30,y-bh);
    c.fillStyle='rgba(247,249,250,.96)';MG.rr(c,bx,by,bw,bh,12);c.fill();c.beginPath();c.moveTo(x-8,by+bh);c.lineTo(x+8,by+bh);c.lineTo(x,by+bh+10);c.fill();
    c.fillStyle='#090909';c.textAlign='left';lines.forEach(function(l,i){c.fillText(l,bx+14,by+lh*(i+1)+2)});
  }

  /* ---------- mini-jogo 1: apanhar bits ---------- */
  var MJ=null;
  function startCatch(){
    mode='catch';MJ={t:25,score:0,items:[],spawn:0,px:S.w/2,tx:S.w/2,combo:0,caught:0};lockControls(true);MG.sfx('power');
  }
  function stepCatch(dt){
    var m=MJ,w=S.w,h=S.h;m.t-=dt;var prog=1-m.t/25;
    m.spawn-=dt;if(m.spawn<=0){m.spawn=Math.max(.32,1.0-prog*.65);var r=Math.random();m.items.push({x:30+Math.random()*(w-60),y:-20,v:(120+prog*220)*(h/420),k:r<.1?'gold':(r<.32+prog*.12?'bug':'bit'),ch:Math.random()<.5?'0':'1',rot:0})}
    m.px+=(m.tx-m.px)*Math.min(1,dt*12);
    var py=h-60,rad=Math.min(70,w*.1);
    for(var i=m.items.length-1;i>=0;i--){var it=m.items[i];it.y+=it.v*dt;it.rot+=dt*3;
      if(Math.abs(it.x-m.px)<rad&&Math.abs(it.y-py)<34){m.items.splice(i,1);
        if(it.k==='bug'){m.score=Math.max(0,m.score-3);m.combo=0;shake=.3;MG.sfx('bad');FX.burst(it.x,it.y,{n:14,color:'#e04856'});FX.text(it.x,it.y-20,'-3','#e04856')}
        else{var v=it.k==='gold'?3:1;m.combo++;if(m.combo%8===0){v+=2;FX.text(it.x,it.y-44,'COMBO!','#9fd3ff')}m.score+=v;m.caught++;MG.sfx(it.k==='gold'?'good':'eat');FX.burst(it.x,it.y,{n:it.k==='gold'?22:10,colors:it.k==='gold'?['#e8c97e','#fff']:['#7ff3ff','#e8c97e'],speed:180});FX.text(it.x,it.y-20,'+'+v)}
        continue}
      if(it.y>h+30)m.items.splice(i,1)}
    if(m.t<=0)endCatch();
  }
  function drawCatch(){
    var m=MJ,h=S.h;
    m.items.forEach(function(it){c.save();c.translate(it.x,it.y);
      if(it.k==='bug'){virus(c,0,0,13,it.rot);c.restore();return}
      c.shadowColor=it.k==='gold'?'#e8c97e':'#7ff3ff';c.shadowBlur=18;c.fillStyle=it.k==='gold'?'#e8c97e':'#7ff3ff';c.beginPath();c.arc(0,0,it.k==='gold'?16:13,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#090909';c.font='700 15px "JetBrains Mono", monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(it.k==='gold'?'★':it.ch,0,1);c.restore()});
    drawBot(c,m.px,h-70,Math.min(110,S.w*.16),{stage:pet.stage,form:pet.form,color:color(),face:'happy',t:tt});
    topText(T('Apanha os bits! Evita os vírus','Catch the bits! Avoid the viruses'),T('Pontos ','Score ')+m.score+' · '+Math.ceil(m.t)+'s');
  }
  function endCatch(){
    var m=MJ,s=pet.stats;mode='home';lockControls(false);
    s.fun=clamp(s.fun+Math.min(45,m.score*1.5));s.energy=clamp(s.energy-15);pet.care.play++;gain(m.score);
    if(m.caught>=30)MG.ach('pet_catch30');pet.best.catch=Math.max(pet.best.catch||0,m.score);
    MG.sfx('level');save();paintHud();
    result(T('Muito bem!','Well done!'),T('Fizeste '+m.score+' pontos. Recorde: '+pet.best.catch+'. '+pet.name+' está mais alegre!','You scored '+m.score+'. Best: '+pet.best.catch+'. '+pet.name+' is happier!'));
  }

  /* ---------- mini-jogo 2: caça-vírus ---------- */
  function startVirus(){
    mode='virus';MJ={t:20,vir:[],popped:0,grow:2.4};lockControls(true);
    for(var i=0;i<4;i++)addVirus();MG.sfx('power');
  }
  function addVirus(near){
    var cx=S.w/2,cy=S.h*.5,R=Math.min(S.w,S.h)*.32,a,r;
    if(near){a=Math.atan2(near.y-cy,near.x-cx)+(Math.random()-.5)*.9;r=Math.min(R,Math.hypot(near.x-cx,near.y-cy)+(Math.random()-.5)*40)}else{a=Math.random()*Math.PI*2;r=R*(.25+Math.random()*.75)}
    MJ.vir.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r*.9,r:0,born:tt});
  }
  function stepVirus(dt){
    var m=MJ;m.t-=dt;m.grow-=dt;
    m.vir.forEach(function(v){v.r=Math.min(1,v.r+dt*3)});
    if(m.grow<=0){m.grow=Math.max(1.3,2.4-(20-m.t)*.05);var n=m.vir.length;for(var i=0;i<n&&m.vir.length<20;i++)if(Math.random()<.55)addVirus(m.vir[i]);if(!m.vir.length){addVirus();addVirus()}}
    if(m.t<=0)endVirus();
  }
  function drawVirus(){
    var m=MJ;drawBot(c,S.w/2,S.h*.52,Math.min(S.w,S.h)*.62,{stage:pet.stage,form:pet.form,color:color(),face:m.vir.length>8?'sad':'ok',t:tt,blink:false});
    var sz=S.w<500?20:24;m.vir.forEach(function(v,i){virus(c,v.x,v.y,sz*v.r,tt*1.5+i)});
    topText(T('Toca nos vírus antes que se multipliquem!','Tap the viruses before they multiply!'),T('Limpos ','Cleaned ')+m.popped+' · '+Math.ceil(m.t)+'s');
  }
  function tapVirus(x,y){
    var m=MJ,best=-1,bd=48;m.vir.forEach(function(v,i){var d=Math.hypot(v.x-x,v.y-y);if(d<bd){bd=d;best=i}});
    if(best>=0){var v=m.vir.splice(best,1)[0];m.popped++;MG.sfx('zap');FX.burst(v.x,v.y,{n:16,colors:['#5fd39a','#fff'],speed:200});FX.text(v.x,v.y-20,'+1','#5fd39a')}
  }
  function endVirus(){
    var m=MJ,s=pet.stats,left=m.vir.length;mode='home';lockControls(false);
    s.clean=clamp(100-left*8);s.energy=clamp(s.energy-12);pet.care.clean++;gain(Math.round(m.popped*.8));
    if(left===0&&m.popped>=10)MG.ach('pet_clean');MG.sfx('level');save();paintHud();
    result(left===0?T('Limpeza perfeita!','Perfect clean-up!'):T('Limpeza feita','Clean-up done'),T('Apagaste '+m.popped+' vírus'+(left?' e ficaram '+left:'')+'. Limpeza: '+Math.round(s.clean)+'.','You removed '+m.popped+' viruses'+(left?' and '+left+' got away':'')+'. Clean: '+Math.round(s.clean)+'.'));
  }
  function topText(a,b){c.fillStyle='rgba(6,6,7,.7)';c.fillRect(0,0,S.w,52);c.fillStyle='#f7f9fa';c.font='600 '+(S.w<500?15:18)+'px Inter, sans-serif';c.textAlign='left';c.fillText(a,14,22);c.fillStyle='#e8c97e';c.font='500 13px "JetBrains Mono", monospace';c.fillText(b.toUpperCase(),14,42)}

  /* ---------- ensinar: perguntas verdadeiro / falso (factos verdadeiros) ---------- */
  var FACTS=[
    [1,'A palavra "robô" vem de uma peça de teatro checa de 1920, de Karel Čapek.','The word "robot" comes from a 1920 Czech play by Karel Čapek.','A peça chama-se R.U.R. e popularizou a palavra.','The play is called R.U.R. and made the word popular.'],
    [1,'Um byte tem 8 bits.','A byte has 8 bits.','Cada bit é um 0 ou um 1.','Each bit is a 0 or a 1.'],
    [0,'Os bancos pedem o teu PIN por SMS quando há um problema.','Banks ask for your PIN by text message when there is a problem.','Nenhum banco pede o PIN por SMS, e-mail ou telefone.','No bank asks for your PIN by text, email or phone.'],
    [0,'O cadeado (https) prova que um site é honesto.','The padlock (https) proves a website is honest.','O cadeado só quer dizer que a ligação é cifrada. Sites falsos também o têm.','The padlock only means the connection is encrypted. Fake sites have it too.'],
    [1,'Em 1997, o computador Deep Blue da IBM venceu o campeão mundial de xadrez Garry Kasparov.','In 1997, IBM\'s Deep Blue computer beat world chess champion Garry Kasparov.','Foi a primeira vez que uma máquina venceu um campeão mundial num encontro com regras de torneio.','It was the first time a machine beat a reigning world champion in a match under tournament rules.'],
    [1,'Em 2016, o programa AlphaGo venceu o campeão Lee Sedol no jogo Go.','In 2016, the AlphaGo program beat champion Lee Sedol at the game of Go.','Venceu por 4 jogos a 1.','It won 4 games to 1.'],
    [1,'Alan Turing propôs o "jogo da imitação" em 1950.','Alan Turing proposed the "imitation game" in 1950.','Hoje chama-se teste de Turing.','Today it is called the Turing test.'],
    [1,'A verificação em dois passos torna a tua conta mais difícil de roubar.','Two-step verification makes your account harder to steal.','Mesmo que alguém saiba a palavra-passe, precisa também do segundo passo.','Even if someone knows the password, they also need the second step.'],
    [1,'A IA consegue imitar uma voz a partir de uma gravação curta.','AI can copy a voice from a short recording.','Por isso, combina uma palavra secreta com a família para pedidos de dinheiro.','So agree a secret family word for money requests.'],
    [0,'Se um e-mail tem o logótipo do banco, é verdadeiro.','If an email has the bank\'s logo, it is real.','Logótipos copiam-se num segundo. Vê o endereço de quem envia.','Logos are copied in a second. Check the sender address.'],
    [1,'O primeiro iPhone foi apresentado em 2007.','The first iPhone was presented in 2007.','Steve Jobs apresentou-o em janeiro de 2007.','Steve Jobs presented it in January 2007.'],
    [1,'A World Wide Web foi criada por Tim Berners-Lee, no CERN.','The World Wide Web was created by Tim Berners-Lee at CERN.','A proposta é de 1989.','The proposal dates from 1989.'],
    [0,'1 kilobyte são exatamente 10 bytes.','1 kilobyte is exactly 10 bytes.','Um kilobyte são 1000 bytes (ou 1024, na contagem antiga).','A kilobyte is 1000 bytes (or 1024 in the older way of counting).'],
    [1,'As atualizações do sistema corrigem falhas de segurança.','System updates fix security holes.','Atualizar depressa fecha portas que os criminosos usam.','Updating quickly closes doors that criminals use.'],
    [0,'Uma rede Wi-Fi pública é sempre segura para entrar no banco.','Public Wi-Fi is always safe for online banking.','Em redes públicas, prefere os dados móveis para coisas importantes.','On public networks, prefer mobile data for important things.'],
    [1,'O código QR foi inventado no Japão, em 1994.','The QR code was invented in Japan in 1994.','Foi criado pela empresa Denso Wave para seguir peças de automóveis.','It was created by Denso Wave to track car parts.'],
    [0,'A IA nunca se engana.','AI is never wrong.','A IA pode inventar respostas com toda a confiança. Confirma sempre o que é importante.','AI can make up answers very confidently. Always check what matters.'],
    [1,'Os emojis nasceram no Japão.','Emojis were born in Japan.','"Emoji" é uma palavra japonesa: imagem + letra.','"Emoji" is a Japanese word: picture + character.'],
    [1,'Um vírus informático pode espalhar-se por anexos de e-mail.','A computer virus can spread through email attachments.','Não abras anexos que não estavas à espera.','Do not open attachments you were not expecting.'],
    [1,'O primeiro "bug" registado foi uma traça verdadeira encontrada num computador em 1947.','The first recorded "bug" was a real moth found in a computer in 1947.','Foi colada no caderno de registo do computador Harvard Mark II.','It was taped into the log book of the Harvard Mark II computer.'],
    [0,'Para receber dinheiro por MB WAY tens de introduzir o teu PIN.','To receive money by MB WAY you must enter your PIN.','Para receber não é preciso PIN. Quem te pede o PIN quer pagar-se a si próprio.','You never need a PIN to receive money. Whoever asks for it wants to pay themselves.'],
    [1,'O ChatGPT foi lançado ao público em novembro de 2022.','ChatGPT was released to the public in November 2022.','Chegou a 100 milhões de utilizadores em poucos meses, segundo estimativas.','It reached an estimated 100 million users within a few months.'],
    [0,'Uma palavra-passe curta com símbolos é sempre mais forte do que uma frase longa.','A short password with symbols is always stronger than a long phrase.','Em geral, o comprimento conta muito: uma frase longa e única é mais forte.','In general, length matters a lot: a long, unique phrase is stronger.'],
    [1,'As fotos podem guardar o local onde foram tiradas.','Photos can store the place where they were taken.','Chama-se dados EXIF. Muitas redes sociais apagam-nos, mas nem todas as apps o fazem.','These are called EXIF data. Many social networks remove them, but not every app does.']
  ];
  var Q=null;
  function startTeach(){
    var pool=FACTS.map(function(f,i){return i}).filter(function(i){return (pet.seen||[]).indexOf(i)<0});
    if(pool.length<5){pet.seen=[];pool=FACTS.map(function(f,i){return i})}
    pool.sort(function(){return Math.random()-.5});Q={list:pool.slice(0,5),i:0,ok:0};
    pet.stats.energy=clamp(pet.stats.energy-8);pet.care.teach++;mode='quiz';lockControls(true);askQ();
  }
  function askQ(){
    var f=FACTS[Q.list[Q.i]];
    ovb.innerHTML='<p class="bw-sec-label">'+T('Lição','Lesson')+' · '+(Q.i+1)+' / 5</p><p class="q-q">'+MG.esc(T(f[1],f[2]))+'</p><div class="q-btns"><button type="button" class="bw-btn-box" data-v="1">✔ '+T('Verdade','True')+'</button><button type="button" class="bw-btn-box bw-btn-ghost" data-v="0">✘ '+T('Mentira','False')+'</button></div><div class="q-fb" id="q-fb"></div>';
    ov.hidden=false;
    ovb.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){answer(+b.dataset.v,f)}});
  }
  function answer(v,f){
    var right=v===f[0],fb=document.getElementById('q-fb');(pet.seen=pet.seen||[]).push(Q.list[Q.i]);
    ovb.querySelectorAll('[data-v]').forEach(function(b){b.disabled=true});
    if(right){Q.ok++;pet.quizStreak++;pet.stats.know=clamp(pet.stats.know+8);gain(10);MG.sfx('good');if(pet.quizStreak>=5)MG.ach('pet_quiz5')}else{pet.quizStreak=0;pet.stats.know=clamp(pet.stats.know+2);MG.sfx('bad')}
    fb.innerHTML='<b>'+(right?T('Certo! ','Right! '):T('Quase. ','Not quite. '))+(f[0]?T('É verdade.','It is true.'):T('É mentira.','It is false.'))+'</b> '+MG.esc(T(f[3],f[4]))+'<div class="row" style="margin-top:14px"><button type="button" class="bw-btn-box" id="q-next">'+(Q.i<4?T('Próxima','Next'):T('Terminar','Finish'))+' →</button></div>';
    document.getElementById('q-next').onclick=function(){Q.i++;if(Q.i<5)askQ();else{ov.hidden=true;mode='home';lockControls(false);save();paintHud();say(T('Aprendi '+Q.ok+' coisas novas! Obrigado!','I learned '+Q.ok+' new things! Thank you!'),5)}};
  }

  /* ---------- ações ---------- */
  function lockControls(on){document.querySelectorAll('#pet-controls button').forEach(function(b){b.disabled=on});if(on){var r=cv.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)try{cv.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}}}
  function result(title,txt){ovb.innerHTML='<h2>'+MG.esc(title)+'</h2><p>'+MG.esc(txt)+'</p><div class="row"><button type="button" class="bw-btn-box" id="ov-ok">OK</button></div>';ov.hidden=false;document.getElementById('ov-ok').onclick=function(){ov.hidden=true}}
  function needAwake(){if(pet.asleep){say(T('Zzz… estou a dormir. Toca em "Acordar".','Zzz… I am sleeping. Tap "Wake up".'));MG.sfx('bad');return false}return true}
  function needHatched(){if(pet.stage===0){say(T('Ainda sou um ovo! Aquece-me com dados.','I am still an egg! Warm me up with data.'));return false}return true}
  function act(a){
    MG.sfx('tap');if(mode!=='home')return;
    if(a==='card')return card();
    if(a==='sleep'){if(!needHatched())return;pet.asleep=!pet.asleep;say(pet.asleep?T('Boa noite… zzz','Good night… zzz'):T('Bom dia!','Good morning!'));paintSleep();save();return}
    if(!needAwake())return;
    if(a==='feed'){
      if(pet.stage===0){gain(4);FX.burst(S.w/2,S.h*.5,{n:18,chars:['0','1'],color:'#e8c97e',speed:140,size:3});MG.sfx('eat');say(T('O ovo mexeu-se!','The egg moved!'),2);save();paintHud();return}
      if(pet.stats.food>=95){say(T('Estou cheio! Obrigado.','I am full! Thank you.'));return}
      pet.stats.food=clamp(pet.stats.food+18);pet.stats.energy=clamp(pet.stats.energy+4);gain(5);pet.counts.feed++;eatT=1.2;MG.sfx('eat');
      var snacks=[['um livro','a book'],['música','music'],['fotos de gatos','cat photos'],['um mapa','a map'],['receitas','recipes'],['poemas','poems']],sn=snacks[(Math.random()*snacks.length)|0];
      for(var i=0;i<26;i++)FX.p.push({x:S.w/2+(Math.random()-.5)*S.w*.5,y:-10-Math.random()*80,vx:0,vy:220+Math.random()*120,life:1,max:1,size:3.5,color:'#e8c97e',g:0,ch:Math.random()<.5?'0':'1'});
      say(T('Nham! Comi '+sn[0]+' em dados!','Yum! I ate '+sn[1]+' as data!'),2.5);
      if(pet.counts.feed>=10)MG.ach('pet_feed10');save();paintHud();return}
    if(!needHatched())return;
    if(a==='play'){if(pet.stats.energy<20){say(T('Estou cansado… deixa-me dormir um bocadinho.','I am tired… let me nap a little.'));return}startCatch();return}
    if(a==='teach'){if(pet.stats.energy<12){say(T('Estou cansado para aprender agora.','I am too tired to learn now.'));return}startTeach();return}
    if(a==='clean'){if(pet.stats.energy<15){say(T('Estou cansado… deixa-me dormir um bocadinho.','I am tired… let me nap a little.'));return}startVirus();return}
  }
  document.querySelectorAll('#pet-controls [data-a]').forEach(function(b){b.onclick=function(){act(b.dataset.a)}});

  /* ---------- cartão partilhável ---------- */
  function card(){
    if(!pet.name)return;
    var k=document.createElement('canvas');k.width=1080;k.height=1350;var g=k.getContext('2d');
    g.fillStyle='#090909';g.fillRect(0,0,1080,1350);g.strokeStyle='rgba(247,249,250,.18)';g.lineWidth=2;MG.rr(g,40,40,1000,1270,40);g.stroke();
    g.fillStyle='#8a8b8e';g.font='500 30px "JetBrains Mono", monospace';g.textAlign='left';g.fillText(T('MIA FUTURE · PET DE IA','MIA FUTURE · AI PET'),90,120);
    g.fillStyle='#e8c97e';g.textAlign='right';g.fillText(T('DIA ','DAY ')+(1+Math.floor(ageH()/24)),990,120);
    var rg=g.createRadialGradient(540,600,40,540,600,420);rg.addColorStop(0,'rgba(232,201,126,.20)');rg.addColorStop(1,'rgba(9,9,9,0)');g.fillStyle=rg;g.fillRect(0,200,1080,800);
    drawBot(g,540,640,520,{stage:pet.stage,form:pet.form,color:color(),face:pet.asleep?'sleep':'happy',t:0.3,xp:pet.xp});
    g.textAlign='center';g.fillStyle='#f7f9fa';g.font='500 84px "JetBrains Mono", monospace';g.fillText(pet.name.toUpperCase(),540,1040);
    var st=pet.stage===4&&pet.form?T(FORMS[pet.form][0],FORMS[pet.form][1]):T(STG[pet.stage][0],STG[pet.stage][1]);
    g.fillStyle='#e8c97e';g.font='italic 52px Lora, Georgia, serif';g.fillText(st,540,1110);
    g.fillStyle='#8a8b8e';g.font='500 30px "JetBrains Mono", monospace';g.fillText(pet.xp+' XP · '+((pet.streak&&pet.streak.best)||1)+T(' DIAS SEGUIDOS',' DAYS IN A ROW')+' · '+Object.keys(MG.raw().ach).filter(function(a){return a.indexOf('pet_')===0}).length+' 🏆',540,1180);
    g.fillStyle='#5c5d61';g.font='500 28px "JetBrains Mono", monospace';g.fillText('miafuture.com/games',540,1260);
    var url=k.toDataURL('image/png');
    MG.share(T('O meu pet de IA '+pet.name+' já é '+st.toLowerCase()+' (dia '+(1+Math.floor(ageH()/24))+')! Cria o teu:','My AI pet '+pet.name+' is now a '+st.toLowerCase()+' (day '+(1+Math.floor(ageH()/24))+')! Make yours:'),{page:'games-pet.html',image:url,filename:'pet-'+pet.name.toLowerCase()+'.png',onShare:function(){MG.ach('pet_card')}});
  }

  /* ---------- adotar ---------- */
  function adopt(){
    ovb.innerHTML='<h2>'+T('Apareceu um ovo de dados!','A data egg appeared!')+'</h2><p>'+T('Dá um nome ao teu pet de IA. Vais cuidar dele todos os dias: dar-lhe dados, brincar, ensinar e limpar vírus.','Give your AI pet a name. You will care for it every day: feed it data, play, teach it and clean viruses.')+'</p><input class="g-input" id="pet-name" maxlength="12" value="BIT" aria-label="Nome"><div class="row"><button type="button" class="bw-btn-box" id="pet-go">🥚 '+T('Adotar','Adopt')+'</button></div>';
    ov.hidden=false;
    document.getElementById('pet-go').onclick=function(){var n=(document.getElementById('pet-name').value||'BIT').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,12)||'BIT';pet.name=n.charAt(0).toUpperCase()+n.slice(1).toLowerCase();pet.born=Date.now();pet.last=Date.now();ov.hidden=true;MG.ach('pet_hello');MG.sfx('good');MG.markDay(pet);save();paintHud();say(T('Olá! Sou o '+pet.name+'. Toca em mim!','Hi! I am '+pet.name+'. Tap me!'),5)};
  }

  /* ---------- toque no canvas ---------- */
  MG.pointer(cv,function(type,x,y){
    if(mode==='catch'){if(type==='down'||type==='move')MJ.tx=x;return}
    if(mode==='virus'){if(type==='down')tapVirus(x,y);return}
    if(type!=='down'||mode!=='home'||!pet.name)return;
    var px=S.w/2,py=S.h*.55,R=Math.min(S.w,S.h)*.3;
    if(Math.hypot(x-px,y-py)<R){
      if(pet.stage===0){gain(2);MG.sfx('tap');FX.burst(x,y,{n:8,color:'#e8c97e',speed:120});save();paintHud();return}
      if(pet.asleep){say('Zzz…');return}
      pet.stats.fun=clamp(pet.stats.fun+1.5);MG.sfx('flip');FX.burst(x,y,{n:10,chars:['♥'],color:'#ff8fc8',speed:110,size:2.5,grav:-40});
      if(Math.random()<.35)say([T('Hihi! Faz cócegas!','Hehe! That tickles!'),T('Gosto de festinhas!','I love pats!'),'♥ ♥ ♥'][(Math.random()*3)|0],2);
    }
  });

  /* ---------- ciclo ---------- */
  function frame(now){
    var dt=Math.min(.05,(now-t0)/1000);t0=now;tt+=dt;
    if(shake>0)shake-=dt;var sx=shake>0?(Math.random()-.5)*10:0;
    c.save();c.translate(sx,0);room(dt);
    if(mode==='catch')stepCatch(dt),drawCatch();
    else if(mode==='virus')stepVirus(dt),drawVirus();
    else if(pet.name){
      blinkT-=dt;var blink=blinkT<.12;if(blinkT<0)blinkT=2+Math.random()*3;
      if(eatT>0)eatT-=dt;
      var s=Math.min(S.w*.5,S.h*.62);
      drawBot(c,S.w/2,S.h*.56,s,{stage:pet.stage,form:pet.form,color:color(),face:face(),t:tt,blink:blink,xp:pet.xp,warm:pet.xp/20,dirty:pet.stage>0?Math.max(0,(45-pet.stats.clean)/35):0});
      if(pet.asleep&&Math.random()<dt*1.2)FX.p.push({x:S.w/2+s*.25,y:S.h*.56-s*.5,vx:20,vy:-30,life:2,max:2,size:22,color:'#9fd3ff',g:0,txt:'z'});
      if(bubble&&tt<bubble.until)drawBubble(S.w/2,S.h*.56-s*.62,bubble.txt);
    }
    FX.update(dt);FX.draw(c);
    if(flash>0){c.fillStyle='rgba(255,255,255,'+flash+')';c.fillRect(0,0,S.w,S.h);flash-=dt*1.5}
    c.restore();
    requestAnimationFrame(frame);
  }

  /* ---------- arranque ---------- */
  MG.bindMute(document.getElementById('g-mute'));
  document.getElementById('g-ach').onclick=function(){MG.showAch('pet')};
  MG.cloud.mount(document.getElementById('g-account'),true);
  MG.cloud.afterSync=function(){pet=MG.get('pet',DEF);paintHud();paintSleep()};
  if(!pet.name)adopt();
  else{
    var away=(Date.now()-(pet.last||Date.now()))/H;
    if(away>0){decay(away,away>6?15:FLOOR)}
    var st=MG.markDay(pet);if(st.count>=3)MG.ach('pet_streak3');if(st.count>=7)MG.ach('pet_streak7');
    checkEvolve();save();
    if(away>6&&pet.stage>0)say(T('Tive saudades tuas! Dormi um bocadinho à tua espera.','I missed you! I napped while waiting for you.'),6);
    else setTimeout(idleTalk,1200);
  }
  setInterval(function(){if(!pet.name)return;var now=Date.now(),h=(now-(pet.last||now))/H;decay(h);pet.last=now;checkEvolve();paintHud();if(now-lastSave>15000){lastSave=now;save()}},1000);
  setInterval(function(){if(!bubble||tt>bubble.until)idleTalk()},14000);
  MG.onLang(function(){paintHud();paintSleep();if(!ov.hidden&&!pet.name)adopt()});
  paintHud();paintSleep();requestAnimationFrame(frame);
})();
