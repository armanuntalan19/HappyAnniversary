/* ============================================================
   love.js — Happy Anniversary · My Love Page
   Handles: fade-in on scroll, vinyl player, lightbox, envelope
   ============================================================ */

/* ── FADE IN ON SCROLL ─────────────────────────────────────── */
function initFadeIn() {
  const els = document.querySelectorAll('.fade-in');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.15 });
  els.forEach(el => obs.observe(el));
}

/* ── VINYL PLAYER ──────────────────────────────────────────── */
function initVinyl() {
  const audio    = document.getElementById('songAudio');
  const disc     = document.getElementById('vinylDisc');
  const playBtn  = document.getElementById('playPauseBtn');
  const playIcon = document.getElementById('playIcon');
  const fill     = document.getElementById('progressFill');
  const bar      = document.getElementById('progressBar');
  const timeEl   = document.getElementById('songTime');
  if (!audio || !disc) return;

  function fmt(s) { const m=Math.floor(s/60); const sec=Math.floor(s%60); return m+':'+(sec<10?'0':'')+sec; }

  // Keeps the ▶/⏸ glyph visually centered inside the round button —
  // the play triangle needs a tiny optical nudge that pause doesn't.
  function setIcon(isPlaying) {
    playIcon.textContent = isPlaying ? '⏸' : '▶';
    playIcon.classList.toggle('icon-play', !isPlaying);
  }

  // Every fresh open or refresh starts the song from 0:00.
  audio.currentTime = 0;

  // Only the pause button keeps the song silent.
  let userPaused = false;
  let onScreen = false;
  const songSection = document.getElementById('sec3');
  const hint = document.getElementById('songHint');

  // The button and disc follow what the audio is really doing.
  audio.addEventListener('playing', () => {
    if (audio.muted) return;
    disc.classList.add('playing');
    setIcon(true);
    hint.hidden = true;
  });
  audio.addEventListener('pause', () => {
    disc.classList.remove('playing');
    setIcon(false);
  });

  function play() {
    audio.muted = false;
    const p = audio.play();
    // Browsers block sound until the visitor has tapped the page once.
    if (p) p.catch(() => { if (audio.paused) hint.hidden = false; });
  }

  playBtn.addEventListener('click', () => {
    if (audio.paused) { userPaused = false; play(); }
    else { userPaused = true; audio.pause(); }
  });

  bar.addEventListener('click', e => {
    if (!audio.duration) return;
    const r = bar.getBoundingClientRect();
    audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    fill.style.width = (audio.currentTime / audio.duration * 100) + '%';
    timeEl.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
  });

  // "Tap to open" screen: this tap unlocks the sound, so the song can
  // start by itself when its section comes on screen.
  const gate = document.getElementById('openGate');
  if (gate) {
    document.body.style.overflow = 'hidden';
    gate.addEventListener('click', e => {
      e.stopPropagation();
      gate.remove();
      document.body.style.overflow = '';
      if (onScreen) { play(); return; }
      audio.muted = false;
      const p = audio.play();   // start and stop at once: silent, but unlocked
      audio.pause();
      audio.currentTime = 0;
      if (p) p.catch(() => {});
    });
  }

  // Backup: if the sound is still blocked, a tap starts it.
  function onGesture(e) {
    if (userPaused || !onScreen || !audio.paused || playBtn.contains(e.target)) return;
    play();
  }
  ['touchend', 'click', 'keydown'].forEach(evt => document.addEventListener(evt, onGesture));

  if (songSection) {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        onScreen = e.isIntersecting && e.intersectionRatio >= 0.4;
        if (onScreen && !userPaused && audio.paused) play();
      });
    }, { threshold: [0, 0.4] }).observe(songSection);
  }
}

/* ── LIGHTBOX ──────────────────────────────────────────────── */
function openLightbox(el) {
  const img    = el.querySelector('img');
  const lb     = document.getElementById('lightbox');
  const lbImg  = document.getElementById('lbImg');
  if (!lb) return;
  if (img) {
    lbImg.src = img.src;
    lbImg.alt = img.alt;
  } else {
    // placeholder — no real image yet
    return;
  }
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

function initLightbox() {
  const lb    = document.getElementById('lightbox');
  const close = document.getElementById('lbClose');
  if (!lb) return;
  close.addEventListener('click', closeLightbox);
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
}

/* ── ENVELOPE ──────────────────────────────────────────────── */
function openEnvelope() {
  const env    = document.getElementById('envelope');
  const letter = document.getElementById('letter');
  if (!env || env.classList.contains('opened')) return;
  env.classList.add('opened');
  // Slide letter up after flap starts opening
  setTimeout(() => { letter.classList.add('revealed'); }, 420);
}

/* ── BOOT ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initFadeIn();
  initVinyl();
  initLightbox();
  // envelope click is inline onclick in HTML
});
