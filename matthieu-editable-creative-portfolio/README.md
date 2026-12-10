# Portfolio — Matthieu Laurent Lecointre

Portfolio éditable : le design reste celui d'origine, et **tout le contenu
(textes, liens, projets, images) se modifie depuis le site**, sans toucher au
code ni repasser par Lovable.

## Comment modifier le site

1. Ouvrez le site.
2. Cliquez sur **Modifier** en haut à droite (l'icône crayon).
3. Corrigez directement à l'écran :
   - cliquez sur un texte pour le changer ;
   - cliquez sur un projet pour ouvrir sa page de détail (description, galerie) ;
   - **Téléverser** remplace une image depuis l'ordinateur (l'image est
     redimensionnée et compressée automatiquement), **Lien** accepte une URL ;
   - **Ajouter un projet**, **Supprimer**, **↑ ↓** pour réordonner ;
   - les liens LinkedIn / Instagram et l'e-mail se modifient sur place.
4. Cliquez sur **Enregistrer** (barre en bas de l'écran).

La barre d'édition propose aussi **Sauvegarder** (exporte un fichier
`portfolio-sauvegarde.json`) et **Restaurer** (réimporte ce fichier), pratique
avant une grosse modification ou pour transférer le contenu d'un appareil à
l'autre.

## Où est enregistré le contenu ?

L'éditeur choisit automatiquement le bon stockage :

| Situation                                                      | Stockage                     | Qui peut modifier                         |
| -------------------------------------------------------------- | ---------------------------- | ----------------------------------------- |
| Site déployé avec Lovable Cloud (variables Supabase présentes) | Table `portfolio` de la base | Le propriétaire connecté via `/connexion` |
| Site lancé sans Lovable Cloud (local, aperçu, GitHub Pages…)   | Navigateur (`localStorage`)  | Tout le monde, directement                |

Dans le premier cas, l'entrée **Modifier** mène à l'écran de connexion
(`/connexion`) : créez le compte une première fois, puis connectez-vous. Seul ce
compte peut enregistrer en ligne ; les visiteurs voient le portfolio en lecture
seule.

Dans le second cas (mode navigateur), les modifications sont enregistrées dans
le navigateur utilisé. Pour les partager entre appareils, utilisez
**Sauvegarder** puis **Restaurer** sur l'autre appareil, ou connectez Lovable
Cloud pour basculer sur le stockage en base.

> Après publication sur Lovable, pensez à définir les variables
> `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` (gérées automatiquement
> par Lovable Cloud) pour activer l'édition en ligne.

## Développement

```sh
npm install        # ou bun install
npm run dev
npm run test       # tests de l'éditeur et du routage
npm run build
```

## Technique

- TanStack Start + React + TypeScript
- Tailwind CSS (le design vit dans `src/styles.css`, inchangé)
- Supabase / Lovable Cloud pour le stockage en ligne

Fichiers de l'éditeur :

- `src/components/editor/editor-context.tsx` — état du mode édition, brouillon,
  enregistrement, annulation
- `src/components/Editable.tsx` — texte éditable en place
- `src/components/ImageField.tsx` — téléversement / lien d'image
- `src/components/EditorToolbar.tsx` — barre flottante Enregistrer / Annuler /
  Sauvegarder / Restaurer
- `src/components/EditBar.tsx` — entrée « Modifier » dans l'en-tête
- `src/lib/portfolio.ts` — données, valeurs par défaut, stockage, accès

## Déploiement Cloudflare

Le portfolio est une application **SSR** (TanStack Start + Nitro) : ce n'est pas
un site HTML statique, il faut compiler un Worker Cloudflare puis ses assets.

Toute la configuration de déploiement est à la **racine du dépôt**, dans
`wrangler.jsonc` :

| Réglage      | Valeur                                                           |
| ------------ | ---------------------------------------------------------------- |
| Worker       | `portfoliomattmez` (celui qui porte `portfolio.lemondeaime.com`) |
| Build        | `npm install` + `npm run build` dans ce dossier                  |
| Worker (SSR) | `.output/server/index.mjs`                                       |
| Assets       | `.output/public` (binding `ASSETS`)                              |

Le Worker étant déjà empaqueté par Nitro, `no_bundle: true` est indispensable,
tout comme le flag `nodejs_compat` et le nom de Worker existant.

### Déployer

Depuis la racine du dépôt (là où Cloudflare exécute le build) :

```sh
npx wrangler deploy
```

Wrangler lance le build (`build.command`) puis publie le Worker. Pour vérifier
le rendu exact du Worker en local :

```sh
npx wrangler dev
```

Ou, depuis ce dossier, avec tout déjà construit :

```sh
npm run deploy        # vite build && wrangler deploy
```

### Points d'attention

- **Ne pas** mettre `"directory": "."` dans `assets` : wrangler déploierait les
  fichiers du dépôt (package.json, src…) au lieu du site compilé.
- Le nom du Worker doit rester `portfoliomattmez`, sinon le domaine
  `portfolio.lemondeaime.com` continue de pointer sur l'ancien Worker
  (« Hello world ») : le domaine est rattaché au _nom_, pas au dépôt.
- Aucune variable `SUPABASE_*` n'est nécessaire : sans elles, le site
  fonctionne et l'édition s'enregistre dans le navigateur (voir plus haut).
