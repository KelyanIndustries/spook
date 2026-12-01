# apps/web

The Spook PWA: Expo, Expo Router and TypeScript.

See [ADR-0004](../../docs/adr/0004-frontend-expo-router-pwa-first.md),
[ADR-0012](../../docs/adr/0012-i18n-fr-nl-en.md) and
[ADR-0016](../../docs/adr/0016-user-accounts-and-privacy.md).

## Run it

```sh
pnpm --filter @spook/web dev      # dev server, opens the web version
pnpm --filter @spook/web build    # static web build in dist/
npx serve apps/web/dist -s        # serve the build, as a SPA
```

The service worker only runs on `localhost` or over HTTPS.

## Map

`src/components/map/MapView` has two versions behind the same props:

- `MapView.web.tsx` uses maplibre-gl. Its worker file is copied to
  `public/` by `scripts/copy-maplibre-worker.mjs` before `dev` and `build`.
- `MapView.tsx` uses @maplibre/maplibre-react-native. It needs a
  development build, it does not run in Expo Go.

Tiles come from [OpenFreeMap](https://openfreemap.org), no API key needed.

## API

`src/api/client.ts` is Hono's typed client: routes and responses come from
the type exported by `apps/api` ([ADR-0005](../../docs/adr/0005-api-framework-hono.md)).

The API URL is `EXPO_PUBLIC_API_URL`, `/api` when unset (production, behind
Caddy). For dev, copy `.env.example` to `.env`, and add the app origin to
`CORS_ORIGINS` on the API side. The value is read at build time.
