# AIME WEDDING

L’accueil présente les collections et des services de création et d’accompagnement sur mesure. Le menu donne accès aux collections, outils et profils prestataires. Les pages de collection présentent des inspirations et un exemple fictif ; le formulaire prépare une demande par e-mail, à envoyer par le visiteur.

## Ancien éditeur de portfolio

L’éditeur historique reste présent sur les anciennes pages de projet, mais son bouton a été retiré de l’accueil AIME WEDDING. Les instructions suivantes concernent ces pages historiques :

1. Ouvrir une ancienne page de projet et sélectionner **Modifier**.
2. Cliquer sur les textes pour les corriger. Dans la page d’un projet, éditer le
   client, le rôle, la description, le défi, la démarche, le résultat et les
   contenus médias.
3. Téléverser une image ou coller une URL ; renseigner les textes alternatifs.
   Les images importées sont redimensionnées à 1 600 px maximum et compressées
   en WebP si le navigateur le permet. Dans le cloud, elles sont envoyées dans
   Supabase Storage ; sans bucket opérationnel, un repli compressé dans le
   contenu affiche un avertissement.
4. Ajouter des vidéos YouTube, Vimeo ou MP4/WebM. Les intégrations non prises en
   charge restent accessibles par un lien de repli.
5. Utiliser **Aperçu** pour voir le brouillon comme un visiteur, **Annuler la
   dernière action** / **Rétablir la dernière action** pour parcourir jusqu’aux
   50 actions récentes, puis **Enregistrer** ou **Annuler**. Les changements
   non enregistrés déclenchent aussi une confirmation à la fermeture de la page.
6. Les commandes **Sauvegarder** et **Restaurer** exportent ou importent une
   copie JSON.

Les URL de projet utilisent des slugs lisibles et stables. Changer le titre ne
change pas automatiquement l’URL déjà publiée.

## Stockage et repli

| Situation                            | Où le contenu est enregistré | Portée                                                            |
| ------------------------------------ | ---------------------------- | ----------------------------------------------------------------- |
| Supabase configuré et disponible     | Ligne `portfolio` (id `1`)   | Partagé entre appareils                                           |
| Supabase configuré mais indisponible | Copie locale de secours      | Ce navigateur seulement ; aucune publication cloud n’est affirmée |
| Supabase non configuré               | `localStorage`               | Ce navigateur seulement ; le site public n’est pas modifié        |

L’interface affiche l’état local/cloud et un avertissement si la sauvegarde
partagée échoue. Les données en mode local ne sont pas protégées par une
connexion : c’est un mode de prévisualisation/édition propre au navigateur, pas
un CMS sécurisé pour publier.

## Configuration Supabase et Google OAuth

Le code ne prétend pas que Google OAuth ou le stockage cloud sont actifs avant
que la configuration ci-dessous soit terminée. Ne jamais mettre la clé
`SUPABASE_SERVICE_ROLE_KEY` dans une variable `VITE_*`, dans Git ou dans le
navigateur.

### Variables d’environnement

Configurer les variables publiques du build et les secrets runtime du Worker :

| Variable                        | Usage                                                                      |
| ------------------------------- | -------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | URL publique du projet Supabase                                            |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clé publishable/anon, utilisée par le navigateur                           |
| `SUPABASE_URL`                  | URL côté Worker et validation de session                                   |
| `SUPABASE_PUBLISHABLE_KEY`      | Clé publishable côté Worker                                                |
| `SUPABASE_SERVICE_ROLE_KEY`     | Secret runtime uniquement ; validation du propriétaire et écriture serveur |
| `VITE_SUPABASE_STORAGE_BUCKET`  | Nom public du bucket média ; défaut : `portfolio-media`                    |
| `VITE_SITE_URL`                 | Origine canonique ; défaut : `https://portfolio.lemondeaime.com`           |

Ajouter les trois variables `SUPABASE_*` côté Worker dans les paramètres Secrets
et les deux variables `VITE_SUPABASE_*` au build. Les valeurs sensibles doivent
être créées dans les paramètres Lovable/Cloudflare, jamais partagées dans le
chat ou stockées dans le dépôt.

### Fournisseur Google

1. Dans Supabase, ouvrir **Authentication → Providers → Google**, activer le
   fournisseur et renseigner l’identifiant et le secret OAuth de Google.
2. Dans Google Cloud Console, autoriser le callback Supabase :
   `https://pgmggmdsiwqcsqzrlwlo.supabase.co/auth/v1/callback`.
