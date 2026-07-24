/**
 * Cloudflare Pages Function — Formulaire de contact
 * Route : POST /api/contact
 *
 * Reçoit la soumission du formulaire (index.html) et envoie un email
 * via l'API Resend (https://resend.com).
 *
 * ----------------------------------------------------------------------
 * VARIABLES D'ENVIRONNEMENT à définir dans Cloudflare Pages
 * (Settings → Environment variables) :
 *
 *   RESEND_API_KEY   (Secret)  → la clé API Resend (commence par "re_")
 *   CONTACT_TO_EMAIL (Variable) → l'adresse qui REÇOIT les messages.
 *                                 C'est CETTE variable qu'on change pour
 *                                 passer de ton email à celui du gérant.
 *   CONTACT_FROM_EMAIL (Variable) → l'adresse expéditrice.
 *                                 Tant qu'il n'y a pas de domaine vérifié
 *                                 dans Resend, laisser "onboarding@resend.dev".
 *                                 Après vérification du domaine, mettre par ex.
 *                                 "contact@ile-de-phuket.fr".
 * ----------------------------------------------------------------------
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const contentType = request.headers.get('content-type') || '';
    let data;

    // Le formulaire envoie du multipart/form-data (FormData) ;
    // on accepte aussi le JSON par robustesse.
    if (contentType.includes('application/json')) {
      data = await request.json();
    } else {
      const form = await request.formData();
      data = Object.fromEntries(form.entries());
    }

    const name = (data.name || '').toString().trim();
    const email = (data.email || '').toString().trim();
    const phone = (data.phone || '').toString().trim();
    const message = (data.message || '').toString().trim();
    const honeypot = (data.company || '').toString().trim();

    // 1) Honeypot anti-spam : si rempli, c'est un bot.
    //    On répond "ok" pour ne pas informer le bot du filtrage.
    if (honeypot) {
      return json({ ok: true }, 200);
    }

    // 2) Validation serveur (ne jamais faire confiance au client)
    if (!name || !email || !message) {
      return json({ error: 'Merci de renseigner votre nom, votre email et votre message.' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Adresse email invalide.' }, 400);
    }
    if (message.length > 5000) {
      return json({ error: 'Message trop long.' }, 400);
    }

    // 3) Vérif de configuration
    if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL) {
      return json({ error: 'Le formulaire n’est pas encore configuré. Merci de nous appeler.' }, 500);
    }

    const fromEmail = env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';

    // 4) Envoi via Resend
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: `L'Ile de Phuket <${fromEmail}>`,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Nouveau message du site — ${name}`,
        text:
          `Nouveau message depuis le site L'Ile de Phuket\n\n` +
          `Nom     : ${name}\n` +
          `Email   : ${email}\n` +
          `Téléphone : ${phone || '(non renseigné)'}\n\n` +
          `Message :\n${message}\n`
      })
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error('Resend error:', res.status, detail);
      return json({ error: 'Envoi impossible pour le moment. Merci de réessayer plus tard.' }, 502);
    }

    return json({ ok: true }, 200);
  } catch (err) {
    console.error('Contact function error:', err);
    return json({ error: 'Une erreur est survenue.' }, 500);
  }
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
