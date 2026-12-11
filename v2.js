(function(){
  var D=window.MIA_DATA||{events:[]};
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function lang(){var l=(document.documentElement.lang||'').toLowerCase();return l.indexOf('pt')===0?'pt':'en'}
  function sync(){document.documentElement.setAttribute('data-lang',lang())}
  sync(); new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  var box=document.getElementById('v2-pulse-list');
  function render(ev){ if(!box)return; var seen={},out=[];
    ev.forEach(function(e){var k=(e.title||'').toLowerCase().split(/\W+/).slice(0,3).join(' ');if(!e.url||seen[k]||out.length>=4)return;seen[k]=1;out.push(e)});
    box.innerHTML=out.map(function(e,i){return '<a class="bw-board-row tone-angel" href="'+esc(e.url)+'" target="_blank" rel="noopener"><span class="bw-row-left"><span class="bw-dot is-angel"></span><span class="v2-news-title">'+esc(e.title)+'</span></span><span class="v2-sub v2-news-meta">'+esc(e.source)+' · '+esc(e.date)+'</span><span class="bw-row-right"><span class="bw-row-tag"><span class="pt">LER MAIS</span><span class="en">READ MORE</span></span><span class="bw-row-arrow">&rarr;</span></span></a>'}).join('');
  }
  render(D.events||[]);
  try{fetch('https://miafuture.com/data/pulse-feed.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.events&&j.events.length)render(j.events)}).catch(function(){})}catch(e){}
  var h=document.getElementById('v2-ajuda');
  function open(){h.hidden=false}
  document.getElementById('v2HelpBtn').onclick=open;
  document.getElementById('v2HelpClose').onclick=function(){h.hidden=true};
  h.addEventListener('click',function(e){if(e.target===h)h.hidden=true});
  document.querySelectorAll('[data-help]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();open()})});
})();
