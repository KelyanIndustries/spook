---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Conventional Commits and trunk-based branching

## Context and Problem Statement

A public repository with occasional contributors needs a readable history and
a simple workflow.

## Decision Drivers

* Readable history, and a changelog that can be generated later.
* Easy for first-time contributors.
* `main` can always be deployed.

## Considered Options

* Conventional Commits, trunk-based development, squash merge
* Git Flow (develop, release and hotfix branches)
* No convention

## Decision Outcome

Chosen option: Conventional Commits with trunk-based development and squash
merges.

* `main` is protected: pull request, green CI and one approval required.
* Branches are short-lived: `feat/...`, `fix/...`, `docs/...`, `chore/...`.
* Pull requests are squash-merged. The PR title becomes the commit message and
  follows [Conventional Commits 1.0](https://www.conventionalcommits.org/).
* Commits and PR titles are in English.
* Releases are tagged `vX.Y.Z` (SemVer). The changelog tool will be chosen
  before the first release.

### Consequences

* Good, because only the PR title has to follow the convention, not every
  intermediate commit.
* Good, because changelogs can be generated.
* Bad, because PR titles need checking. A CI action does it from M0.

## More Information

* Types and scopes: [CONTRIBUTING.md](../../CONTRIBUTING.md).