3. Dans **Authentication → URL Configuration**, définir le site URL à
   `https://portfolio.lemondeaime.com` et ajouter à la liste des redirections :
   - `https://portfolio.lemondeaime.com/connexion`
   - `https://portfolio.lemondeaime.com/mot-de-passe`
   - `http://localhost:5173/connexion` et `http://localhost:5173/mot-de-passe`
     pour le développement local.
4. L’écran `/connexion` ne conserve qu’une session Google correspondant à
   `matthieu.lecointre@gmail.com`. `/mot-de-passe` envoie un lien au compte
   propriétaire et permet de choisir un nouveau mot de passe. Configurez le
   fournisseur Email/Password et l’envoi e-mail/SMTP Supabase, puis autorisez
   ces redirections pour activer le parcours de récupération et la connexion de
   secours avec mot de passe.

L’adresse est contrôlée dans l’interface et à nouveau dans la fonction de
sauvegarde serveur. Les écritures de l’application passent par le Worker avec
la clé service-role conservée côté serveur.

### Blocage RLS à lever avant la publication cloud

**La restriction propriétaire n’est pas encore complète au niveau de la base.**
La migration fournie par le projet autorise actuellement toute session
`authenticated` à modifier la ligne lorsque `owner_id IS NULL`. Un appel direct
à l’API REST Supabase pourrait contourner les contrôles de l’interface et le
Worker. Les instructions Lovable interdisent de modifier les migrations ou
schémas depuis ce dépôt ; aucune modification RLS n’a donc été appliquée ici.

Avant d’activer la sauvegarde cloud en production, remplacer cette policy dans
le gestionnaire de schéma/SQL de Lovable par une policy qui vérifie aussi
l’adresse du JWT. Exemple à faire appliquer côté base (ne pas ajouter au dépôt
comme migration) :

```sql
drop policy if exists "owner update" on public.portfolio;
create policy "owner update" on public.portfolio
for update to authenticated
using (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'matthieu.lecointre@gmail.com'
  and (owner_id is null or owner_id = (select auth.uid()))
)
with check (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'matthieu.lecointre@gmail.com'
  and owner_id = (select auth.uid())
);
```

Ne considérer le propriétaire réellement protégé qu’après vérification de cette
policy et d’un test de refus d’écriture depuis un autre compte authentifié.

### Supabase Storage pour les images

Pour partager des images sans stocker de grosses chaînes base64 dans la ligne :

1. Créer un bucket **public** nommé `portfolio-media` (ou donner son nom dans
   `VITE_SUPABASE_STORAGE_BUCKET`).
2. Ajouter une policy `INSERT` sur `storage.objects` limitée au bucket et à
   l’adresse propriétaire. Le code range les objets sous le dossier de l’UID.
   Exemple indicatif, à appliquer dans le tableau de bord Supabase :

```sql
create policy "portfolio owner uploads"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio-media'
  and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'matthieu.lecointre@gmail.com'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
```

La lecture est publique parce que le bucket est public. Le retrait d’une image
retire sa référence du contenu mais ne supprime pas automatiquement l’objet
Storage ; faire le ménage dans le tableau de bord après vérification des usages.
Si le bucket est absent ou refuse l’upload, l’éditeur utilise une image optimisée
intégrée au JSON et l’indique explicitement.

## Espace mariage

La route `/mariage` ouvre un espace dédié pour préparer le jour J : prénoms,
date, lieu, format et heure de cérémonie, puis une timeline de la mise en beauté
aux derniers départs. La cérémonie reste le point fixe ; les durées et les
moments sélectionnés recalculent automatiquement le début et la suite de la
journée. La trame propose aussi les temps forts habituels — arrivée des invités,
vœux, félicitations, photos, cocktail, dîner, discours, dessert, première danse
et soirée — ainsi que des options à ajouter, comme le first look, une tradition
ou une collation tardive. Les moments peuvent être renommés, réordonnés, retirés
ou complétés.

Chaque moment de la timeline dispose d’une option « Visible sur le mini-site »
et d’un espace « Organisation privée ». L’aperçu en mode édition permet aussi
de les modifier. Les sections infos pratiques et menu comportent un texte public
et des notes privées. Ces notes et les moments masqués ne sont pas inclus dans
le HTML destiné aux invités. Les sauvegardes JSON, en revanche, contiennent les
notes privées : elles ne doivent pas être partagées avec les invités. Le stockage
local n’est pas chiffré et ne protège pas contre les autres utilisateurs de l’appareil.

