/* MIA FUTURE · Jogos — gravação na nuvem com o MESMO login Google do fórum (Supabase, plano grátis).
   Só usa a configuração pública que o fórum já usa. Não lê nem escreve dados do fórum.
   Tabela própria: public.game_saves (uma linha por utilizador, só o próprio a vê). */
(function(){
  'use strict';
  var SUPABASE_URL='https://bmpvinhoaarzkjwjdxzg.supabase.co';
  var SUPABASE_ANON_KEY='sb_publishable_UMr2ArK0oH_0NjHchTs0IQ_BbSglJRl';
  var LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  var LIVE_HOSTS=['miafuture.com','www.miafuture.com','miaaivirtual.github.io'];
  var C=MG.cloud={state:'loading',user:null,client:null,listeners:[]};
  function set(s){C.state=s;C.listeners.forEach(function(f){try{f(C)}catch(e){}})}
  C.on=function(f){C.listeners.push(f);f(C)};
  C.isLiveHost=LIVE_HOSTS.indexOf(location.hostname)>=0;

  function loadLib(cb){
    if(window.supabase&&window.supabase.createClient)return cb();
    var s=document.createElement('script');s.src=LIB;s.async=true;s.onload=cb;s.onerror=function(){set('offline')};document.head.appendChild(s);
  }
  function start(){
    if(!C.isLiveHost){set('preview');return}
    loadLib(function(){
      try{
        C.client=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      }catch(e){set('offline');return}
      C.client.auth.onAuthStateChange(function(ev,session){
        var u=session&&session.user||null;
        if(ev==='SIGNED_IN'&&(location.hash.indexOf('access_token')>=0||location.search.indexOf('code=')>=0))history.replaceState({},document.title,location.pathname);
        if(u&&(!C.user||C.user.id!==u.id)){C.user=u;setTimeout(firstSync,0)}
        if(!u){C.user=null;set('signed-out')}
      });
      C.client.auth.getSession().then(function(r){var u=r&&r.data&&r.data.session&&r.data.session.user;if(u){C.user=u;firstSync()}else set('signed-out')});
    });
  }
  C.name=function(){var m=C.user&&C.user.user_metadata||{};return m.full_name||m.name||(C.user&&C.user.email||'').split('@')[0]||''};
  C.avatar=function(){var m=C.user&&C.user.user_metadata||{};return m.avatar_url||m.picture||''};

  C.signIn=function(){
    if(!C.isLiveHost){MG.toast(MG.t('Na pré-visualização o login não está ativo. No site, usa o mesmo login Google do fórum.','Sign-in is off in this preview. On the site it uses the same Google sign-in as the forum.'));return}
    if(!C.client)return;
    C.client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}).then(function(r){if(r&&r.error)MG.toast(MG.t('Não foi possível entrar. Tenta de novo.','Could not sign in. Please try again.'))});
  };
  C.signOut=function(){if(C.client)C.client.auth.signOut();C.user=null;set('signed-out')};

  /* 1.º login neste aparelho: o progresso local (sem conta) passa para a conta */
  function firstSync(){
    set('syncing');
    C.client.from('game_saves').select('data,updated_at').eq('user_id',C.user.id).maybeSingle().then(function(r){
      if(r.error){set(/PGRST205|does not exist|schema cache/i.test(r.error.message||'')||r.status===404?'no-table':'error');return}
      var local=MG.raw(),cloud=r.data&&r.data.data;
      var merged;
      if(!local.owner||local.owner===C.user.id){merged=MG.merge(local,cloud)} // convidado -> conta, ou a mesma conta
      else{try{localStorage.setItem('mia_games_v1_prev_'+local.owner,JSON.stringify(local))}catch(e){} merged=MG.merge(null,cloud)} // outra conta neste aparelho: guardar à parte
      merged.owner=C.user.id;MG.replace(merged);
      upload(function(ok){set(ok?'signed-in':'error');if(ok&&!cloud&&Object.keys(local.games||{}).length)MG.toast(MG.t('O teu progresso foi guardado na tua conta.','Your progress is now saved to your account.'));if(C.afterSync)C.afterSync()});
    });
  }
  function upload(cb){
    if(!C.client||!C.user){cb&&cb(false);return}
    var s=MG.raw();s.owner=C.user.id;
    C.client.from('game_saves').upsert({user_id:C.user.id,data:s,updated_at:new Date().toISOString()},{onConflict:'user_id'}).then(function(r){cb&&cb(!r.error)});
  }
  var timer=null;
  C.queue=function(){if(C.state!=='signed-in')return;clearTimeout(timer);timer=setTimeout(function(){upload()},2500)};
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&C.state==='signed-in'){clearTimeout(timer);upload()}});

  /* bloco de conta reutilizável */
  C.mount=function(el,compact){
    function paint(){
      var s=C.state,h='';
      if(s==='signed-in'||s==='syncing'){
        h='<span class="g-chip">'+(C.avatar()?'<img src="'+MG.esc(C.avatar())+'" alt="">':'☁')+MG.esc(C.name())+' · <span class="pt">'+(s==='syncing'?'a sincronizar':'guardado na nuvem')+'</span><span class="en">'+(s==='syncing'?'syncing':'saved to cloud')+'</span></span> <button type="button" class="g-icon-btn" data-c="out"><span class="pt">Sair</span><span class="en">Sign out</span></button>';
      }else if(s==='no-table'){
        h='<span class="g-chip">'+MG.esc(C.name())+' · <span class="pt">a nuvem dos jogos ainda não está ligada; o progresso fica neste aparelho</span><span class="en">game cloud not switched on yet; progress stays on this device</span></span>';
      }else{
        h='<button type="button" class="bw-btn-box'+(compact?' bw-btn-ghost':'')+'" data-c="in"><span aria-hidden="true">G</span> <span class="pt">Entrar com Google</span><span class="en">Sign in with Google</span></button>'+
          (compact?'':'<span class="g-chip"><span class="pt">'+(s==='preview'?'pré-visualização: login desligado':'sem conta: guardado neste aparelho')+'</span><span class="en">'+(s==='preview'?'preview: sign-in off':'no account: saved on this device')+'</span></span>');
      }
      el.innerHTML=h;
      var i=el.querySelector('[data-c="in"]');if(i)i.onclick=C.signIn;
      var o=el.querySelector('[data-c="out"]');if(o)o.onclick=C.signOut;
    }
    C.on(paint);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
