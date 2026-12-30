/* ============================================================================
 * MIA FUTURE — Community Forum Controller (community.js)
 * Supports:
 *  1) Live Supabase + 1-Click Google OAuth when SUPABASE_URL & KEY are set
 *  2) Local mode (localStorage) if the backend cannot be reached
 *  3) Full EN & PT-PT interface localization
 * ============================================================================ */

// ----------------------------------------------------------------------------
// CONFIGURATION — Supabase project for the live forum (publishable key only)
// ----------------------------------------------------------------------------
const SUPABASE_URL = 'https://bmpvinhoaarzkjwjdxzg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_UMr2ArK0oH_0NjHchTs0IQ_BbSglJRl';

const STORAGE_KEYS = {
  threads: 'mia_community_v1_threads',
  upvotes: 'mia_community_v1_upvotes',
  lang: 'mia_community_v1_lang',
  guestName: 'mia_community_v1_guest'
};

// ----------------------------------------------------------------------------
// TRANSLATIONS (EN & PT-PT)
// ----------------------------------------------------------------------------
const I18N = {
  en: {
    navHome: 'Home',
    navLens: 'Optical Lens',
    navScamShield: 'Scam Shield',
    navAcademy: 'Academy',
    navPrompts: 'Prompts',
    navApps: 'Apps',
    navCommunity: 'Community',
    navVault: 'Free Vault',
    liveBadge: 'Live · 21:45',
    heroKicker: 'MIA FUTURE · Community Hub',
    inviteTitle: 'Talk to us',
    inviteText: 'The liveliest place is the comments. Tell us what you would like to see next in Born from the Storm.',
    inviteCta: 'Comment on Episode 3',
    heroTitlePrefix: 'Ask, Share & Stay Safe ',
    heroTitleGrad: 'Together',
    heroSub: 'A friendly, zero-jargon forum for scam alerts, practical AI prompts, everyday tech help, free tool ideas, and Angel vs Devil debates.',
    modePreview: 'Offline mode',
    modePreviewTip: 'The forum server is unreachable. Anything you write stays on this device only.',
    modeLive: 'Community Online',
    modeLiveTip: 'Connected to Supabase with real-time Google authentication.',
    statDiscussions: 'Discussions',
    statSolved: 'Solved',
    statReplies: 'Replies',
    catTitle: 'Categories',
    catAll: 'All Discussions',
    catScam: 'Scam Alerts',
    catPrompts: 'AI Tips & Prompts',
    catTech: 'Everyday Tech Help',
    catTools: 'Free Tools & Ideas',
    catAngelDevil: 'Angel vs Devil',
    rulesTitle: 'Community Rules',
    rule1: 'Be kind & zero jargon — everyone starts somewhere.',
    rule2: 'Never share passwords, PINs, or private bank details.',
    rule3: 'No spam, affiliate dumps, or shady crypto links.',
    rule4: 'English & Português (PT) are both warmly welcome.',
    quickLinksTitle: 'Quick Hub Links',
    quickAcademy: 'Free AI Academy Lessons',
    quickScam: 'Scam Shield Checker',
    quickApps: '15+ Free Browser Apps',
    searchPlaceholder: 'Search scam alerts, prompts, tech help...',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign out',
    newPost: '+ New Post',
    sortHot: 'Hot',
    sortNew: 'New',
    sortTop: 'Top',
    sortSolved: 'Solved',
    langFilterAll: 'All Languages',
    pinned: 'Pinned',
    solved: 'Solved',
    solution: 'Accepted Solution',
    repliesLabel: 'replies',
    replySingular: 'reply',
    noThreadsTitle: 'No posts here yet',
    noThreadsSub: 'Start the first one, or come and talk to us on YouTube and social media.',
    modalNewTitle: 'Start a New Discussion',
    fieldCategory: 'Category',
    fieldLanguage: 'Language',
    fieldAuthor: 'Your Display Name (Preview Mode)',
    fieldAuthorPlaceholder: 'e.g. Ana Silva or Alex',
    fieldTitle: 'Title',
    fieldTitlePlaceholder: 'Write a clear, helpful headline...',
    fieldBody: 'Details',
    fieldBodyPlaceholder: 'Share context, paste a suspicious SMS (without personal info), or describe what you need help with...',
    cancel: 'Cancel',
    publishPost: 'Publish Discussion',
    replyPlaceholder: 'Write a helpful reply, share your experience, or add a tip...',
    postReply: 'Post Reply',
    signInToReply: 'Sign in with Google to post a reply',
    markSolution: 'Mark as Solution',
    unmarkSolution: 'Remove Solution',
    edit: 'Edit',
    delete: 'Delete',
    pin: 'Pin',
    unpin: 'Unpin',
    saveChanges: 'Save Changes',
    postedBy: 'Posted by',
    toastPosted: 'Discussion published!',
    toastReplied: 'Reply added!',
    toastUpvoted: 'Upvoted!',
    toastThreadUpdated: 'Post updated!',
    toastThreadDeleted: 'Post deleted!',
    toastReplyUpdated: 'Reply updated!',
    toastReplyDeleted: 'Reply deleted!',
    toastPinned: 'Post pinned!',
    toastUnpinned: 'Post unpinned!',
    confirmDeleteThread: 'Are you sure you want to delete this post? This cannot be undone.',
    confirmDeleteReply: 'Are you sure you want to delete this reply?',
    toastSignInRequired: 'Please sign in with Google first.',
    toastPreviewAuth: 'Offline mode: what you write stays on this device only.',
    toastError: 'Something went wrong. Please try again.',
    footerCopy: '© 2026 MIA FUTURE · miafuture.com · Built for everyday clarity & digital safety.',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms of Use',
    footerAbout: 'About',
    footerContact: 'Contact'
  },
  pt: {
    navHome: 'Início',
    navLens: 'A Lente',
    navScamShield: 'Escudo',
    navAcademy: 'Academia',
    navPrompts: 'Prompts',
    navApps: 'Apps',
    navCommunity: 'Comunidade',
    navVault: 'Cofre Grátis',
    liveBadge: 'Direto · 21:45',
    heroKicker: 'MIA FUTURE · Centro Comunitário',
    inviteTitle: 'Fala connosco',
    inviteText: 'A conversa está nos comentários. Conta-nos o que gostavas de ver a seguir em Born from the Storm.',
    inviteCta: 'Comentar no Episódio 3',
    heroTitlePrefix: 'Pergunta, Partilha e Protege-te ',
    heroTitleGrad: 'Em Conjunto',
    heroSub: 'Um fórum amigável e sem jargão técnico para alertas de burlas, prompts úteis de IA, ajuda tecnológica do dia a dia, ideias de ferramentas grátis e debates Anjo vs Diabo.',
    modePreview: 'Modo offline',
    modePreviewTip: 'Não há ligação ao servidor do fórum. O que escreveres fica apenas neste dispositivo.',
    modeLive: 'Comunidade Online',
    modeLiveTip: 'Ligado ao Supabase com autenticação Google real.',
    statDiscussions: 'Discussões',
    statSolved: 'Resolvidas',
    statReplies: 'Respostas',
    catTitle: 'Categorias',
    catAll: 'Todas as Discussões',
    catScam: 'Alertas de Burlas',
    catPrompts: 'Dicas & Prompts de IA',
    catTech: 'Ajuda Tech do Dia a Dia',
    catTools: 'Ferramentas Grátis & Ideias',
    catAngelDevil: 'Anjo vs Diabo',
    rulesTitle: 'Regras da Comunidade',
    rule1: 'Sê simpático e evita jargão — todos começamos do zero.',
    rule2: 'Nunca partilhes palavras-passe, PINs ou dados bancários.',
    rule3: 'Sem spam, links suspeitos ou esquemas de criptomoedas.',
    rule4: 'Português (PT) e Inglês são ambos muito bem-vindos.',
    quickLinksTitle: 'Atalhos Rápidos',
    quickAcademy: 'Aulas Grátis da Academia IA',
    quickScam: 'Verificador Anti-Burlas',
    quickApps: '15+ Apps Grátis no Navegador',
    searchPlaceholder: 'Pesquisar alertas de burlas, prompts, ajuda tech...',
    signInGoogle: 'Iniciar sessão com Google',
    signOut: 'Terminar sessão',
    newPost: '+ Nova Publicação',
    sortHot: 'Em Alta',
    sortNew: 'Recentes',
    sortTop: 'Mais Votados',
    sortSolved: 'Resolvidos',
    langFilterAll: 'Todos os Idiomas',
    pinned: 'Fixado',
    solved: 'Resolvido',
    solution: 'Solução Aceite',
    repliesLabel: 'respostas',
    replySingular: 'resposta',
    noThreadsTitle: 'Ainda não há publicações',
    noThreadsSub: 'Começa a primeira, ou vem falar connosco no YouTube e nas redes.',
    modalNewTitle: 'Criar Nova Discussão',
    fieldCategory: 'Categoria',
    fieldLanguage: 'Idioma',
    fieldAuthor: 'O teu Nome (Modo de Pré-visualização)',
    fieldAuthorPlaceholder: 'ex.: Ana Silva ou Tiago',
    fieldTitle: 'Título',
    fieldTitlePlaceholder: 'Escreve um título claro e direto...',
    fieldBody: 'Detalhes',
    fieldBodyPlaceholder: 'Partilha o contexto, cola uma SMS suspeita (sem dados pessoais) ou descreve a tua dúvida...',
    cancel: 'Cancelar',
    publishPost: 'Publicar Discussão',
    replyPlaceholder: 'Escreve uma resposta útil, partilha a tua experiência ou deixa uma dica...',
    postReply: 'Enviar Resposta',
    signInToReply: 'Inicia sessão com Google para responder',
    markSolution: 'Marcar como Solução',
    unmarkSolution: 'Remover Solução',
    edit: 'Editar',
    delete: 'Apagar',
    pin: 'Fixar',
    unpin: 'Desafixar',
    saveChanges: 'Guardar alterações',
    postedBy: 'Publicado por',
    toastPosted: 'Discussão publicada!',
    toastReplied: 'Resposta adicionada!',
    toastUpvoted: 'Voto registado!',
    toastThreadUpdated: 'Publicação atualizada!',
    toastThreadDeleted: 'Publicação apagada!',
    toastReplyUpdated: 'Resposta atualizada!',
    toastReplyDeleted: 'Resposta apagada!',
    toastPinned: 'Publicação fixada!',
    toastUnpinned: 'Publicação desafixada!',
    confirmDeleteThread: 'Tem a certeza que pretende apagar esta publicação? Esta ação não pode ser anulada.',
    confirmDeleteReply: 'Tem a certeza que pretende apagar esta resposta?',
    toastSignInRequired: 'Por favor, inicia sessão com Google primeiro.',
    toastPreviewAuth: 'Modo offline: o que escreveres fica apenas neste dispositivo.',
    toastError: 'Ocorreu um erro. Por favor, tenta novamente.',
    footerCopy: '© 2026 MIA FUTURE · miafuture.com · Clareza no dia a dia e segurança digital.',
    footerPrivacy: 'Política de Privacidade',
    footerTerms: 'Termos de Utilização',
    footerAbout: 'Sobre',
    footerContact: 'Contacto'
  }
};

