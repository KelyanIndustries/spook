---
status: Accepted
date: 2026-12-02
deciders: KelyanIndustries
---

# Styling: React Native StyleSheet with design tokens

## Context and Problem Statement

ADR-0004 left the styling approach of the app for later. The first real
screen, the search over the map, needs a consistent look on web and, later,
on native. How do we write styles, and where do colours, spacing and fonts
live?

## Decision Drivers

* Works the same on web (React Native Web) and native, with Expo 58.
* No extra build step or Metro and Babel config to maintain.
* One place to change the look: colours, spacing, type, radii.
* Easy to read for contributors who know React.

## Considered Options

* React Native `StyleSheet` with a tokens file
* NativeWind (Tailwind classes)
* Tamagui

## Decision Outcome

Chosen option: "`StyleSheet` with a tokens file", because it needs no
dependency, already works on both platforms, and the tokens give the
consistency that a styling library would bring.

* `apps/web/src/theme/tokens.ts` holds the colours, the colour of each
  transport mode, the spacing scale, radii, fonts, type styles and the
  panel shadow. Components take every value from there, with no colour or
  size written in a component.
* The direction is transit signage: white panels, black ink, the Spook
  violet as the only accent, and a colour per mode as on station signs
  (blue metro, red tram, yellow bus, black train).
* The font is [Overpass](https://github.com/RedHatOfficial/Overpass),
  after the lettering of road signs, under the SIL Open Font License. The
  three weights used are bundled with the app in `assets/fonts/`, so no
  request goes to Google Fonts (ADR-0016) and the PWA works offline.
* The map uses the OpenFreeMap Positron style, light and grey, so the
  colours of the app stand out on it.

### Consequences

* Good, because there is nothing to install or configure.
* Good, because a change of colour or spacing is one line.
* Bad, because there are no utility classes: each component has its own
  `StyleSheet`, which is longer to write than Tailwind classes.
* Bad, because there is no theme switch yet. A dark mode would mean
  turning `color` into two palettes and reading the current one.

### Confirmation

Reviews check that components use the tokens rather than literal colours
and sizes. The search screen is the first one built this way.

## Pros and Cons of the Options

### NativeWind

* Good, because Tailwind classes are quick to write and well known.
* Bad, because it adds a dependency and a Metro and Babel setup that has
  to follow each Expo upgrade.

### Tamagui

* Good, because it brings themes, components and an optimising compiler.
* Bad, because it is heavy to set up and to learn for a project this size.

## More Information

* Related: ADR-0004 (Expo, PWA first), ADR-0012 (i18n), ADR-0016 (privacy).
