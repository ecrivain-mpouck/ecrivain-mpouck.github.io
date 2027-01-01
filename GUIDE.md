# Guide du projet ÉCRIVAIN-MPOUCK

À lire **avant toute modification**, que l’on soit une personne ou un assistant IA.
État décrit : 31 décembre 2026 (archive v118).

**Avis** : l’accueil affiche les 3 derniers ; la saisie se fait sur `pages/avis.html`.

**Nouvel article** : ajouter son fil d’Ariane (`BreadcrumbList`) et sa date `<lastmod>` dans `sitemap.xml`.

**Administration** : une seule rubrique « Statistiques » (ancien tableau de bord et Analyse réunis), choix de la période en haut.

**Avant de livrer** : vérifier chaque script modifié avec `node --check js/fichier.js`. Les graphiques doivent toujours afficher leurs valeurs ; s’ils sont longs, ils défilent horizontalement.

---

## 1. Les règles à ne jamais enfreindre

1. **On ne modifie que ce qui est demandé.** Ne rien retirer, déplacer ou redessiner sans accord.
2. **Accueil, « Derniers articles » : 4 cartes exactement**, les plus récemment publiées.
3. **Toutes les cartes ont le même design** : image, catégorie, titre, résumé, statistiques, bouton « Lire l’article ».
4. **Tous les articles ont** : Sommaire, Partager, À lire aussi, Lettre d’information.
5. **Le titre d’un article est son identifiant.** Il doit être identique partout, au caractère près (apostrophes comprises). Le changer fait perdre le lien avec ses vues, notes et commentaires.
6. **Aucun chiffre inventé** (vues, notes, commentaires, études).
7. **On teste sur téléphone et sur grand écran** avant de mettre en ligne.
8. **Aucun mot de passe ni clé secrète** dans les fichiers : le site est public, ce guide aussi.
9. **Le menu « Catégories » contient toutes les catégories qui ont au moins un article.** Le pied de page affiche 5 catégories vedettes, fixes : Éducation, Littérature, Société, Style de vie, Technologie. Pas de liste « Tous les articles » dans le pied de page.

**La mesure avant tout** (règle prioritaire) : tout doit être mesuré, équilibré et concordant.

- Deux blocs côte à côte ont la même largeur et la même hauteur.
- Leurs bords s’alignent sur ceux du bloc situé au-dessus.
- Titres, boutons et icônes d’une même rangée sont à la même hauteur ; au besoin, réduire la taille des boutons.
- Avant de livrer, mesurer les positions sur téléphone et sur grand écran.

**Scripts SQL** : tout script écrit ou exécuté dans Supabase est enregistré dans le dossier `Base/` du projet, sous un nom numéroté (`Base/18-sujet.sql`), sans mot de passe ni clé secrète.

## 2. Structure du projet

| Emplacement | Rôle |
|---|---|
| `index.html` | Page d’accueil |
| `articles/` | Une page HTML par article |
| `pages/` | Blog, Cours de français (`education.html`, menu « Pages »), À propos, Contact, Confidentialité, Conditions |
| `css/style.css` | Design général |
| `css/article.css` | Design des articles et colonne de droite |
| `css/pages.css` | Design des pages secondaires |
| `css/admin.css`, `admin.html`, `js/admin.js` | Administration |
| `js/articles.js` | **Liste des articles** (titres, catégories, images, liens) |
| `js/article.js` | Partage, sommaire, « À lire aussi », lettre d’information à droite |
| `js/stats.js` | Vues, notes, commentaires, classements |
| `js/lecteurs.js` | Abonnement à la lettre d’information |
| `img/` | Images |
| `documents/` | Fichiers à télécharger (PDF), proposés à la fin d’un article |
| `sw.js` | Lecture hors ligne (cache) |
| `sitemap.xml`, `llms.txt`, `robots.txt` | Référencement |
| `Base/` | Script SQL de la base de données (Supabase) |

Les noms de dossiers et de fichiers existants ne changent pas : des liens en dépendent.

## 3. Identité visuelle

**Couleurs**

| Usage | Code |
|---|---|
| Vert principal (boutons, liens, catégories) | `#12877d` |
| Vert foncé des liens dans le texte | `#0a6b62` |
| Texte principal | `#17191c` |
| Texte secondaire | `#5d646c` |
| Fond des panneaux | `#f4f5f6` |
| Pied de page | `#0d0e10` |