const CATEGORY_META = {
  'scam-alerts': { emoji: '🛡️', color: '#f87171', bg: 'rgba(248, 113, 113, 0.14)', border: 'rgba(248, 113, 113, 0.35)', i18nKey: 'catScam' },
  'ai-prompts': { emoji: '🤖', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)', i18nKey: 'catPrompts' },
  'tech-help': { emoji: '💻', color: '#34d399', bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.35)', i18nKey: 'catTech' },
  'free-tools': { emoji: '🛠️', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.14)', border: 'rgba(251, 191, 36, 0.35)', i18nKey: 'catTools' },
  'angel-devil': { emoji: '😈', color: '#f472b6', bg: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.35)', i18nKey: 'catAngelDevil' }
};

// ----------------------------------------------------------------------------
// 8 RICH STARTER THREADS (SHOWCASE & LOCAL INTERACTIVE MODE)
// ----------------------------------------------------------------------------
// No example posts: the list only ever shows what real visitors write.
const STARTER_THREADS = [];

// ----------------------------------------------------------------------------
// APPLICATION STATE
// ----------------------------------------------------------------------------
const state = {
  isLive: false,
  supabase: null,
  user: null,
  profile: null,
  lang: localStorage.getItem(STORAGE_KEYS.lang) || 'en',
  category: 'all',
  sort: 'hot',
  langFilter: 'all',
  search: '',
  threads: [],
  upvotedIds: new Set(),
  activeThreadId: null,
  editingThread: false,
  editingReplyId: null,
  loading: false
};

// ----------------------------------------------------------------------------
// UTILITIES
// ----------------------------------------------------------------------------
function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBodyHtml(text) {
  const safe = escapeHtml(text);
  // Minimal safe markdown-like formatting: **bold**, `code`, line breaks
  return safe
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

function formatRelativeTime(iso) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  const pt = state.lang === 'pt';
  if (diffSec < 60) return pt ? 'agora mesmo' : 'just now';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return pt ? `há ${min} min` : `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return pt ? `há ${hrs} h` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return pt ? `há ${days} d` : `${days}d ago`;
  const months = Math.floor(days / 30);
  return pt ? `há ${months} meses` : `${months}mo ago`;
}

function getInitials(name) {
  const parts = String(name || 'M').trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'M';
}

function renderAvatar(name, avatarUrl, size = 28) {
  if (avatarUrl) {
    return `<img class="cm-avatar" src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(name)}" style="width:${size}px;height:${size}px;" />`;
  }
  return `<span class="cm-avatar cm-avatar-fallback" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;">${escapeHtml(getInitials(name))}</span>`;
}

