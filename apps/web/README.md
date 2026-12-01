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