**Polices** : `Source Serif 4` pour les titres, `Inter` pour le texte. Aucune autre.

**Formes**
- Panneaux : coins arrondis de 10 px. Images d’article : 12 px. Cartes de la colonne de droite : 16 px.
- Bouton principal : fond vert, texte blanc.
- Bouton « Lire l’article » : fond noir, texte blanc, forme de pilule.
- Largeur maximale du contenu général : 960 px.

**Écrans** : la colonne de droite apparaît à partir de 901 px. L’accueil a ses adaptations principales à 760 px.

## 4. En-tête et pied de page (identiques partout)

- En-tête : logo, « ÉCRIVAIN-MPOUCK », slogan « Des idées qui inspirent », menu (Accueil, Blog, Catégories, Pages, Contact), recherche, « S’abonner ».
- Pied de page : présentation, Liens rapides, Catégories, Assistance, Contact, droits réservés.
- Fil d’Ariane (`div.wrap.fil`) sous l’en-tête des pages : maison, Accueil, ›, titre. À copier dans toute nouvelle page. **Jamais sur la page Blog ni sur les articles.**
- Séparateur vert dégradé (3 px) sous l’en-tête de toutes les pages (`css/style.css`).
- Une modification de l’en-tête ou du pied de page se répète sur **toutes** les pages.
- Les listes de catégories sont écrites à la main. Menu : `js/menu.js`. Pied de page : dans chaque page HTML (on ne le change que pour changer les vedettes).

- Tous les cours sont rangés dans le dossier `lecon/` (sans cédille, pour des adresses propres).
- Chaque point d’un cours est dans une carte (classe `carte` : numéro sur deux chiffres, titre, texte, sans icône), avec une couleur différente (`style="--c:#…"`). Modèle : `lecon/cours-ponctuation.html`.
- Cartes : sur une même ligne sur ordinateur (bloc `cartes`), toutes de la même hauteur. Texte dans `<div class="corps">` ; s’il dépasse, le bouton « Continuer la lecture » ouvre la carte entière dans une boîte de dialogue, jamais dans la page.
- Exercices : plusieurs types par cours (`window.EXERCICES` dans la page, moteur `js/exercices.js`, styles `css/exercices.css`). Types : `choix`, `placer`, `ecrire`. Une carte par exercice, qui s’ouvre dans une boîte de dialogue, avec correction et score. Six exercices de préférence.
- Les pages de cours sont aérées comme les articles : mêmes marges latérales, interlignes et espacements. **Pas de barre de progression** en haut.

## 5. Page d’accueil : ordre à respecter

1. En-tête
2. Bloc « À la une » (actuellement « Le pouvoir des bonnes habitudes »)
3. « Derniers articles » (4 cartes) | Recherche et « Articles populaires » (4 maximum)
4. Catégories | Tendances | Présentation de l’auteur
5. Lettre d’information et avis des lecteurs | Instagram
6. Texte de bienvenue
7. Pied de page

### Modèle d’une carte

Toujours **copier une carte existante** (`<article class="post pcard">`) et garder cet ordre :

1. `<img>` avec une description dans `alt`
2. `<span class="badge">CATÉGORIE</span>`
3. `<h3><a href="articles/nom.html">Titre exact</a></h3>`
4. `<p>` résumé d’une phrase (2 lignes affichées)
5. `<div class="stats">` : note, commentaires, vues, dans cet ordre
6. `<button>` « Lire l’article »

## 6. Page d’article

**Base à copier :** `articles/la-revolte.html`.

### Colonne principale, dans l’ordre

1. Catégorie (`.art-cat`)
2. Titre `<h1>`
3. Chapô (`.art-lead`)
4. Auteur, date, temps de lecture (`.art-meta`)
5. Grande image et crédit (`figure.art-hero`)
6. Texte avec des intertitres `<h2>`
7. Sources, s’il y en a
8. Note, étiquettes (`.art-tags`), présentation de l’auteur
9. Lettre d’information (`id="newsletter"`)
10. Commentaires (`id="commentaires"`)

### Date de modification (obligatoire à chaque modification)

Dès qu’on modifie le contenu d’une page, indiquer la date de la modification.

**Article :** deux endroits, avec la même date.

1. Dans `.art-meta`, juste après `<span class="pub">…</span>`, à l’intérieur du même `<div>` (ajouter ce bloc, ou changer la date s’il existe déjà) :