function showToast(message, isError = false) {
  const container = document.getElementById('cm-toast');
  if (!container) return;
  container.textContent = message;
  container.className = 'cm-toast show' + (isError ? ' error' : '');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    container.classList.remove('show');
  }, 3600);
}

// ----------------------------------------------------------------------------
// SUPABASE DETECTION & AUTH
// ----------------------------------------------------------------------------
function isSupabaseConfigured() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.supabase && typeof window.supabase.createClient === 'function') &&
    Boolean(SUPABASE_URL && !SUPABASE_URL.includes('YOUR_') && SUPABASE_URL.startsWith('https://')) &&
    Boolean(SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes('YOUR_') && SUPABASE_ANON_KEY.length > 20)
  );
}

async function initBackend() {
  if (isSupabaseConfigured()) {
    state.isLive = true;
    state.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    // Listen to auth changes WITHOUT deadlocking Supabase v2 internal auth lock
    state.supabase.auth.onAuthStateChange((event, session) => {
      state.user = session?.user || null;
      if (!state.user) {
        state.profile = null;
      }
      renderModeAndAuth();
      if (state.activeThreadId) {
        const active = state.threads.find((th) => th.id === state.activeThreadId);
        if (active) renderThreadModal(active);
      }
      // Clean OAuth hash/query tokens from URL after sign-in
      if (event === 'SIGNED_IN' && (window.location.hash.includes('access_token') || window.location.search.includes('code='))) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      // Defer DB queries outside onAuthStateChange callback (Supabase v2 best practice)
      setTimeout(async () => {
        if (state.user) {
          await loadUserProfile();
        }
        await loadLiveData();
        renderAll();
        if (state.activeThreadId) {
          const active = state.threads.find((th) => th.id === state.activeThreadId);
          if (active) renderThreadModal(active);
        }
      }, 0);
    });

    const { data: sessionData } = await state.supabase.auth.getSession();
    state.user = sessionData?.session?.user || null;
    if (state.user) {
      await loadUserProfile();
    }

    await loadLiveData();
  } else {
    state.isLive = false;
    loadLocalData();
  }
}

async function loadUserProfile() {
  if (!state.supabase || !state.user) return;
  const { data } = await state.supabase
    .from('profiles')
    .select('id, display_name, avatar_url, role')
    .eq('id', state.user.id)
    .maybeSingle();

  state.profile = data || {
    id: state.user.id,
    display_name: state.user.user_metadata?.full_name || state.user.user_metadata?.name || state.user.email?.split('@')[0] || 'Member',
    avatar_url: state.user.user_metadata?.avatar_url || state.user.user_metadata?.picture || null,
    role: 'member'
  };
}

async function signInWithGoogle() {
  if (!state.isLive || !state.supabase) {
    showToast(t('toastPreviewAuth'));
    return;
  }
  const cleanRedirect = `${window.location.origin}/community.html`;
  const { error } = await state.supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: cleanRedirect }
  });
  if (error) {
    console.error('Google Sign-In error:', error);
    showToast(t('toastError'), true);
  }
}

async function signOut() {
  if (!state.isLive || !state.supabase) return;
  await state.supabase.auth.signOut();
  state.user = null;
  state.profile = null;
  state.upvotedIds = new Set();
  renderAll();
}

// ----------------------------------------------------------------------------
// DATA LOADING (LIVE SUPABASE vs LOCAL INTERACTIVE MODE)
// ----------------------------------------------------------------------------
function loadLocalData() {
  try {
    const savedThreads = localStorage.getItem(STORAGE_KEYS.threads);
    state.threads = savedThreads ? JSON.parse(savedThreads).filter((th) => !String(th.id).startsWith('starter-')) : [];
  } catch {
    state.threads = structuredClone(STARTER_THREADS);
  }

  try {
    const savedVotes = localStorage.getItem(STORAGE_KEYS.upvotes);
    state.upvotedIds = new Set(savedVotes ? JSON.parse(savedVotes) : []);
  } catch {
    state.upvotedIds = new Set();
  }
}

function saveLocalData() {
  try {
    localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(state.threads));
    localStorage.setItem(STORAGE_KEYS.upvotes, JSON.stringify([...state.upvotedIds]));
  } catch (err) {
    console.warn('Could not persist local community data:', err);
  }
}

async function loadLiveData() {
  if (!state.supabase) return;
  state.loading = true;

  const { data: threads, error } = await state.supabase
    .from('threads')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Error loading threads:', error);
    showToast(t('toastError'), true);
    state.loading = false;
    return;
  }

  state.threads = (threads || []).map((th) => ({ ...th, replies: th.replies || [] }));

  if (state.user) {
    const { data: votes } = await state.supabase
      .from('thread_upvotes')
      .select('thread_id')
      .eq('user_id', state.user.id);
    state.upvotedIds = new Set((votes || []).map((v) => v.thread_id));
  } else {
    state.upvotedIds = new Set();
  }

  state.loading = false;
}

async function fetchLiveReplies(threadId) {
  if (!state.supabase) return [];
  const { data, error } = await state.supabase
    .from('replies')
    .select('*')
    .eq('thread_id', threadId)
    .order('is_solution', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching replies:', error);
    return [];
  }
  return data || [];
}

// ----------------------------------------------------------------------------
// INTERACTIONS: UPVOTE, CREATE THREAD, ADD REPLY, MARK SOLUTION
// ----------------------------------------------------------------------------
async function toggleUpvote(threadId) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread) return;

  const alreadyUpvoted = state.upvotedIds.has(threadId);

  if (state.isLive && state.supabase) {
    if (!state.user) {
      showToast(t('toastSignInRequired'), true);
      return;
    }
    if (alreadyUpvoted) {
      const { error } = await state.supabase
        .from('thread_upvotes')
        .delete()
        .eq('thread_id', threadId)
        .eq('user_id', state.user.id);
      if (error) {
        showToast(t('toastError'), true);
        return;
      }
      state.upvotedIds.delete(threadId);
      thread.upvotes_count = Math.max(0, (thread.upvotes_count || 0) - 1);
    } else {
      const { error } = await state.supabase
        .from('thread_upvotes')
        .insert({ thread_id: threadId, user_id: state.user.id });
      if (error) {
        showToast(t('toastError'), true);
        return;
      }
      state.upvotedIds.add(threadId);
      thread.upvotes_count = (thread.upvotes_count || 0) + 1;
      showToast(t('toastUpvoted'));
    }
  } else {
    if (alreadyUpvoted) {
      state.upvotedIds.delete(threadId);
      thread.upvotes_count = Math.max(0, (thread.upvotes_count || 0) - 1);
    } else {
      state.upvotedIds.add(threadId);
      thread.upvotes_count = (thread.upvotes_count || 0) + 1;
      showToast(t('toastUpvoted'));
    }
    saveLocalData();
  }

  renderFeed();
  if (state.activeThreadId === threadId) {
    renderThreadModal(thread);
  }
}

