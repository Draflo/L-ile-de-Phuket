/* =========================================================
   L'Ile de Phuket — JS vanille
   1. Filtres de la carte
   2. Formulaire de contact (validation + envoi vers /api/contact)
   ========================================================= */

/* ---------- 1. Filtres de la carte ---------- */
var filterBtns = document.querySelectorAll('.filter-btn');
var menuRows = document.querySelectorAll('.menu-row');
filterBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    filterBtns.forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var filter = btn.getAttribute('data-filter');
    menuRows.forEach(function (row) {
      var show = filter === 'all' || row.getAttribute('data-category') === filter;
      row.classList.toggle('hidden', !show);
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

/* ---------- 3. Carousel de la galerie ---------- */
(function () {
  var carousel = document.getElementById('gallery-carousel');
  if (!carousel) return;

  var track = carousel.querySelector('.carousel-track');
  var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
  var prevBtn = carousel.querySelector('.carousel-btn.prev');
  var nextBtn = carousel.querySelector('.carousel-btn.next');
  var dotsWrap = carousel.querySelector('.carousel-dots');
  if (!slides.length) return;

  var current = 0;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AUTOPLAY_MS = 4500;
  var timer = null;

  // Génère un point de navigation par photo
  var dots = slides.map(function (slide, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Photo ' + (i + 1));
    b.addEventListener('click', function () { goTo(i, true); });
    dotsWrap.appendChild(b);
    return b;
  });

  // Position de scroll pour centrer une slide dans la piste
  function centerOffset(slide) {
    return slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
  }

  function goTo(i, userAction) {
    current = (i + slides.length) % slides.length;
    track.scrollTo({ left: centerOffset(slides[current]), behavior: reduceMotion ? 'auto' : 'smooth' });
    updateDots();
    if (userAction) restart();
  }

  function updateDots() {
    dots.forEach(function (d, i) {
      d.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  // Met à jour le point actif quand on fait défiler à la main / au doigt
  var scrollDebounce;
  track.addEventListener('scroll', function () {
    window.clearTimeout(scrollDebounce);
    scrollDebounce = window.setTimeout(function () {
      var center = track.scrollLeft + track.clientWidth / 2;
      var nearest = 0, min = Infinity;
      slides.forEach(function (s, i) {
        var d = Math.abs((s.offsetLeft + s.offsetWidth / 2) - center);
        if (d < min) { min = d; nearest = i; }
      });
      current = nearest;
      updateDots();
    }, 90);
  });

  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1, true); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1, true); });

  // Autoplay (désactivé si l'utilisateur préfère moins d'animations)
  function start() {
    if (reduceMotion || timer) return;
    timer = window.setInterval(function () { goTo(current + 1, false); }, AUTOPLAY_MS);
  }
  function stop() { window.clearInterval(timer); timer = null; }
  function restart() { stop(); start(); }

  // Pause au survol / focus / toucher ; reprise quand on quitte
  ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) {
    carousel.addEventListener(ev, stop, { passive: true });
  });
  ['mouseleave', 'focusout'].forEach(function (ev) {
    carousel.addEventListener(ev, start);
  });
  // Pause quand l'onglet est en arrière-plan
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  updateDots();
  start();
})();
