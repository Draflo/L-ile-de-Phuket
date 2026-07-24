# L'Ile de Phuket — Site vitrine

Site vitrine du restaurant thaï & vietnamien **L'Ile de Phuket** (Pinsaguel).
HTML / CSS / JS vanille, sans framework. Déployable sur **Cloudflare Pages**.

Direction graphique : « Île tropicale » — palette sable / océan / corail,
typographies *Cormorant Garamond* + *Jost*.

---

## Structure du projet

```
.
├── index.html                  # Page unique du site
├── assets/
│   ├── css/style.css           # Tous les styles (extraits du <style> inline)
│   ├── js/main.js              # Filtres de la carte + gestion du formulaire
│   └── img/                    # Photos du restaurant (voir assets/img/README.md)
├── functions/
│   └── api/contact.js          # Cloudflare Pages Function : envoi du formulaire
├── _headers                    # En-têtes HTTP de sécurité
├── .gitignore
└── README.md
```

> Le fichier `ile-de-phuket-3-ile-tropicale.html` est la maquette d'origine.
> Il peut être supprimé une fois le site validé (il n'est pas nécessaire au site).

---

## Le formulaire de contact

Le formulaire (`#contact`) poste vers la Function `functions/api/contact.js`,
qui envoie un email via **[Resend](https://resend.com)**. Aucun backend à héberger.

### Variables d'environnement (Cloudflare Pages → Settings → Environment variables)

| Nom                  | Type     | Valeur                                                        |
|----------------------|----------|--------------------------------------------------------------|
| `RESEND_API_KEY`     | Secret   | La clé API Resend (commence par `re_`)                       |
| `CONTACT_TO_EMAIL`   | Variable | **L'adresse qui reçoit les messages** (à changer au besoin)  |
| `CONTACT_FROM_EMAIL` | Variable | `onboarding@resend.dev` (tant qu'il n'y a pas de domaine)    |

> Pour passer de ton email à celui du gérant : il suffit de modifier
> `CONTACT_TO_EMAIL` dans le dashboard Cloudflare, puis redéployer. Aucun code à toucher.

### Mise en place de Resend (test gratuit, sans domaine)

1. Créer un compte sur https://resend.com avec **l'adresse qui doit recevoir les tests**.
2. Dans **API Keys**, créer une clé → la copier dans `RESEND_API_KEY`.
3. Mettre `CONTACT_FROM_EMAIL = onboarding@resend.dev`.
4. Mettre `CONTACT_TO_EMAIL = <ton email de test>`.

⚠️ **Limite tant qu'il n'y a pas de domaine vérifié** : Resend n'autorise l'envoi
que **vers l'adresse du compte** (celle de l'étape 1), depuis `onboarding@resend.dev`.
C'est suffisant pour tester le formulaire de bout en bout gratuitement.

### Plus tard, avec un nom de domaine

1. Dans Resend → **Domains**, ajouter le domaine (ex. `ile-de-phuket.fr`) et suivre
   les 2–3 enregistrements DNS à créer (SPF/DKIM). Simple si le domaine est chez Cloudflare.
2. Une fois vérifié, mettre `CONTACT_FROM_EMAIL = contact@ile-de-phuket.fr`.
3. `CONTACT_TO_EMAIL` peut alors être **n'importe quelle adresse** (celle du gérant).

Plan gratuit Resend : 3 000 emails/mois, 100/jour — très au-dessus des besoins.

---

## Déploiement sur Cloudflare Pages

### A. Via GitHub (recommandé — déploiement auto à chaque push)

1. Créer un repo GitHub vide, puis pousser ce dossier :
   ```bash
   git init
   git add .
   git commit -m "Site vitrine L'Ile de Phuket"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
2. Sur https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages**
   → **Connect to Git** → choisir le repo.
3. Réglages de build :
   - **Framework preset** : `None`
   - **Build command** : *(vide)* — site statique, rien à compiler
   - **Build output directory** : `/` (la racine)
4. Ajouter les **variables d'environnement** (tableau ci-dessus).
5. **Save and Deploy**. La Function `functions/api/contact.js` est détectée
   automatiquement et sert la route `/api/contact`.

Chaque `git push` sur `main` redéploie le site automatiquement.

### B. Test en local (optionnel)

Avec [Wrangler](https://developers.cloudflare.com/pages/) pour tester la Function
localement (le formulaire ne marche pas en simple double-clic sur `index.html`,
car `/api/contact` a besoin du runtime Pages) :

```bash
npm install -g wrangler
# Créer un fichier .dev.vars (NON commité) avec les variables :
#   RESEND_API_KEY=re_xxx
#   CONTACT_TO_EMAIL=ton@email.fr
#   CONTACT_FROM_EMAIL=onboarding@resend.dev
wrangler pages dev .
```

Le site est alors servi sur `http://localhost:8788`.

---

## Ce qu'il reste à personnaliser

- [ ] **Photos** : remplacer les 3 **placeholders de stock** (Unsplash) de la galerie
      par les vraies photos du restaurant — voir `assets/img/README.md`
      (commentaire `PHOTOS À REMPLACER` dans `index.html`).
- [x] **Réseaux sociaux** : vraies URLs Facebook / Instagram / Tripadvisor intégrées
      au footer (récupérées depuis liledephuket.fr).
- [ ] **Carte complète** : la section « La carte » n'affiche qu'une sélection signature.
      La carte entière du resto est dans `CARTE.md`, à intégrer.
- [ ] **Email destinataire** : variable `CONTACT_TO_EMAIL` (ton email pour les tests,
      puis celui du gérant).
- [ ] Vérifier les horaires, l'adresse et le téléphone.