async function createThread({ category, lang, title, body, guestName }) {
  if (state.isLive && state.supabase) {
    if (!state.user) {
      showToast(t('toastSignInRequired'), true);
      return false;
    }
    const authorName = state.profile?.display_name || state.user.user_metadata?.full_name || 'Member';
    const authorAvatar = state.profile?.avatar_url || state.user.user_metadata?.avatar_url || null;

    const { data, error } = await state.supabase
      .from('threads')
      .insert({
        author_id: state.user.id,
        author_name: authorName,
        author_avatar: authorAvatar,
        category,
        title,
        body,
        lang
      })
      .select()
      .single();

    if (error) {
      console.error('Create thread error:', error);
      showToast(t('toastError'), true);
      return false;
    }

    state.threads.unshift({ ...data, replies: [] });
  } else {
    const cleanName = (guestName || '').trim() || (state.lang === 'pt' ? 'Visitante da Comunidade' : 'Community Guest');
    localStorage.setItem(STORAGE_KEYS.guestName, cleanName);

    const newThread = {
      id: 'local-' + Date.now(),
      author_id: 'local-guest',
      author_name: cleanName,
      author_avatar: null,
      category,
      title,
      body,
      lang,
      upvotes_count: 1,
      replies_count: 0,
      is_pinned: false,
      is_solved: false,
      created_at: new Date().toISOString(),
      replies: []
    };
    state.threads.unshift(newThread);
    state.upvotedIds.add(newThread.id);
    saveLocalData();
  }

  showToast(t('toastPosted'));
  renderAll();
  return true;
}

async function addReply(threadId, body, guestName) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread) return false;

  if (state.isLive && state.supabase) {
    if (!state.user) {
      showToast(t('toastSignInRequired'), true);
      return false;
    }
    const authorName = state.profile?.display_name || state.user.user_metadata?.full_name || 'Member';
    const authorAvatar = state.profile?.avatar_url || state.user.user_metadata?.avatar_url || null;

    const { data, error } = await state.supabase
      .from('replies')
      .insert({
        thread_id: threadId,
        author_id: state.user.id,
        author_name: authorName,
        author_avatar: authorAvatar,
        body
      })
      .select()
      .single();

    if (error) {
      console.error('Add reply error:', error);
      showToast(t('toastError'), true);
      return false;
    }

    thread.replies = thread.replies || [];
    thread.replies.push(data);
    thread.replies_count = (thread.replies_count || 0) + 1;
  } else {
    const cleanName = (guestName || '').trim() || localStorage.getItem(STORAGE_KEYS.guestName) || (state.lang === 'pt' ? 'Visitante da Comunidade' : 'Community Guest');
    localStorage.setItem(STORAGE_KEYS.guestName, cleanName);

    const reply = {
      id: 'rep-local-' + Date.now(),
      thread_id: threadId,
      author_id: 'local-guest',
      author_name: cleanName,
      author_avatar: null,
      body,
      is_solution: false,
      created_at: new Date().toISOString()
    };
    thread.replies = thread.replies || [];
    thread.replies.push(reply);
    thread.replies_count = thread.replies.length;
    saveLocalData();
  }

  showToast(t('toastReplied'));
  renderStats();
  renderFeed();
  renderThreadModal(thread);
  return true;
}

async function toggleReplySolution(threadId, replyId) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread || !thread.replies) return;
  const reply = thread.replies.find((r) => r.id === replyId);
  if (!reply) return;

  const nextVal = !reply.is_solution;

  if (state.isLive && state.supabase) {
    const { error } = await state.supabase
      .from('replies')
      .update({ is_solution: nextVal })
      .eq('id', replyId);
    if (error) {
      showToast(t('toastError'), true);
      return;
    }
  }

  reply.is_solution = nextVal;
  thread.is_solved = thread.replies.some((r) => r.is_solution);
  if (!state.isLive) saveLocalData();

  renderStats();
  renderFeed();
  renderThreadModal(thread);
}

async function togglePinThread(threadId) {
  if (!canPinThread()) return;
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread) return;

  const nextVal = !thread.is_pinned;

  if (state.isLive && state.supabase) {
    const { data, error } = await state.supabase
      .from('threads')
      .update({ is_pinned: nextVal })
      .eq('id', threadId)
      .select()
      .single();
    if (error) {
      console.error('Toggle pin error:', error);
      showToast(t('toastError'), true);
      return;
    }
    thread.is_pinned = data?.is_pinned ?? nextVal;
  } else {
    thread.is_pinned = nextVal;
    saveLocalData();
  }

  showToast(nextVal ? t('toastPinned') : t('toastUnpinned'));
  renderFeed();
  if (state.activeThreadId === threadId) {
    renderThreadModal(thread);
  }
}

async function updateThread(threadId, { category, title, body }) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread || !canEditOrDeleteThread(thread)) return false;

  if (state.isLive && state.supabase) {
    const { data, error } = await state.supabase
      .from('threads')
      .update({ category, title, body })
      .eq('id', threadId)
      .select()
      .single();
    if (error) {
      console.error('Update thread error:', error);
      showToast(t('toastError'), true);
      return false;
    }
    Object.assign(thread, data, { replies: thread.replies || [] });
  } else {
    thread.category = category;
    thread.title = title;
    thread.body = body;
    saveLocalData();
  }

  state.editingThread = false;
  showToast(t('toastThreadUpdated'));
  renderCategories();
  renderFeed();
  renderThreadModal(thread);
  return true;
}

async function deleteThread(threadId) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread || !canEditOrDeleteThread(thread)) return;
  if (!window.confirm(t('confirmDeleteThread'))) return;

  if (state.isLive && state.supabase) {
    const { error } = await state.supabase
      .from('threads')
      .delete()
      .eq('id', threadId);
    if (error) {
      console.error('Delete thread error:', error);
      showToast(t('toastError'), true);
      return;
    }
  }

  state.threads = state.threads.filter((th) => th.id !== threadId);
  state.upvotedIds.delete(threadId);
  if (!state.isLive) saveLocalData();

  closeThreadModal();
  showToast(t('toastThreadDeleted'));
  renderStats();
  renderCategories();
  renderFeed();
}

