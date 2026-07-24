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
