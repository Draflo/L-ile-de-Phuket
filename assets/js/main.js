/* =========================================================
   L'Ile de Phuket — JS vanille
   1. Filtres de la carte
   2. Formulaire de contact (validation + envoi vers /api/contact)
   ========================================================= */

/* ---------- 1. Filtres de la carte (par catégorie) ---------- */
var filterBtns = document.querySelectorAll('.filter-btn');
var menuGroups = document.querySelectorAll('.menu-group');
filterBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    filterBtns.forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var filter = btn.getAttribute('data-filter');
    menuGroups.forEach(function (group) {
      var show = filter === 'all' || group.getAttribute('data-category') === filter;
      group.classList.toggle('hidden', !show);
    });
  });
});

/* ---------- 2. Formulaire de contact ---------- */
var form = document.getElementById('contact-form');

if (form) {
  var statusEl = document.getElementById('form-status');
  var submitBtn = form.querySelector('.form-submit');

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = 'form-status is-visible is-' + type;
  }

  function isValidEmail(value) {
    // Validation basique — le vrai contrôle reste côté serveur (Function).
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // On lit les valeurs via FormData : plus fiable que form.name / form.email,
    // car certains noms de champs (name, action…) entrent en conflit avec les
    // propriétés natives de l'élément <form>.
    var fd = new FormData(form);
    var name = (fd.get('name') || '').toString().trim();
    var email = (fd.get('email') || '').toString().trim();
    var message = (fd.get('message') || '').toString().trim();

    // Validation basique côté client
    if (!name || !email || !message) {
      setStatus('Merci de renseigner votre nom, votre email et votre message.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      setStatus('Votre adresse email ne semble pas valide.', 'error');
      return;
    }

    submitBtn.disabled = true;
    setStatus('Envoi en cours…', 'success');

    fetch(form.getAttribute('action'), {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: fd
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        if (result.ok) {
          form.reset();
          setStatus('Merci ! Votre message a bien été envoyé. Nous vous répondrons rapidement.', 'success');
        } else {
          setStatus((result.data && result.data.error) || 'Une erreur est survenue. Merci de réessayer ou de nous appeler.', 'error');
        }
      })
      .catch(function () {
        setStatus('Impossible d’envoyer le message pour le moment. Merci de nous appeler au 05 62 87 57 62.', 'error');
      })
      .finally(function () {
        submitBtn.disabled = false;
      });
  });
}

/* ---------- 3. Carousel de la galerie ----------
   Boucle infinie (clones) + animation en JavaScript (requestAnimationFrame).
   L'animation JS donne un glissement fluide ET reste indépendante des
   transitions CSS (donc non coupée par `prefers-reduced-motion`).
   Composant volontairement générique / réutilisable. */
(function () {
  var carousel = document.getElementById('gallery-carousel');
  if (!carousel) return;

  var viewport = carousel.querySelector('.carousel-viewport');
  var track = carousel.querySelector('.carousel-track');
  var realSlides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
  var prevBtn = carousel.querySelector('.carousel-btn.prev');
  var nextBtn = carousel.querySelector('.carousel-btn.next');
  var dotsWrap = carousel.querySelector('.carousel-dots');
  var n = realSlides.length;
  if (n < 2) return;

  var AUTOPLAY_MS = 4500;
  var DURATION = 650;              // durée du glissement (ms)

  // Clones pour la boucle : la dernière image au début, la première à la fin.
  // Ainsi, sur la 1re image on aperçoit la dernière à gauche, et inversement.
  var lastClone = realSlides[n - 1].cloneNode(true);
  var firstClone = realSlides[0].cloneNode(true);
  [lastClone, firstClone].forEach(function (c) { c.setAttribute('aria-hidden', 'true'); c.classList.add('clone'); });
  track.insertBefore(lastClone, realSlides[0]);
  track.appendChild(firstClone);

  var slides = Array.prototype.slice.call(track.querySelectorAll('.slide')); // n + 2
  var pos = 1;            // index dans `slides` ; 1 = première vraie image
  var currentX = 0;      // translateX courant (px)
  var rafId = null;
  var animating = false;

  // Un point de navigation par vraie image
  var dots = realSlides.map(function (_, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Photo ' + (i + 1));
    b.addEventListener('click', function () { goTo(i + 1, true); });
    dotsWrap.appendChild(b);
    return b;
  });

  function realIndex() { return (pos - 1 + n) % n; }

  function targetX(p) {
    var s = slides[p];
    return viewport.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2);
  }

  function setX(x) { currentX = x; track.style.transform = 'translateX(' + x + 'px)'; }

  function updateDots() {
    var ri = realIndex();
    dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === ri ? 'true' : 'false'); });
  }

  // Courbe d'accélération douce (easeInOutCubic)
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // Anime translateX de la position courante vers x, image par image
  function animateTo(x, done) {
    if (rafId) cancelAnimationFrame(rafId);
    var startX = currentX;
    var dist = x - startX;
    if (Math.abs(dist) < 0.5) { setX(x); if (done) done(); return; }
    var startT = null;
    function frame(ts) {
      if (startT === null) startT = ts;
      var p = Math.min(1, (ts - startT) / DURATION);
      setX(startX + dist * ease(p));
      if (p < 1) { rafId = requestAnimationFrame(frame); }
      else { rafId = null; if (done) done(); }
    }
    rafId = requestAnimationFrame(frame);
  }

  function goTo(targetPos, userAction) {
    if (animating) return;
    pos = targetPos;
    animating = true;
    updateDots();
    animateTo(targetX(pos), function () {
      animating = false;
      // Sur un clone : saut instantané vers la vraie image → boucle invisible
      if (pos === slides.length - 1) { pos = 1; setX(targetX(pos)); updateDots(); }
      else if (pos === 0) { pos = n; setX(targetX(pos)); updateDots(); }
    });
    if (userAction) restart();
  }

  function next(user) { goTo(pos + 1, user); }
  function prev(user) { goTo(pos - 1, user); }

  // Clic sur une slide : la centrer (cliquer le bout gauche/droit = image préc./suiv.)
  slides.forEach(function (s, i) {
    s.addEventListener('click', function () {
      if (i === pos || animating) return;
      goTo(i, true);
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', function () { prev(true); });
  if (nextBtn) nextBtn.addEventListener('click', function () { next(true); });

  // Autoplay
  var timer = null;
  function start() { if (timer) return; timer = window.setInterval(function () { next(false); }, AUTOPLAY_MS); }
  function stop() { window.clearInterval(timer); timer = null; }
  function restart() { stop(); start(); }

  // Pause au survol / focus / toucher ; reprise quand on quitte
  ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) {
    carousel.addEventListener(ev, stop, { passive: true });
  });
  ['mouseleave', 'focusout'].forEach(function (ev) { carousel.addEventListener(ev, start); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  // Recale la position (sans animation) au démarrage et au redimensionnement
  function reset() { if (rafId) cancelAnimationFrame(rafId); rafId = null; animating = false; setX(targetX(pos)); updateDots(); }
  var rz;
  window.addEventListener('resize', function () { window.clearTimeout(rz); rz = window.setTimeout(reset, 120); });

  reset();
  start();
  window.addEventListener('load', reset);   // recale si le layout a bougé (polices/images)
})();