L’onglet **Faire-part** permet de personnaliser le texte et de télécharger un
fichier HTML imprimable au format A5, ou à enregistrer en PDF via le navigateur.
Il reprend les informations et l’ambiance du mini-site, sans les notes privées.

La timeline et le brouillon du mini-site sont enregistrés dans `localStorage`
sur l’appareil utilisé : rien n’est envoyé au cloud ni publié dans le portfolio.
La page permet d’imprimer le déroulé, d’importer/exporter les configurations
JSON et est exclue de l’indexation des moteurs de recherche.

### Mini-site d’invitation et bibliothèque média

Le panneau **Mini-site RSVP** réutilise les prénoms, la date, le lieu et la
timeline. Il propose un texte d’accueil, trois ambiances, un premier écran dans une tablette éditable sur place,
une bibliothèque filtrable et la sélection d’une couverture et de huit médias
maximum pour la galerie. La bibliothèque regroupe **34 images** de
`MINISITEWEDDING`, `vow` et `WEDDINGCITY`, ainsi que **3 vidéos** de mariage
issues de `byaime-one-page`. Les médias sont copiés dans
`public/wedding-media/` pour fonctionner sans accès réseau à GitHub ; chaque
fiche conserve son dépôt, son chemin et le commit source. Un média personnalisé
peut aussi être ajouté par URL HTTPS directe.

**Télécharger le mini-site** produit une page HTML à héberger. Les photos et
vidéos référencent les copies servies par le portfolio (y compris le fond de la tablette) à l’origine définie par
`VITE_SITE_URL` ; le fichier HTML ne les embarque pas. Si l’invitation est
hébergée ailleurs, il faudra conserver cet accès ou copier les médias. Sans
backend, le RSVP prépare un e-mail et ne stocke ni ne centralise les réponses.
Le projet JSON permet de transférer le brouillon d’un navigateur à un autre.

## SEO, navigation et accessibilité

- Chaque projet dispose de balises canonical, description, Open Graph et Twitter
  adaptées à son contenu publié ; la page d’accueil possède ses propres
  métadonnées.
- `/sitemap.xml` est généré à partir des slugs publiés ; `robots.txt` le déclare
  et écarte les pages de connexion/récupération.
- Navigation mobile, filtre de catégorie, liens contact, lien de saut au contenu,
  textes alternatifs éditables et états accessibles des commandes.
- Les aperçus web utilisent une URL HTTP(S) validée, un iframe isolé et un lien
  d’ouverture en secours. Certains sites interdisent l’intégration ; le
  portfolio ne contourne pas leur politique.

## Développement, tests et publication

Le dépôt possède un `package-lock.json` (npm) et un `bun.lock` (Bun). Pour des
installations npm reproductibles, utiliser `npm ci` :

```sh
cd matthieu-editable-creative-portfolio
npm ci --legacy-peer-deps
npm run dev
npm run test              # tests unitaires et composants (Vitest)
npm run typecheck         # TypeScript
npm run lint:portfolio    # lint des fichiers concernés par l’éditeur
npm run build             # build SSR Cloudflare
npx playwright install chromium
npm run test:e2e          # smoke tests navigateur (Playwright)
npm run test:publish      # unité, types, lint ciblé, build et navigateur
```

Les tests navigateur utilisent Chromium ; ils sont aussi exécutés dans le
workflow GitHub Actions. Pour vérifier un build local avec les variables de
production, configurer d’abord les variables runtime et le bucket. Les tests
n’effectuent aucun appel OAuth ni écriture sur le projet Supabase réel.

## Déploiement Cloudflare

L’application est SSR (TanStack Start + Nitro), pas un export HTML statique.
La configuration de déploiement se trouve dans `wrangler.jsonc` à la racine du
dépôt : le Worker `portfoliomattmez` sert le domaine
`https://portfolio.lemondeaime.com`, et les assets de build sont dans
`.output/public`.

Depuis la racine du dépôt :

```sh
npm ci --legacy-peer-deps --prefix matthieu-editable-creative-portfolio
npm run build --prefix matthieu-editable-creative-portfolio
npx wrangler deploy
```

Ou depuis le dossier de l’application :

```sh
npm run deploy
```

Garder le nom du Worker `portfoliomattmez` et le binding d’assets défini dans
`wrangler.jsonc`. Les fichiers de build sont ignorés par Git.

### Choisir une collection mariage

Les cartes ouvrent une page dédiée avec aperçu invité fictif, demande de devis et accès à l’atelier. Dans l’atelier, la collection est présélectionnée mais n’est appliquée qu’après confirmation. Un projet déjà enregistré peut être repris sans changement ; choisir un autre style remplace les réglages visuels tout en conservant les contenus, médias, programme et notes. La sauvegarde reste locale au navigateur.

