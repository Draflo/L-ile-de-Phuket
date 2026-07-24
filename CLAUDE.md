# CLAUDE.md — L'Ile de Phuket (site vitrine)

Contexte projet pour reprendre le développement depuis n'importe quel terminal.

## Le projet en une phrase

Site vitrine (une seule page) du restaurant thaï & vietnamien **L'Ile de Phuket**
à Pinsaguel, en **HTML/CSS/JS vanille** (pas de framework — site trop simple),
destiné à être **déployé sur Cloudflare Pages**.

## Direction graphique (VALIDÉE — ne pas modifier)

- Thème « Île tropicale ».
- Palette : sable `#ede6d6` / océan `#1f6f78` / palmier `#375c4a` / corail `#e8785a`
  / encre `#23302b` (variables CSS dans `assets/css/style.css`).
- Typographies : **Cormorant Garamond** (titres, italique) + **Jost** (texte),
  chargées via Google Fonts.
- Ne pas changer la palette ni les polices sans validation explicite.

## Infos du restaurant

- Adresse : 2 Impasse Louis Pasteur, 31120 Pinsaguel
- Téléphone : 05 62 87 57 62
- Horaires : Lun–Ven 12h–13h15 / 19h–21h · Sam 19h–21h · Dim fermé
- Site officiel (source des infos) : https://www.liledephuket.fr/
- Facebook : https://www.facebook.com/Restaurant-%C3%8Ele-De-Phuket-Cuisine-Vietnamienne-Thai-231258504103214/
- Instagram : https://www.instagram.com/liledephuket/
- Tripadvisor : https://www.tripadvisor.fr/Restaurant_Review-g2008814-d4758064-Reviews-L_ile_de_phuket-Pinsaguel_Haute_Garonne_Occitanie.html

## Structure

```
.
├── index.html                  # Page unique (hero, carte, galerie, infos, contact, footer)
├── assets/
│   ├── css/style.css           # Tous les styles (extraits du <style> inline)
│   ├── js/main.js              # Filtres de la carte + soumission du formulaire
│   └── img/                    # 7 photos de galerie (PLACEHOLDERS Unsplash)
├── functions/
│   └── api/contact.js          # Cloudflare Pages Function : POST /api/contact → email via Resend
├── _headers                    # En-têtes HTTP de sécurité
├── CARTE.md                    # Carte COMPLÈTE du resto (source ; désormais intégrée à index.html)
├── README.md                   # Instructions de déploiement détaillées
├── CLAUDE.md                   # Ce fichier
└── ile-de-phuket-3-ile-tropicale.html   # Maquette d'origine (supprimable)
```

## Décisions techniques prises

- **CSS et JS sortis** du `<style>`/`<script>` inline vers `assets/` (projet plus propre).
- **Header sticky** : `<header class="site-header">` en `position: sticky; top:0`
  (fond sable translucide + `backdrop-filter: blur`).
- **Formulaire de contact** : champs nom / email / téléphone / message.
  - Validation basique côté client (`assets/js/main.js`) ET côté serveur (`functions/api/contact.js`).
  - Anti-spam : champ **honeypot** `company` (caché).
  - Envoi d'email via **Resend** depuis la Pages Function. Choix retenu car
    « tout au même endroit » chez Cloudflare + test gratuit + destinataire modifiable.
- **Footer** : prix des menus retirés (déjà dans la carte) ; ajout des liens
  réseaux sociaux (Facebook / Instagram / Tripadvisor, vraies URLs ci-dessus).
- **Photos** : `assets/img/*.jpg` sont des **placeholders de stock (Unsplash)**,
  à remplacer par les vraies photos du restaurant (voir `assets/img/README.md`).
- **Galerie = carousel** (transform + clones pour boucle infinie, vanille, `main.js`) :
  7 slides `<figure class="slide">`, autoplay (4,5 s) avec pause au survol/focus,
  flèches, points générés en JS, clic sur les bouts d'image pour naviguer.
  **Animation en JavaScript (requestAnimationFrame, easeInOutCubic)** et non en
  CSS : glissement fluide, non coupé par la règle globale `*{transition:none}`
  de `prefers-reduced-motion`. Pas de zoom au survol (retiré à la demande).
  Composant pensé réutilisable. Pour ajouter une photo : déposer le fichier +
  dupliquer un bloc `.slide`.
- **Menus = cartes dédiées** (`.menus-block` / `.menu-card`), sorties de la carte
  à la carte car chaque menu a des choix par étape + suppléments (ex. Riz
  cantonnais +2 €). Affichées sous la carte, non filtrées. Détail dans `CARTE.md`.

## Formulaire de contact — variables d'environnement (Cloudflare Pages)

| Nom                  | Type     | Valeur                                                    |
|----------------------|----------|-----------------------------------------------------------|
| `RESEND_API_KEY`     | Secret   | Clé API Resend (`re_…`)                                   |
| `CONTACT_TO_EMAIL`   | Variable | Adresse qui reçoit les messages (à changer au besoin)     |
| `CONTACT_FROM_EMAIL` | Variable | `onboarding@resend.dev` (tant qu'il n'y a pas de domaine) |

⚠️ Sans domaine vérifié dans Resend, l'envoi n'est possible que **vers l'adresse
du compte Resend**, depuis `onboarding@resend.dev`. Suffisant pour tester gratuitement.
Détails complets dans `README.md`.

## Lancer / tester en local

- Visuel simple : ouvrir `index.html` dans le navigateur (tout marche SAUF l'envoi
  réel du formulaire, qui a besoin du runtime Pages).
- Formulaire de bout en bout : `wrangler pages dev .` puis http://localhost:8788
  (nécessite un fichier `.dev.vars` avec les 3 variables — non commité).

## Déploiement

Cloudflare Pages, preset **None**, build command **vide**, output **`/`**.
Procédure complète (GitHub + variables d'env) dans `README.md`.
**Décision** : on NE déploie PAS encore — on attend d'être plus avancé.
Le repo Git sert pour l'instant à garder une trace.

## TODO / prochaines étapes

- [x] **Carte complète** : intégrée dans `index.html` (section « La carte »),
      organisée par catégories (Entrées / Plats / Spécialités / Accompagnements /
      Menus) avec filtres. Source : `CARTE.md`.
- [ ] **Valider les prix** de la carte avec le gérant (repris du site officiel,
      à confirmer). Menu Île = 27 € (confirmé par le client).
- [ ] **Photos réelles** : remplacer les 7 placeholders Unsplash de `assets/img/`.
- [ ] **Email destinataire** : mettre l'email de test (compte Resend), puis à terme
      celui du gérant via `CONTACT_TO_EMAIL`.
- [ ] **Nom de domaine** : pas encore acquis. Une fois là → vérifier le domaine
      dans Resend (SPF/DKIM) pour envoyer vers n'importe quelle adresse.
- [ ] **Déploiement Cloudflare Pages** : quand le contenu sera prêt.
- [ ] Vérifier / harmoniser les prix de la sélection signature avec `CARTE.md`.

## Conventions

- Français partout (contenu et commentaires).
- Garder les commentaires « À REMPLACER » dans le code aux endroits des placeholders.
- Commits en français.
