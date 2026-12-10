# portfoliomm — portfolio Matthieu Laurent Lecointre

Le site se trouve dans [`matthieu-editable-creative-portfolio/`](./matthieu-editable-creative-portfolio)
(application TanStack Start avec SSR, éditable depuis le navigateur).

**Déploiement Cloudflare :** tout est configuré à la racine par
[`wrangler.jsonc`](./wrangler.jsonc) (Worker `portfoliomattmez` +
`https://portfolio.lemondeaime.com`). Depuis la racine :

```sh
npx wrangler deploy
```

La commande compile le projet puis publie le Worker et ses assets.
Détail des réglages et dépannage : voir le README du projet.