async function updateReply(threadId, replyId, body) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread || !thread.replies) return false;
  const reply = thread.replies.find((r) => r.id === replyId);
  if (!reply || !canEditOrDeleteReply(reply)) return false;

  if (state.isLive && state.supabase) {
    const { data, error } = await state.supabase
      .from('replies')
      .update({ body })
      .eq('id', replyId)
      .select()
      .single();
    if (error) {
      console.error('Update reply error:', error);
      showToast(t('toastError'), true);
      return false;
    }
    Object.assign(reply, data);
  } else {
    reply.body = body;
    saveLocalData();
  }

  state.editingReplyId = null;
  showToast(t('toastReplyUpdated'));
  renderThreadModal(thread);
  return true;
}

async function deleteReply(threadId, replyId) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread || !thread.replies) return;
  const reply = thread.replies.find((r) => r.id === replyId);
  if (!reply || !canEditOrDeleteReply(reply)) return;
  if (!window.confirm(t('confirmDeleteReply'))) return;

  if (state.isLive && state.supabase) {
    const { error } = await state.supabase
      .from('replies')
      .delete()
      .eq('id', replyId);
    if (error) {
      console.error('Delete reply error:', error);
      showToast(t('toastError'), true);
      return;
    }
  }

  thread.replies = thread.replies.filter((r) => r.id !== replyId);
  thread.replies_count = Math.max(0, (thread.replies_count || 1) - 1);
  thread.is_solved = thread.replies.some((r) => r.is_solution);
  if (state.editingReplyId === replyId) state.editingReplyId = null;
  if (!state.isLive) saveLocalData();

  showToast(t('toastReplyDeleted'));
  renderStats();
  renderFeed();
  renderThreadModal(thread);
}