```html
<span>
  Mis à jour le
  <time datetime="AAAA-MM-JJ">JJ mois AAAA</time>
</span>
```

2. Dans le bloc `application/ld+json` : `"dateModified": "AAAA-MM-JJ"`.

Ne jamais changer la date de publication (`datePublished`). Modèle : `articles/le-pouvoir-des-bonnes-habitudes.html`.

**Autre page** (`index.html`, `pages/`) : préciser aussi la date de modification.

### Colonne de droite (`aside.art-side`), sur grand écran

1. Sommaire
2. Partager
3. À lire aussi (4 articles)
4. Lettre d’information

### Sur téléphone

- Le sommaire se place sous la grande image.
- La lettre d’information reste dans l’article.
- « Partager » et « À lire aussi » passent sous l’article.

### Ce qui est automatique (`js/article.js`)

- Le sommaire est créé à partir des `<h2>` (hors Sources et Commentaires). **Toujours utiliser `<h2>`** pour les grandes parties.
- « À lire aussi » est rempli à partir de `js/articles.js`.
- La lettre d’information est déplacée à droite sur grand écran. Il n’y en a qu’une : ne pas la dupliquer.

À conserver : `<div class="wrap art-layout">`, les identifiants `newsletter`, `news`, `msg`, `commentaires`, `comment`, `alire`, et l’ordre des scripts en bas de page :
`images`, `articles`, `stats`, `article`, `search`, `menu`, `track`, `profil`, `lecteurs`, `mes`.

## 7. Images

- Format `.webp`, largeur maximale 1600 px, idéalement moins de 250 Ko.
- Nom clair, en minuscules, sans accent ni espace : `ceg-ntsou-vue-ensemble.webp`.
- Indiquer `width`, `height` et `alt`.
- Indiquer l’auteur sous la photo. Exemple : « CEG de Ntsou. Photo prise par Mpouck Jho Chadrack ».
- Le style impose le format 3/2 aux images d’article. Pour une photo panoramique ou d’un autre format à ne pas déformer, ajouter `style="aspect-ratio:auto"`.
- Ne publier une photo de personnes, surtout d’élèves, qu’avec l’accord nécessaire.

## 8. Publier un nouvel article : liste complète

- [ ] **Page** : créer `articles/mon-titre.html` à partir du modèle. Changer le titre de l’onglet, la description, l’adresse `canonical`, les balises `og:`, le bloc `application/ld+json`, la catégorie, la date et le contenu.
- [ ] **Images** : les ajouter dans `img/`.
- [ ] **`js/articles.js`, liste** : ajouter **en tête** de `articles` :

```js
["Titre exact","Résumé en une phrase.","mots clés pour la recherche"],
```

- [ ] **`js/articles.js`, fiche** : ajouter dans `window.DEMO` :

```js
"Titre exact":{cat:"Société",img:"/img/mon-image.webp",url:"articles/mon-titre.html"},
```

**Cette fiche est obligatoire** : la recherche, les catégories et « À lire aussi » en dépendent.

- [ ] **Menu** : si l’article ouvre une nouvelle catégorie, l’ajouter dans `js/menu.js`. Le pied de page ne change pas.
- [ ] **`index.html`** : ajouter la carte en premier et **retirer la plus ancienne** (rester à 4).
- [ ] **`pages/blog.html`** : ajouter la carte (ici, tous les articles restent).
- [ ] **`sitemap.xml`** et **`llms.txt`** : ajouter l’adresse.
- [ ] **`sw.js`** : ajouter la page et l’image principale à `FILES`, puis augmenter le numéro (`mpouck-v80` devient `mpouck-v81`).

## 9. Modifier le code sans rien casser

- Les fichiers JavaScript sont en grande partie **compressés sur une ligne**. Remplacer uniquement le passage concerné, ne jamais réécrire un fichier entier.
- « Le pouvoir des bonnes habitudes » est **écrit en dur** dans `stats.js`, `article.js`, `search.js`, `blog.js` et `dashboard.js`. Ne pas renommer ni supprimer cet article sans adapter ces fichiers.
- Ne jamais supposer que le premier article de la liste est « Les bonnes habitudes » : cette erreur avait mis les vues à zéro.
- Ne pas toucher à `js/lecteurs.js` ni à `Base/` sans vérifier l’abonnement et les commentaires.
- Partir de la **dernière version** du projet et conserver la précédente en sauvegarde.

