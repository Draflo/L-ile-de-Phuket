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
   Boucle infinie via clones + déplacement en translateX.
   Autoplay, flèches, points, clic sur les bouts d'image, zoom au survol (CSS). */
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

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AUTOPLAY_MS = 4500;
  var TRANSITION_MS = reduceMotion ? 0 : 600;

  // Clones pour la boucle : la dernière image au début, la première à la fin.
  // Ainsi, sur la 1re image on aperçoit la dernière à gauche, et inversement.
  var lastClone = realSlides[n - 1].cloneNode(true);
  var firstClone = realSlides[0].cloneNode(true);
  [lastClone, firstClone].forEach(function (c) { c.setAttribute('aria-hidden', 'true'); c.classList.add('clone'); });
  track.insertBefore(lastClone, realSlides[0]);
  track.appendChild(firstClone);

  var slides = Array.prototype.slice.call(track.querySelectorAll('.slide')); // n + 2
  var pos = 1;            // index dans `slides` ; 1 = première vraie image
  var animating = false;
  var snapTimer = null;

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

  function place(animate) {
    var s = slides[pos];
    var x = viewport.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2);
    track.style.transition = animate ? ('transform ' + TRANSITION_MS + 'ms ease') : 'none';
    track.style.transform = 'translateX(' + x + 'px)';
    updateDots();
  }

  function updateDots() {
    var ri = realIndex();
    dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === ri ? 'true' : 'false'); });
  }

  // Après le déplacement : si on est sur un clone, on « saute » sur la vraie
  // image équivalente sans animation → boucle invisible.
  function normalize() {
    animating = false;
    if (pos === slides.length - 1) { pos = 1; place(false); }       // clone de la 1re
    else if (pos === 0) { pos = n; place(false); }                  // clone de la dernière
  }

  function goTo(targetPos, userAction) {
    if (animating) return;
    pos = targetPos;
    animating = true;
    place(true);
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(normalize, TRANSITION_MS + 60);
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

  // Repositionne (sans animation) au redimensionnement
  var rz;
  window.addEventListener('resize', function () {
    window.clearTimeout(rz);
    rz = window.setTimeout(function () { place(false); }, 120);
  });

  // Démarrage (après mise en page)
  function init() { place(false); start(); }
  init();
  window.addEventListener('load', function () { place(false); }); // recale si le layout a bougé
})();
