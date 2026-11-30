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

The styling approach (NativeWind, Tamagui, plain StyleSheet) is left for a
later ADR.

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