### Création libre et demande de devis

La quatrième carte présente la collection Minimaliste, personnalisable comme les autres. La présentation sur mesure se trouve en dessous des collections. Le formulaire prépare un e-mail à l’adresse de contact configurée dans les données du site ; il ne transmet ni ne stocke automatiquement la demande. Le visiteur doit ouvrir sa messagerie et envoyer lui-même son message.

### Profils prestataires

Depuis les cartes de l’accueil, quatorze exemples fictifs partagent un modèle adapté à chaque métier. Ces profils et coordonnées sont fictifs et doivent être remplacés avant diffusion ; l’adresse d’exemple n’est pas présentée comme un contact utilisable. Chaque carte ouvre une vue publique d’abord ; le bouton de modification permet d’éditer les textes sur place et de remplacer les images directement depuis l’appareil (JPG, PNG ou WebP, 10 Mo maximum, réduites et converties en JPEG dans le navigateur). Les champs « + » sont des notes de travail simples, avec des indications adaptées au métier ; ce n’est pas encore un outil complet de gestion d’événements.

Chaque métier conserve un brouillon local distinct, sans chiffrement ni synchronisation. L’ancien brouillon traiteur est conservé. Le stockage local étant limité, une erreur est affichée s’il est plein : télécharger une copie du projet pour conserver les dernières modifications. Ne pas y inscrire de données sensibles, notamment des allergies identifiantes. Le JSON contient les notes privées : ne pas le transmettre aux visiteurs. Le HTML public les exclut, incorpore les images ajoutées depuis l’appareil et référence les images d’exemple à leur adresse d’origine ; sa mise en ligne est manuelle. Aucune publication, collecte de demandes ou authentification n’est incluse.

### Services et outils de mariage

Les cartes « outils » présentent des pistes d’accompagnement à configurer au cas par cas : orchestration, expérience invités et module sur mesure. Une simulation locale permet de tester les dépendances ; une prestation complète reste à définir sur mesure. Chaque carte conduit au formulaire avec le sujet prérempli ; aucun e-mail n’est envoyé automatiquement.

### Visuels d’inspiration

Les visuels fournis sont disponibles dans la bibliothèque du mini-site (couverture ou galerie) et, en mode « Modifier », pour chaque image d’un profil prestataire. Les sélections sont enregistrées dans le brouillon local sans remplacer les projets existants. Ce sont des images d’exemple : vérifiez les droits et leur pertinence avant diffusion. Les images de la bibliothèque restent hébergées par ce site et sont référencées par URL dans les exports HTML ; l’export ne les embarque pas.

### Modules des vitrines prestataires

Chaque métier possède une section adaptée (galerie, films, playlist, catalogue ou fiches), avec titre et présentation éditables, ajout, suppression et réorganisation d’éléments. Chaque métier propose aussi deux champs publics spécifiques : par exemple style et livrables pour le photographe, formation et répertoire pour le musicien, ou capacité et équipements pour le lieu. Ne jamais y saisir de données privées. Les images des galeries et catalogues peuvent être choisies dans la bibliothèque, liées par URL HTTPS ou importées depuis l’appareil et décrites par un texte alternatif. Les images importées sont réduites, intégrées au projet et au HTML public ; elles occupent une place limitée dans le navigateur. Si l’enregistrement échoue, exporter le projet ou réduire les images. Les notes restent uniquement dans le JSON privé. Les autres médias restent référencés par URL : l’hébergement et les droits sont à vérifier. Les films acceptent un lien WebVTT de sous-titres français et les films et audios peuvent inclure une transcription rédigée ; vérifier ces contenus, leur langue et leur accessibilité avant diffusion.

Les cinq démonstrations de modules ont chacune une page et un brouillon local exportable/importable. On peut copier explicitement un module vers une vitrine compatible après confirmation ; cette opération remplace le module de la vitrine mais conserve les autres champs et notes. Il n’y a pas de synchronisation continue : actualiser une vitrine déjà ouverte après la copie.

Le déroulé Jour J indépendant accepte des étapes simultanées, des marges et des dépendances au début ou à la fin d’une étape antérieure ; les horaires liés se recalculent. Il reste une simulation locale à vérifier avec les intervenants, sans partage ni synchronisation avec l’atelier mariage. Une copie JSON peut être exportée et importée. Aucune publication ni collecte automatique n’est prévue.