## 10. Contrôle avant mise en ligne

- [ ] `python3 outils/verifier.py` répond « Tout est conforme. »
- [ ] Accueil : 4 cartes identiques, chaque bouton ouvre le bon article.
- [ ] « À la une » : vues et commentaires affichés.
- [ ] Chaque article : sommaire visible sur téléphone et sur grand écran.
- [ ] Colonne de droite complète.
- [ ] Images nettes, non déformées, avec leur crédit.
- [ ] Recherche, partage, lettre d’information et commentaires testés.
- [ ] Aucun fichier manquant.

## 11. Automatismes à ne pas retirer

- **Catégories de l’accueil** : toujours **8**, sur 4 colonnes (Style de vie, Voyage, Technologie, Travail, Littérature, Éducation, Culture, Santé). **Ne jamais en ajouter une à l’accueil.** Leurs compteurs sont automatiques.
- **Nouvelle catégorie** (exemple : Société) : il suffit de la mettre dans la fiche de l’article. Elle apparaît sur la page Blog, ouverte par « Tout voir », avec toutes les autres.
- **Recherche** : elle ouvre la page indiquée dans la fiche.
- **Contrôle** : avant chaque mise en ligne, exécuter `python3 outils/verifier.py`. Il doit répondre « Tout est conforme. » Sur téléphone, demander à l’assistant de le lancer.

## Notes et commentaires écrits dans les pages (référencement)

- `outils/referencement.py` copie la note moyenne et les commentaires publiés dans chaque article (texte visible et JSON-LD).
- `.github/workflows/referencement.yml` le lance toutes les 6 heures. Après avoir masqué ou supprimé un commentaire : onglet **Actions** de GitHub, puis **Run workflow**.
- Ne pas modifier à la main ce qui est entre `<!--ref:...-->` et `<!--/ref:...-->`.
- Avant de modifier un article, repartir de la version actuelle du dépôt GitHub : les pages changent toutes seules.
- Ne pas ajouter les adresses e-mail, ni d’étoiles « produit » dans les données structurées.

## Annonce des articles aux abonnés

- `.github/workflows/annonces.yml` lance `outils/annoncer.py` quand un fichier de `articles/` change, et une fois par jour.
- Un article n’est envoyé qu’une fois (table `annonces`). Base : `Base/12-annonces.sql`.
- Secrets GitHub : `GMAIL_ADRESSE`, `GMAIL_MOT_DE_PASSE`, `SUPABASE_CLE_SECRETE`. Ne jamais les écrire dans un fichier.
- Essai sans toucher aux abonnés : **Actions**, ce workflow, **Run workflow**, case « Essai » cochée.
- Désabonnement : `pages/desabonnement.html`.

## Statistiques détaillées (administration)

- Onglet « Analyse » de `admin.html` : `js/analyse.js`, styles dans `css/admin.css`.
- Base : `Base/14-statistiques-detaillees.sql`, à exécuter une fois dans Supabase.
- Toucher un titre ouvre la fiche de l’article.

## 12. Tenir ce guide à jour

Toute nouvelle règle de design ou de structure est ajoutée ici dans la même version que la modification.
- Recherches sur le site : `Base/15-recherches.sql`, à exécuter une fois dans Supabase.

## Sources et définitions dans les articles

- Chaque source a un lien cliquable ; les sources issues des réseaux sociaux renvoient toujours à la publication citée.
- Les termes importants renvoient à une définition sur un site de référence (classe `def`), à la première occurrence.
- Mettre en gras (`<strong>`) les mots et les faits importants, à leur première occurrence.
- Ne jamais inventer une adresse : vérifier chaque lien avant publication.
- **Liens externes obligatoires** : tout article contient au moins 2 liens vers des sites faisant autorité (institutions, universités, organisations internationales, médias reconnus).
- **Mots importants** : les mettre en valeur (`<strong>`) et les relier, à leur première occurrence, à une page d’un autre site fiable qui les définit ou traite du même thème.
- **Changement de titre** : les compteurs sont rattachés au titre. Avant de publier un nouveau titre, exécuter `renommer_article` (`Base/16-renommer-article.sql`).

### Liens dans les articles (obligatoire)

Chaque article contient, dans son texte et ses sources :

