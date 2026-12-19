# tryzx.dev

```bash
npm install
cp .env.example .env.local
npm run dev
```

- **Contenu et projets** : `config.ts`.
- **Secrets** : `.env.local` (ou variables de l'hébergeur), jamais dans le code.
- **B3TA** : aucun endpoint n'est supposé. Renseignez `DISCORD_PRESENCE_URL`. Format attendu
  `{ "username", "avatar", "status": "online|idle|dnd|offline", "activity", "game" }`
  (éventuellement sous `data`). Sinon, adaptez `presence()` dans `app/api/[s]/route.ts`.
- **YouTube** : activez « YouTube Data API v3 » dans Google Cloud et renseignez `YOUTUBE_API_KEY`.

## Déploiement sur Cloudflare Workers (pas un site statique « Pages »)

```bash
npx wrangler login
npm run preview   # test local ; variables lues dans .dev.vars
npm run deploy
npx wrangler secret put YOUTUBE_API_KEY   # idem pour chaque variable de .env.example utilisée
```

- Depuis GitHub (Workers Builds) : commande de build `npx opennextjs-cloudflare build`, commande de déploiement `npx opennextjs-cloudflare deploy`.
- Domaine : Workers & Pages → tryzx → Settings → Domains & Routes → Add → Custom domain → `tryzx.dev`.
- Ajoutez `GITHUB_TOKEN` : sans jeton, la limite de l'API GitHub est partagée par adresse IP et vite atteinte.
