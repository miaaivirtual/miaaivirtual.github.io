(function(){
  'use strict';
  function paint(){
    var p=MG.raw().games;
    var pet=p.pet,def=p.defender,day=p.daily;
    var STG=[['Ovo','Egg'],['Bebé','Baby'],['Criança','Kid'],['Jovem','Teen'],['Adulto','Adult']];
    document.getElementById('rec-pet').textContent=pet&&pet.name?(pet.name+' · '+MG.t(STG[pet.stage||0][0],STG[pet.stage||0][1])+' · '+MG.t('dia ','day ')+(1+Math.floor((Date.now()-pet.born)/864e5))):MG.t('Ainda sem pet — adota um!','No pet yet — adopt one!');
    document.getElementById('rec-defender').textContent=def&&def.best&&def.best.score?MG.t('Recorde: ','Best: ')+def.best.score+' · '+MG.t('nível ','level ')+(def.best.level||1):MG.t('Ainda sem recorde','No record yet');
    var st=day&&day.streak;
    document.getElementById('rec-daily').textContent=day&&day.best&&day.best.wins?MG.t('Vitórias: ','Wins: ')+day.best.wins+' · '+MG.t('sequência: ','streak: ')+((st&&st.count)||0)+' 🔥':MG.t('Joga o desafio de hoje','Play today\'s challenge');
    var ids=Object.keys(MG.ACH),on=ids.filter(MG.hasAch).length;
    document.getElementById('ach-count').textContent=on+' / '+ids.length;
    document.getElementById('ach-grid').innerHTML=ids.map(function(id){var a=MG.ACH[id],h=MG.hasAch(id);var g={pet:MG.t('Pet','Pet'),defender:'Defender',daily:MG.t('Desafio','Daily')}[a[0]];return '<div class="g-ach'+(h?' on':'')+'"><b>'+(h?'✓ ':'🔒 ')+g+' · '+MG.esc(MG.t(a[1],a[2]))+'</b>'+MG.esc(MG.t(a[3],a[4]))+'</div>'}).join('');
  }
  MG.cloud.mount(document.getElementById('g-account'));
  MG.cloud.afterSync=paint;
  MG.onLang(paint);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();
})();