- **au moins 10 liens internes** (vers d’autres articles, catégories ou pages du site) ;
- **au moins 10 liens externes** : des sources, ou des mots importants reliés à des pages pertinentes.

Les liens du menu, de la colonne de droite et du pied de page ne comptent pas. Chaque lien doit être vérifié, en rapport avec le passage, et mener à une page qui existe. Ne pas répéter la même adresse pour atteindre le chiffre.

## Audit dans l’administration

- Onglet « Audit » de `admin.html` (`js/audit.js`) : contrôle les pages en ligne. Une nouvelle page hors `js/articles.js` doit être ajoutée à la liste `PAGES`.

## Pages de cours

- `pages/education.html` : une carte par cours ; un cours pas encore rédigé porte « Bientôt disponible » (sans lien). Quatre par ligne sur ordinateur. Chaque leçon a sa page `lecon/cours-nom.html`.
- Fil d’Ariane obligatoire sous l’en-tête.
- Le mouvement des couleurs des cartes est à conserver. L’animer avec `transform` seulement.
- Quand il y aura plusieurs cours : 4 par ligne sur PC, panneau blanc alterné gauche/droite.
- Bouton `.edu-btn` : modèle à vague, points, livre et flèche, aux verts du site.
- Pourcentage réel : part des sections `<section>` de la leçon déjà parcourues (mémorisée sur l’appareil, 100 % = terminé).


## Format des dates affichées

janv., févr., sept., oct., nov., déc. sont abrégés ; mars, avril, mai, juin, juillet et août restent entiers. Exemple : 1er janv. 2027. L'attribut datetime reste au format AAAA-MM-JJ.

## Règles SEO à respecter pour chaque nouvelle page

- Métadescription : unique, entre 120 et 160 caractères espaces compris (environ 20 à 25 mots). Reprendre le même texte dans og:description.
- Un seul H1 par page. Les notions et les titres des exercices sont en H2.
- Pied de page : le nom du blog n'est pas un titre (<p class="pied-nom">).
- Exercices : écrire les cartes (titre en H2) directement dans .exo-liste, dans le même ordre que window.EXERCICES. Le titre de la fenêtre est un <p class="at-titre">.
- Chaque leçon : données structurées LearningResource (nom, description, notions enseignées, auteur, date de mise à jour).

## Images de partage

Créées automatiquement par outils/images_partage.py (GitHub Actions « Images de partage »). Texte facultatif : <meta name="partage:texte" content="Question|Invitation">.

## Images et Google

Une image publiée garde le même nom et la même adresse. outils/sitemap_images.py signale les images de chaque page dans sitemap.xml (lancé par GitHub Actions).

- **Partager** : chaque page de cours affiche les boutons de partage à la fin du cours. Ajouter `<script src="../js/partage.js"></script>` avant `</main>`.
- **Liens des cours** : à la fin du cours, deux boutons « Continuer sur le blog » (liens internes) et « Pour aller plus loin » (liens externes), qui ouvrent une boîte de dialogue (bloc `liens-cours`).

## Comptes lecteurs

- `js/compte.js` (chargé par `js/menu.js`) : bouton « Inscription », cercle de profil, historique. Pages `pages/inscription.html` et `pages/profil.html`.
- Base : `Base/17-comptes.sql`.
- Inscriptions ouvertes (`OUVERT=true` dans `js/compte.js`) depuis le 1er janvier 2027, après vérification de `Base/17` et `Base/19`.

- **Cours** : mêmes règles de liens que les articles (10 liens internes et 10 externes au moins, dans le texte et les sources) ; **chaque source a un lien**, sans exception.
- **Exemples d’un cours** : carte blanche `.exm`, crochet de couleur en haut à droite (rose, bleu, violet, orange à tour de rôle), sans aplat ni icône. « À retenir » et « Remarque » gardent l’encadré gris.

## Phrases d’exemple suivies d’une explication

Dans les cartes d’exemple des leçons, la phrase étudiée porte la classe `phr` (gras, plus foncée). L’explication placée dessous reste en texte normal.

**Visages des votants** (Base/20-visages.sql) : sur les cartes, 3 images au plus, sans « +n », remplacent le nombre de votes ; le nombre exact se lit dans l’article, après un clic sur la note, avec 3 images puis « +n » juste en dessous. Photo du compte, sinon image de `img/visages/`.
