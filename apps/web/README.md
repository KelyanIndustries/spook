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

## Look

Styles use React Native's `StyleSheet` with the tokens of
`src/theme/tokens.ts`: colours, mode colours, spacing, radii, fonts and
type ([ADR-0020](../../docs/adr/0020-styling-stylesheet-and-tokens.md)).
Take values from there rather than writing a colour or a size in a
component. The font is Overpass, bundled in `assets/fonts/` (SIL Open Font
License, see `OFL.txt`).

## Search

`src/components/search/SearchPanel` is the panel over the map: it calls
`GET /search` while the user types (`src/api/use-search.ts`, 180 ms after
the last key, the previous request cancelled), and shows stops with their
modes and operator, then places and addresses. Arrow keys move through
the results, Enter picks one, Escape clears the box. The picked result is
shown on the map.

## Map

`src/components/map/MapView` has two versions behind the same props:

- `MapView.web.tsx` uses maplibre-gl. Its worker file is copied to
  `public/` by `scripts/copy-maplibre-worker.mjs` before `dev` and `build`.
- `MapView.tsx` uses @maplibre/maplibre-react-native. It needs a
  development build, it does not run in Expo Go.

Tiles come from [OpenFreeMap](https://openfreemap.org), Positron style, no
API key needed. Without WebGL2, the web map shows a message instead and the
rest of the app keeps working.

## API

`src/api/client.ts` is Hono's typed client: routes and responses come from
the type exported by `apps/api` ([ADR-0005](../../docs/adr/0005-api-framework-hono.md)).

The API URL is `EXPO_PUBLIC_API_URL`, `/api` when unset (production, behind
Caddy). For dev, copy `.env.example` to `.env`, and add the app origin to
`CORS_ORIGINS` on the API side. The value is read at build time.
