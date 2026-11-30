---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Monorepo with pnpm workspaces

## Context and Problem Statement

Spook has a front-end, an API, shared TypeScript types and some
infrastructure config. Many changes touch several of them at once (changing
the exclusion model, for example). How do we organise the repository and the
JavaScript dependencies?

## Decision Drivers

* A single pull request can change front, back and shared types together.
* Types shared between the API and the front-end (see ADR-0005).
* One clone and one install command for newcomers.
* Fast installs, locally and in CI.

## Considered Options

* Monorepo with pnpm workspaces
* Monorepo with npm or Yarn workspaces
* One repository per app

## Decision Outcome

Chosen option: monorepo with pnpm workspaces.

pnpm is a package manager for Node.js, like npm. It stores each package
version once on disk and links it into projects, so installs are quick and
take less space. Workspaces let packages in the same repository depend on each
other (`"@spook/shared": "workspace:*"`).

```
apps/web         Expo PWA
apps/api         Hono API
packages/shared  Shared types, API client, i18n keys
infra/           docker-compose, OTP configuration
docs/            Documentation and ADRs
```

No build orchestrator (Turborepo, Nx) for now. pnpm's `--filter` and `-r`
options are enough at this size. We can revisit if CI gets slow.

### Consequences

* Good, because cross-cutting changes are done in one PR.
* Good, because pnpm is strict: a package can't use a dependency it hasn't
  declared.
* Good, because Expo documents pnpm monorepos.
* Bad, because contributors need pnpm (`corepack enable` is enough).
* Bad, because React Native tooling has had issues with pnpm symlinks. The
  Expo app might need `node-linker=hoisted`. To check in M0.

## Pros and Cons of the Options

### npm or Yarn workspaces

* Good, because npm comes with Node.
* Bad, because slower installs and weaker dependency isolation.

### One repository per app

* Good, because each app can be released on its own.
* Bad, because shared types have to be published and versioned, and a change
  can require PRs in several repositories.

## More Information

* pnpm workspaces: <https://pnpm.io/workspaces>
* Expo monorepos: <https://docs.expo.dev/guides/monorepos/>