// ----------------------------------------------------------------------------
// FILTERING & SORTING
// ----------------------------------------------------------------------------
function getFilteredThreads() {
  const q = state.search.trim().toLowerCase();

  let list = state.threads.filter((th) => {
    if (state.category !== 'all' && th.category !== state.category) return false;
    if (state.langFilter !== 'all' && th.lang !== state.langFilter) return false;
    if (state.sort === 'solved' && !th.is_solved) return false;
    if (q) {
      const hay = `${th.title} ${th.body} ${th.author_name} ${th.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hotScore = (th) => {
    const ageHours = Math.max(1, (Date.now() - new Date(th.created_at).getTime()) / 3600000);
    return ((th.upvotes_count || 0) + (th.replies_count || 0) * 2 + 1) / Math.pow(ageHours + 2, 1.15);
  };

  list = [...list].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    if (state.sort === 'new') return new Date(b.created_at) - new Date(a.created_at);
    if (state.sort === 'top') return (b.upvotes_count || 0) - (a.upvotes_count || 0);
    if (state.sort === 'solved') return new Date(b.created_at) - new Date(a.created_at);
    return hotScore(b) - hotScore(a);
  });

  return list;
}

// ----------------------------------------------------------------------------
// RENDERING
// ----------------------------------------------------------------------------
function applyStaticTranslations() {
  document.documentElement.lang = state.lang === 'pt' ? 'pt-PT' : 'en';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });

  const enBtn = document.getElementById('lang-btn-en');
  const ptBtn = document.getElementById('lang-btn-pt');
  if (enBtn && ptBtn) {
    enBtn.classList.toggle('active', state.lang === 'en');
    ptBtn.classList.toggle('active', state.lang === 'pt');
  }
}

function renderModeAndAuth() {
  const modeBadge = document.getElementById('cm-mode-badge');
  if (modeBadge) {
    modeBadge.className = 'cm-mode-badge ' + (state.isLive ? 'live' : 'preview');
    modeBadge.title = state.isLive ? t('modeLiveTip') : t('modePreviewTip');
    const signedLabel = state.user
      ? `${state.lang === 'pt' ? 'Sessão ativa' : 'Signed in'}: ${state.profile?.display_name || state.user.user_metadata?.full_name || 'Member'}`
      : (state.isLive ? t('modeLive') : t('modePreview'));
    modeBadge.innerHTML = `<span class="cm-mode-dot"></span><span>${escapeHtml(signedLabel)}</span>`;
  }

  const authSlot = document.getElementById('cm-auth-slot');
  if (!authSlot) return;

  if (state.isLive && state.user) {
    const name = state.profile?.display_name || state.user.user_metadata?.full_name || 'Member';
    const avatar = state.profile?.avatar_url || state.user.user_metadata?.avatar_url || null;
    const isAdmin = state.profile?.role === 'admin';
    authSlot.innerHTML = `
      <div class="cm-user-pill">
        ${renderAvatar(name, avatar, 26)}
        <span class="cm-user-name">${escapeHtml(name)}</span>
        ${isAdmin ? '<span class="cm-admin-badge">👑 Admin</span>' : ''}
        <button type="button" class="cm-signout-btn" id="cm-signout-btn">${escapeHtml(t('signOut'))}</button>
      </div>
    `;
    document.getElementById('cm-signout-btn')?.addEventListener('click', signOut);
  } else {
    authSlot.innerHTML = `
      <button type="button" class="v3-btn v3-btn-ghost cm-google-btn" id="cm-google-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.92c2.2-2.03 3.66-5.02 3.66-8.74z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.76-2.92c-1.08.72-2.45 1.16-4.17 1.16-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        </svg>
        <span>${escapeHtml(t('signInGoogle'))}</span>
      </button>
    `;
    document.getElementById('cm-google-btn')?.addEventListener('click', signInWithGoogle);
  }
}

function renderStats() {
  const totalThreads = state.threads.length;
  const totalSolved = state.threads.filter((th) => th.is_solved).length;
  const totalReplies = state.threads.reduce((acc, th) => acc + (th.replies_count || 0), 0);

  const elT = document.getElementById('stat-threads');
  const elS = document.getElementById('stat-solved');
  const elR = document.getElementById('stat-replies');
  if (elT) elT.textContent = String(totalThreads);
  if (elS) elS.textContent = String(totalSolved);
  if (elR) elR.textContent = String(totalReplies);
}

function renderCategories() {
  const container = document.getElementById('cm-category-list');
  if (!container) return;

  const counts = { all: state.threads.length };
  for (const key of Object.keys(CATEGORY_META)) {
    counts[key] = state.threads.filter((th) => th.category === key).length;
  }

  const items = [
    { key: 'all', emoji: '🌐', label: t('catAll'), count: counts.all },
    ...Object.entries(CATEGORY_META).map(([key, meta]) => ({
      key,
      emoji: meta.emoji,
      label: t(meta.i18nKey),
      count: counts[key] || 0
    }))
  ];

  container.innerHTML = items.map((item) => `
    <button type="button" class="cm-cat-item ${state.category === item.key ? 'active' : ''}" data-cat="${item.key}">
      <span class="cm-cat-left"><span>${item.emoji}</span><span>${escapeHtml(item.label)}</span></span>
      <span class="cm-cat-count">${item.count}</span>
    </button>
  `).join('');

  container.querySelectorAll('.cm-cat-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.getAttribute('data-cat') || 'all';
      renderCategories();
      renderFeed();
    });
  });
}

function renderCategoryPill(category) {
  const meta = CATEGORY_META[category] || CATEGORY_META['ai-prompts'];
  return `<span class="cm-pill" style="color:${meta.color};background:${meta.bg};border-color:${meta.border};">${meta.emoji} ${escapeHtml(t(meta.i18nKey))}</span>`;
}

function renderFeed() {
  const listEl = document.getElementById('cm-thread-list');
  if (!listEl) return;

  const threads = getFilteredThreads();

  if (!threads.length) {
    listEl.innerHTML = `
      <div class="cm-empty">
        <div class="cm-empty-icon">💬</div>
        <h3>${escapeHtml(t('noThreadsTitle'))}</h3>
        <p>${escapeHtml(t('noThreadsSub'))}</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = threads.map((th) => {
    const upvoted = state.upvotedIds.has(th.id);
    const snippet = th.body.replace(/\*\*/g, '').replace(/\n+/g, ' ').slice(0, 175) + (th.body.length > 175 ? '…' : '');
    const replyWord = (th.replies_count || 0) === 1 ? t('replySingular') : t('repliesLabel');

    return `
      <article class="cm-thread-card ${th.is_pinned ? 'pinned' : ''}" data-thread-id="${escapeHtml(th.id)}">
        <button type="button" class="cm-upvote-pillar ${upvoted ? 'upvoted' : ''}" data-upvote-id="${escapeHtml(th.id)}" aria-label="Upvote">
          <span class="cm-upvote-arrow">▲</span>
          <span class="cm-upvote-num">${th.upvotes_count || 0}</span>
        </button>

        <div class="cm-thread-main" data-open-id="${escapeHtml(th.id)}">
          <div class="cm-thread-badges">
            ${th.is_pinned ? `<span class="cm-badge-pinned">📌 ${escapeHtml(t('pinned'))}</span>` : ''}
            ${renderCategoryPill(th.category)}
            ${th.is_solved ? `<span class="cm-badge-solved">✅ ${escapeHtml(t('solved'))}</span>` : ''}
            <span class="cm-badge-lang">${th.lang === 'pt' ? '🇵🇹 PT' : '🇬🇧 EN'}</span>
          </div>

          <h3 class="cm-thread-title">${escapeHtml(th.title)}</h3>
          <p class="cm-thread-excerpt">${escapeHtml(snippet)}</p>

          <div class="cm-thread-meta">
            <div class="cm-author-row">
              ${renderAvatar(th.author_name, th.author_avatar, 22)}
              <span class="cm-author-name">${escapeHtml(th.author_name)}</span>
              ${th.author_badge === 'Official' ? '<span class="cm-official-tag">MIA FUTURE</span>' : ''}
              <span class="cm-dot">·</span>
              <span>${escapeHtml(formatRelativeTime(th.created_at))}</span>
            </div>
            <div class="cm-reply-stat">
              💬 <strong>${th.replies_count || 0}</strong> ${escapeHtml(replyWord)}
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  listEl.querySelectorAll('[data-upvote-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleUpvote(btn.getAttribute('data-upvote-id'));
    });
  });

  listEl.querySelectorAll('[data-open-id]').forEach((el) => {
    el.addEventListener('click', () => {
      openThreadModal(el.getAttribute('data-open-id'));
    });
  });
}

// ----------------------------------------------------------------------------
// THREAD DETAIL MODAL
// ----------------------------------------------------------------------------
async function openThreadModal(threadId) {
  const thread = state.threads.find((th) => th.id === threadId);
  if (!thread) return;

  state.activeThreadId = threadId;
  state.editingThread = false;
  state.editingReplyId = null;
  const modal = document.getElementById('cm-thread-modal');
  if (!modal) return;

  if (state.isLive && state.supabase) {
    thread.replies = await fetchLiveReplies(threadId);
    thread.replies_count = thread.replies.length;
  }

  renderThreadModal(thread);
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeThreadModal() {
  const modal = document.getElementById('cm-thread-modal');
  if (modal) modal.classList.remove('open');
  state.activeThreadId = null;
  state.editingThread = false;
  state.editingReplyId = null;
  document.body.style.overflow = '';
}

function canMarkSolution(thread) {
  if (!state.isLive) return true;
  if (!state.user) return false;
  return state.user.id === thread.author_id || ['admin', 'mod'].includes(state.profile?.role);
}

function canEditOrDeleteThread(thread) {
  if (!state.isLive) return true;
  return Boolean(state.user && (state.user.id === thread.author_id || ['admin', 'mod'].includes(state.profile?.role)));
}

function canEditOrDeleteReply(reply) {
  if (!state.isLive) return true;
  return Boolean(state.user && (state.user.id === reply.author_id || ['admin', 'mod'].includes(state.profile?.role)));
}

function canPinThread() {
  if (!state.isLive) return true;
  return Boolean(state.user && ['admin', 'mod'].includes(state.profile?.role));
}

function isCurrentUserAdmin(authorId) {
  return Boolean(state.isLive && state.user && state.profile?.role === 'admin' && authorId === state.user.id);
}

function renderThreadModal(thread) {
  const bodyEl = document.getElementById('cm-thread-modal-body');
  if (!bodyEl) return;

  const upvoted = state.upvotedIds.has(thread.id);
  const replies = thread.replies || [];
  const allowSolution = canMarkSolution(thread);
  const allowThreadEdit = canEditOrDeleteThread(thread);
  const allowPin = canPinThread();
  const savedGuest = localStorage.getItem(STORAGE_KEYS.guestName) || '';

  const categoryOptionsHtml = Object.entries(CATEGORY_META)
    .map(([key, meta]) => `<option value="${key}" ${thread.category === key ? 'selected' : ''}>${meta.emoji} ${escapeHtml(t(meta.i18nKey))}</option>`)
    .join('');

  bodyEl.innerHTML = `
    <div class="cm-detail-head">
      <div class="cm-thread-badges">
        ${thread.is_pinned ? `<span class="cm-badge-pinned">📌 ${escapeHtml(t('pinned'))}</span>` : ''}
        ${renderCategoryPill(thread.category)}
        ${thread.is_solved ? `<span class="cm-badge-solved">✅ ${escapeHtml(t('solved'))}</span>` : ''}
        <span class="cm-badge-lang">${thread.lang === 'pt' ? '🇵🇹 PT' : '🇬🇧 EN'}</span>
      </div>
      <h2 class="cm-detail-title">${escapeHtml(thread.title)}</h2>
      <div class="cm-detail-meta">
        <div class="cm-author-row">
          ${renderAvatar(thread.author_name, thread.author_avatar, 28)}
          <span>${escapeHtml(t('postedBy'))} <strong>${escapeHtml(thread.author_name)}</strong></span>
          ${thread.author_badge === 'Official' ? '<span class="cm-official-tag">MIA FUTURE</span>' : ''}
          ${isCurrentUserAdmin(thread.author_id) && thread.author_badge !== 'Official' ? '<span class="cm-admin-badge">👑 Admin</span>' : ''}
          <span class="cm-dot">·</span>
          <span>${escapeHtml(formatRelativeTime(thread.created_at))}</span>
        </div>
        <div class="cm-detail-actions">
          ${allowPin ? `<button type="button" class="cm-action-btn ${thread.is_pinned ? 'active' : ''}" id="cm-modal-pin">📌 ${escapeHtml(thread.is_pinned ? t('unpin') : t('pin'))}</button>` : ''}
          ${allowThreadEdit ? `<button type="button" class="cm-action-btn ${state.editingThread ? 'active' : ''}" id="cm-modal-edit">✏️ ${escapeHtml(t('edit'))}</button>` : ''}
          ${allowThreadEdit ? `<button type="button" class="cm-action-btn danger" id="cm-modal-delete">🗑️ ${escapeHtml(t('delete'))}</button>` : ''}
          <button type="button" class="cm-upvote-inline ${upvoted ? 'upvoted' : ''}" id="cm-modal-upvote">
            ▲ <span>${thread.upvotes_count || 0}</span>
          </button>
        </div>
      </div>
    </div>

    ${state.editingThread && allowThreadEdit ? `
      <form class="cm-inline-edit-form" id="cm-edit-thread-form">
        <div class="cm-field">
          <label for="cm-edit-thread-category">${escapeHtml(t('fieldCategory'))}</label>
          <select id="cm-edit-thread-category" class="cm-select">${categoryOptionsHtml}</select>
        </div>
        <div class="cm-field">
          <label for="cm-edit-thread-title">${escapeHtml(t('fieldTitle'))}</label>
          <input type="text" id="cm-edit-thread-title" class="cm-input" required minlength="4" maxlength="180" value="${escapeHtml(thread.title)}" />
        </div>
        <div class="cm-field">
          <label for="cm-edit-thread-body">${escapeHtml(t('fieldBody'))}</label>
          <textarea id="cm-edit-thread-body" class="cm-textarea" rows="5" required minlength="10" maxlength="8000">${escapeHtml(thread.body)}</textarea>
        </div>
        <div class="cm-form-actions">
          <button type="button" class="v3-btn v3-btn-ghost" id="cm-edit-thread-cancel">${escapeHtml(t('cancel'))}</button>
          <button type="submit" class="v3-btn v3-btn-primary">${escapeHtml(t('saveChanges'))}</button>
        </div>
      </form>
    ` : `
      <div class="cm-detail-body">${formatBodyHtml(thread.body)}</div>
    `}

    <div class="cm-replies-section">
      <h4 class="cm-replies-heading">💬 ${replies.length} ${escapeHtml(replies.length === 1 ? t('replySingular') : t('repliesLabel'))}</h4>
      <div class="cm-replies-list">
        ${replies.length ? replies.map((rep) => {
          const allowReplyEdit = canEditOrDeleteReply(rep);
          const isEditingThisReply = state.editingReplyId === rep.id && allowReplyEdit;
          return `
          <div class="cm-reply-card ${rep.is_solution ? 'solution' : ''}">
            <div class="cm-reply-head">
              <div class="cm-author-row">
                ${renderAvatar(rep.author_name, rep.author_avatar, 24)}
                <strong>${escapeHtml(rep.author_name)}</strong>
                ${rep.author_badge === 'Official' ? '<span class="cm-official-tag">MIA FUTURE</span>' : ''}
                ${isCurrentUserAdmin(rep.author_id) && rep.author_badge !== 'Official' ? '<span class="cm-admin-badge">👑 Admin</span>' : ''}
                <span class="cm-dot">·</span>
                <span>${escapeHtml(formatRelativeTime(rep.created_at))}</span>
              </div>
              <div class="cm-reply-actions">
                ${rep.is_solution ? `<span class="cm-badge-solved">✅ ${escapeHtml(t('solution'))}</span>` : ''}
                ${allowSolution ? `<button type="button" class="cm-solution-btn" data-solution-id="${escapeHtml(rep.id)}">${escapeHtml(rep.is_solution ? t('unmarkSolution') : t('markSolution'))}</button>` : ''}
                ${allowReplyEdit ? `<button type="button" class="cm-action-btn ${isEditingThisReply ? 'active' : ''}" data-edit-reply-id="${escapeHtml(rep.id)}">✏️ ${escapeHtml(t('edit'))}</button>` : ''}
                ${allowReplyEdit ? `<button type="button" class="cm-action-btn danger" data-delete-reply-id="${escapeHtml(rep.id)}">🗑️ ${escapeHtml(t('delete'))}</button>` : ''}
              </div>
            </div>
            ${isEditingThisReply ? `
              <form class="cm-inline-edit-form" data-reply-edit-form="${escapeHtml(rep.id)}">
                <textarea class="cm-textarea cm-edit-reply-text" rows="3" required minlength="2" maxlength="5000">${escapeHtml(rep.body)}</textarea>
                <div class="cm-form-actions">
                  <button type="button" class="v3-btn v3-btn-ghost" data-cancel-reply-edit>${escapeHtml(t('cancel'))}</button>
                  <button type="submit" class="v3-btn v3-btn-primary">${escapeHtml(t('saveChanges'))}</button>
                </div>
              </form>
            ` : `
              <div class="cm-reply-body">${formatBodyHtml(rep.body)}</div>
            `}
          </div>
        `;
        }).join('') : `<p class="cm-no-replies">${state.lang === 'pt' ? 'Ainda sem respostas. Sê o primeiro a ajudar!' : 'No replies yet. Be the first to chime in!'}</p>`}
      </div>

      ${state.isLive && !state.user ? `
        <div class="cm-reply-auth-gate">
          <button type="button" class="v3-btn v3-btn-primary" id="cm-reply-google-btn">${escapeHtml(t('signInToReply'))}</button>
        </div>
      ` : `
        <form class="cm-reply-form" id="cm-reply-form">
          ${!state.isLive ? `
            <input type="text" id="cm-reply-guest" class="cm-input" value="${escapeHtml(savedGuest)}" placeholder="${escapeHtml(t('fieldAuthorPlaceholder'))}" maxlength="48" />
          ` : ''}
          <textarea id="cm-reply-text" class="cm-textarea" rows="3" required minlength="2" maxlength="5000" placeholder="${escapeHtml(t('replyPlaceholder'))}"></textarea>
          <div class="cm-form-actions">
            <button type="submit" class="v3-btn v3-btn-primary">${escapeHtml(t('postReply'))}</button>
          </div>
        </form>
      `}
    </div>
  `;

  document.getElementById('cm-modal-upvote')?.addEventListener('click', () => toggleUpvote(thread.id));
  document.getElementById('cm-modal-pin')?.addEventListener('click', () => togglePinThread(thread.id));
  document.getElementById('cm-modal-edit')?.addEventListener('click', () => {
    state.editingThread = !state.editingThread;
    renderThreadModal(thread);
  });
  document.getElementById('cm-modal-delete')?.addEventListener('click', () => deleteThread(thread.id));
  document.getElementById('cm-reply-google-btn')?.addEventListener('click', signInWithGoogle);

  document.getElementById('cm-edit-thread-cancel')?.addEventListener('click', () => {
    state.editingThread = false;
    renderThreadModal(thread);
  });

  document.getElementById('cm-edit-thread-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const category = document.getElementById('cm-edit-thread-category')?.value || thread.category;
    const title = (document.getElementById('cm-edit-thread-title')?.value || '').trim();
    const body = (document.getElementById('cm-edit-thread-body')?.value || '').trim();
    if (title.length < 4 || body.length < 10) return;
    await updateThread(thread.id, { category, title, body });
  });

  bodyEl.querySelectorAll('[data-solution-id]').forEach((btn) => {
    btn.addEventListener('click', () => toggleReplySolution(thread.id, btn.getAttribute('data-solution-id')));
  });

  bodyEl.querySelectorAll('[data-edit-reply-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const replyId = btn.getAttribute('data-edit-reply-id');
      state.editingReplyId = state.editingReplyId === replyId ? null : replyId;
      renderThreadModal(thread);
    });
  });

  bodyEl.querySelectorAll('[data-delete-reply-id]').forEach((btn) => {
    btn.addEventListener('click', () => deleteReply(thread.id, btn.getAttribute('data-delete-reply-id')));
  });

  bodyEl.querySelectorAll('[data-cancel-reply-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.editingReplyId = null;
      renderThreadModal(thread);
    });
  });

  bodyEl.querySelectorAll('[data-reply-edit-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const replyId = form.getAttribute('data-reply-edit-form');
      const text = (form.querySelector('.cm-edit-reply-text')?.value || '').trim();
      if (text.length < 2) return;
      await updateReply(thread.id, replyId, text);
    });
  });

  document.getElementById('cm-reply-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const textarea = document.getElementById('cm-reply-text');
    const guestInput = document.getElementById('cm-reply-guest');
    const text = (textarea?.value || '').trim();
    if (text.length < 2) return;
    await addReply(thread.id, text, guestInput?.value || '');
  });
}

// ----------------------------------------------------------------------------
// NEW THREAD MODAL
// ----------------------------------------------------------------------------
function openNewPostModal() {
  if (state.isLive && !state.user) {
    showToast(t('toastSignInRequired'), true);
    return;
  }
  const modal = document.getElementById('cm-new-modal');
  if (!modal) return;

  const guestWrap = document.getElementById('cm-guest-name-wrap');
  const guestInput = document.getElementById('cm-new-guest');
  if (guestWrap) guestWrap.style.display = state.isLive ? 'none' : 'block';
  if (guestInput && !guestInput.value) {
    guestInput.value = localStorage.getItem(STORAGE_KEYS.guestName) || '';
  }

  const langSelect = document.getElementById('cm-new-lang');
  if (langSelect) langSelect.value = state.lang;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeNewPostModal() {
  const modal = document.getElementById('cm-new-modal');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}

function renderAll() {
  applyStaticTranslations();
  renderModeAndAuth();
  renderStats();
  renderCategories();
  renderFeed();
}

// ----------------------------------------------------------------------------
// EVENT BINDING & BOOTSTRAP
// ----------------------------------------------------------------------------
function bindEvents() {
  document.getElementById('lang-btn-en')?.addEventListener('click', () => {
    state.lang = 'en';
    localStorage.setItem(STORAGE_KEYS.lang, 'en');
    renderAll();
  });

  document.getElementById('lang-btn-pt')?.addEventListener('click', () => {
    state.lang = 'pt';
    localStorage.setItem(STORAGE_KEYS.lang, 'pt');
    renderAll();
  });

  document.getElementById('cm-search')?.addEventListener('input', (e) => {
    state.search = e.target.value || '';
    renderFeed();
  });

  document.querySelectorAll('[data-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sort = btn.getAttribute('data-sort') || 'hot';
      document.querySelectorAll('[data-sort]').forEach((b) => b.classList.toggle('active', b === btn));
      renderFeed();
    });
  });

  document.getElementById('cm-lang-filter')?.addEventListener('change', (e) => {
    state.langFilter = e.target.value || 'all';
    renderFeed();
  });

  document.getElementById('cm-new-post-btn')?.addEventListener('click', openNewPostModal);
  document.getElementById('cm-new-close')?.addEventListener('click', closeNewPostModal);
  document.getElementById('cm-new-cancel')?.addEventListener('click', closeNewPostModal);
  document.getElementById('cm-thread-close')?.addEventListener('click', closeThreadModal);

  document.getElementById('cm-new-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'cm-new-modal') closeNewPostModal();
  });

  document.getElementById('cm-thread-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'cm-thread-modal') closeThreadModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNewPostModal();
      closeThreadModal();
    }
  });

  document.getElementById('cm-new-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const category = document.getElementById('cm-new-category')?.value || 'ai-prompts';
    const lang = document.getElementById('cm-new-lang')?.value || state.lang;
    const title = (document.getElementById('cm-new-title')?.value || '').trim();
    const body = (document.getElementById('cm-new-body')?.value || '').trim();
    const guestName = document.getElementById('cm-new-guest')?.value || '';

    if (title.length < 4 || body.length < 10) return;

    const ok = await createThread({ category, lang, title, body, guestName });
    if (ok) {
      e.target.reset();
      closeNewPostModal();
    }
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', async () => {
    bindEvents();
    await initBackend();
    renderAll();
  });
}
