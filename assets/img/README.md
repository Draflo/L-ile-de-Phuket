# Dossier des photos

Déposer ici les vraies photos du restaurant, puis les référencer dans `index.html`.

## Emplacements dans le code (section Galerie de `index.html`)

Les 3 tuiles de la galerie sont actuellement des **placeholders** (dégradés de
couleur). Chercher le commentaire `PHOTOS À REMPLACER` dans `index.html` :

1. **En salle** → photo de la salle du restaurant
2. **Nos plats** → photo d'un plat phare
3. **À emporter** → photo de la devanture ou d'un plat à emporter

Pour remplacer un placeholder, échanger le `<div>` contre une `<img>` :

```html
<!-- Avant -->
<div class="g-tile g-big" data-label="En salle"></div>

<!-- Après -->
<div class="g-tile g-big">
  <img src="assets/img/salle.jpg" alt="Salle du restaurant L'Ile de Phuket">
</div>
```

## Conseils

- Formats : **.webp** de préférence (ou .jpg optimisé)
- Poids : viser **< 300 Ko** par image
- Largeur : ~1200 px suffit pour le web
- Toujours renseigner un `alt` descriptif (accessibilité + SEO)
