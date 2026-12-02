---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Front-end: Expo + Expo Router + TypeScript, PWA first

## Context and Problem Statement

Spook is mostly used on a phone, on the move. We want to ship quickly without
going through the app stores, but keep the possibility of native apps later
(push notifications, background location, widgets).

## Decision Drivers

* Mobile first, installable, works on any phone.
* One codebase for web and, later, iOS and Android.
* TypeScript everywhere, types shared with the API.
* A stack many contributors already know.
* An interactive map that performs well.

## Considered Options

* Expo (React Native) with Expo Router, web/PWA first
* Next.js or Vite + React, web only, with Capacitor later
* SvelteKit PWA
* Flutter

## Decision Outcome

Chosen option: Expo with Expo Router and TypeScript, released first as a PWA.

* Expo Router gives file-based routing and deep links
  (`/plan?from=...&to=...`) that work on web and native.
* The first public release is the web build. Expo doesn't generate a service
  worker, so we add the manifest and service worker ourselves.
* Native builds (EAS) come once the core features are validated.

Map: MapLibre, which is open source and works with free vector tiles. Web and
native need different libraries (`maplibre-gl` and
`@maplibre/maplibre-react-native`), so a single `Map` component will wrap
platform-specific files. This needs a spike in M1.

The styling approach (NativeWind, Tamagui, plain StyleSheet) was left for a
later ADR, see ADR-0020.

### Consequences

* Good, because native apps won't need a rewrite.
* Good, because React and TypeScript are what most contributors know.
* Bad, because a React Native Web bundle is heavier than a pure web app.
* Bad, because PWAs are limited on iOS (push only once installed, storage can
  be evicted).
* Bad, because the map needs two implementations behind one interface.

### Confirmation

M1 spike: the Expo web build installs as a PWA and MapLibre draws a route on
web and on Android.

### Spike results (2026-12-01)

Tested with Expo SDK 58, Expo Router 58, React Native 0.88, maplibre-gl 6.20
and @maplibre/maplibre-react-native 11.5.

Confirmed:

* Expo works in the pnpm workspace with no special config.
* On web, maplibre-gl draws a GeoJSON route on OpenFreeMap vector tiles
  (no API key), with zoom and pan, in Firefox on desktop.
* One `MapView` component with `MapView.web.tsx` (maplibre-gl) and
  `MapView.tsx` (maplibre-react-native) behind the same props works: Metro
  picks the right file and both typecheck.

Things to know:

* Web output is `single` (a SPA) with a custom `public/index.html` for the
  manifest, icons and service worker registration. With `static` output, a
  `+html.tsx` file stopped Expo from adding the bundle scripts to the page
  (blank page). Static rendering brings nothing to a map app.
* maplibre-gl 6 loads its worker from a separate `maplibre-gl-worker.mjs`
  that Metro does not bundle. A script copies it to `public/` before `dev`
  and `build`, and the app sets it with `setWorkerUrl`.
* maplibre-gl 6 needs WebGL2. Without it the page stays blank, so the app
  will need a fallback message.
* The web bundle is about 600 KB gzipped, half React Native Web and half
  maplibre-gl. Loading the map lazily is a later optimisation.

Not yet confirmed:

* Installing the PWA on iOS: it needs HTTPS, so it will be checked on the
  first deployment to the VPS.
* MapLibre on Android: `@maplibre/maplibre-react-native` is not in Expo Go
  and needs a development build. The native component is written but not
  run. It will be checked when EAS builds start.

## Pros and Cons of the Options

### Next.js or Vite + React, Capacitor later

* Good, because better web performance and tooling.
* Bad, because going native means a web view (Capacitor) or a rewrite.

### SvelteKit

* Good, because small bundles and a nice developer experience.
* Bad, because no native path and fewer potential contributors.

### Flutter

* Good, because very good native performance.
* Bad, because Dart means no type sharing with the TypeScript API, and the web
  output is weaker.

## More Information

* Expo Router: <https://docs.expo.dev/router/introduction/>
* Expo and PWAs: <https://docs.expo.dev/guides/progressive-web-apps/>
* MapLibre: <https://maplibre.org/>
