---
status: Accepted
date: 2026-12-01
deciders: KelyanIndustries
---

# Linting and formatting: Biome

## Context and Problem Statement

The monorepo has TypeScript code in `apps/api` and `packages/shared`, and the
Expo app will follow in M1. CI needs a lint and format check (M0), and
contributors need one way to format their code. Which tools do we use?

## Decision Drivers

* One setup for the whole monorepo, easy for new contributors.
* Fast enough to run on every save, in a pre-commit hook and in CI.
* Few dependencies and little configuration to maintain.
* Covers TypeScript and React (hooks rules).

## Considered Options

* Biome
* ESLint + Prettier

## Decision Outcome

Chosen option: Biome, with the `recommended` rule preset.

Biome is one tool, written in Rust, that lints, formats and sorts imports. A
single `biome.json` at the root covers every package. Its formatter produces
almost the same output as Prettier.

Markdown files are excluded for now, so the docs keep their hand-written
layout.

### Consequences

* Good, because there is one dependency and one config file instead of ESLint,
  Prettier, typescript-eslint, React plugins and the config that ties them
  together.
* Good, because checking the whole repository takes a fraction of a second.
* Bad, because Biome has fewer rules than ESLint and its plugin system is
  young. There is no full equivalent of typescript-eslint's strict
  type-checked rules.
* Bad, because Expo's tooling (`npx expo lint`, `eslint-config-expo`) expects
  ESLint, so we lose the few Expo and React Native specific rules.

### Confirmation

`pnpm lint` runs `biome check` and CI runs it on every pull request.

## Pros and Cons of the Options

### ESLint + Prettier

* Good, because it's the standard in the JavaScript and Expo ecosystem, with
  the largest set of rules and plugins.
* Good, because typescript-eslint offers deep type-aware rules.
* Bad, because it needs several packages and configs that have to be kept
  compatible.
* Bad, because it's much slower on large codebases.

## More Information

We may switch to ESLint later, or add it next to Biome, if we need rules Biome
doesn't have. The most likely case is `apps/web`, if the Expo or React Native
specific rules turn out to matter. ESLint could then run on `apps/web` only,
with Biome kept for formatting and the rest of the repository. Such a change
would be recorded in a new ADR.

* Biome: <https://biomejs.dev/>
* Expo and ESLint: <https://docs.expo.dev/guides/using-eslint/>
