// Loads the privacy-friendly YouTube player only after the visitor asks for it.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-yt]');
  if (!btn) return;
  const box = btn.dataset.target ? document.getElementById(btn.dataset.target) : btn.closest('.sr-video');
  if (!box) return;
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.yt)}?autoplay=1&rel=0`;
  frame.title = btn.dataset.title || 'YouTube video';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  box.classList.toggle('is-short', btn.dataset.short === '1');
  box.replaceChildren(frame);
  frame.focus({ preventScroll: true });
  if (btn.dataset.target) box.scrollIntoView({ block: 'center' });
});
