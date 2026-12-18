WYRZAK — OPTIMISATION VITESSE / SEO / MOBILE / IMAGE DE PARTAGE
================================================================

Ce dossier est le site complet, prêt à déployer (structure à plat, comme votre archive).
Remplacez le contenu du projet par ces fichiers puis redéployez sur Vercel.

CE QUI A ÉTÉ CORRIGÉ
--------------------
SEO
- robots.txt : "Disallow: /" bloquait TOUT le site pour Google (c'est la cause du score SEO 66).
  Il autorise maintenant l'indexation et déclare le sitemap.
- sitemap.xml ajouté (7 pages).
- Chaque page : <title> et meta description uniques, balise canonical, meta robots,
  données structurées JSON-LD (Organization + WebSite sur l'accueil, Article + fil d'Ariane sur
  l'article, CollectionPage sur les rubriques).
- Liens internes en URLs propres (/builds au lieu de builds.html) : plus de redirection 308.
- Un seul <h1> par page (l'article en avait deux, dont un masqué).

IMAGE DE PARTAGE (Facebook, WhatsApp, LinkedIn, X, Discord, iMessage...)
- og-image.jpg (1200x630) pour le site + og-1000-gaming-pc-build-1440p.jpg pour l'article.
- Balises Open Graph + Twitter Card (summary_large_image) sur toutes les pages.
- Favicon, apple-touch-icon, icônes 192/512 et manifest.webmanifest (ajout à l'écran d'accueil).

VITESSE
- Logo : 591 Ko (PNG) -> 20 Ko (WebP).
- Polices Google Fonts (requête bloquante vers 2 domaines) -> polices auto-hébergées (/fonts) + preload.
- CSS + JS minifiés et fusionnés (app.min.css / app.min.js), cache 1 an avec numéro de version.
- Vignettes "Trending now" : 7 images de 100 Ko chargées pour des ronds de 66 px -> miniatures de 200 px (~6 Ko).
- Images d'articles responsives (640 / 960 / 1280 px via srcset) ; l'image de l'article est prioritaire.
- Vidéo du hero : plus de téléchargement de 1,2 Mo au chargement. Elle ne démarre qu'après le "load",
  sur grand écran et bonne connexion. Jamais sur mobile / économie de données / mouvement réduit.
- Bande "Featured games" : les 17 images viennent maintenant du dossier local (plus de requêtes vers
  pwngames.com), en lazy-loading. Défilement automatique mis en pause quand le hero n'est pas visible.
- Affiche du hero allégée sur mobile (hero-video-poster-m.webp) et effets de flou (backdrop-filter) retirés sur mobile.
- vercel.json : les règles de cache visaient /css/ et /js/ (dossiers qui n'existent pas) -> corrigées.

MOBILE-FIRST
- BUG corrigé : la section "Trending now" mesurait 1280 px de large et faisait déborder TOUTE la page
  horizontalement sur téléphone (la page se dézoomait / défilait de côté).
- Cibles tactiles >= 44 px (menu, liens du pied de page, boutons).
- Bandeau cookies plus compact (il couvrait ~40 % du premier écran).
- Contraste du texte du hero renforcé, voile plus lisible sur mobile.
- Thème : le site est sombre par défaut (charte Matrix Green). Des règles contradictoires "OS clair"
  produisaient un fond clair avec du texte clair (illisible) : supprimées. Le bouton soleil/lune fonctionne
  dès le 1er clic.

MESURES (Lighthouse local, mobile, avant -> après)
- Performances 74 -> 96 | Accessibilité 96 -> 100 | Bonnes pratiques 96 -> 100 | SEO 66 -> 100
- LCP 11,1 s -> 2,7 s | poids de la page 3,3 Mo -> 1,0 Mo | décalage de mise en page (CLS) 0,03 -> 0
- Bureau : 100 / 100 / 100 / 100.
Les scores PageSpeed en ligne varient (serveur, réseau) : relancez-le après le déploiement.

APRÈS LE DÉPLOIEMENT
1. Google Search Console : ajoutez https://wyrzak.vercel.app puis "Sitemaps" -> sitemap.xml.
2. Testez l'aperçu de partage (les réseaux gardent l'ancienne image en cache) :
   - Facebook : https://developers.facebook.com/tools/debug/  (bouton "Scrape Again")
   - LinkedIn : https://www.linkedin.com/post-inspector/
   - X / WhatsApp : collez simplement le lien dans un nouveau message.
3. Nom de domaine personnalisé ? Remplacez https://wyrzak.vercel.app dans les .html, sitemap.xml et robots.txt :
   grep -rl "wyrzak.vercel.app" . | xargs sed -i 's#https://wyrzak.vercel.app#https://VOTRE-DOMAINE#g'

MODIFIER LE CODE
- Éditez charte.css, style.css ou main.js (sources lisibles), puis lancez : sh build.sh
  (Node.js requis) pour régénérer app.min.css / app.min.js et mettre à jour le numéro de version.
- logo-wyrzak.png n'est plus utilisé par le site (remplacé par logo-wyrzak.webp) ; vous pouvez le supprimer.

MENU MOBILE (SANDWICH)
- En dessous de 981 px, le menu est remplacé par un bouton "sandwich" (en haut à gauche) ; le logo se centre,
  recherche et thème restent à droite. Le menu s'ouvre en panneau superposé (aucun décalage de la page : CLS 0)
  avec un voile sombre, et la page ne défile plus derrière.
- Il se ferme : au 2e clic sur le bouton (qui devient une croix), avec Échap (le focus revient au bouton),
  en cliquant hors du menu, sur un lien, sur la loupe, ou en repassant en largeur bureau.
- Accessibilité : <button> avec aria-expanded / aria-controls / libellé "Open menu" / "Close menu",
  liens de 56 px de haut, page active marquée (aria-current), prefers-reduced-motion respecté.
- Sans JavaScript : le menu reste affiché en ligne comme avant (balise <noscript>).
- Sources : style.css (bloc "v7") et main.js (fin du fichier) ; build.sh a été relancé.

NOTE
- Les 6 liens d'articles en href="#" (et les liens légaux du pied de page) n'ont pas encore de page :
  pensez à créer ces pages pour le SEO (chaque article = une URL indexable).
