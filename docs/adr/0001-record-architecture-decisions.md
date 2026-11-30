---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Record architecture decisions

## Context and Problem Statement

Spook is a public project. Contributors will join after the main technical
choices have been made, and they need to understand why those choices were
made, not only what they are.

## Considered Options

* ADRs in the repository (MADR format)
* Wiki pages
* Nothing formal, decisions stay in issues and chat

## Decision Outcome

Chosen option: ADRs in `docs/adr/` using MADR 4. They live next to the code,
go through the same pull request review, and the format is well known.

### Consequences

* Good, because the history of decisions is kept and can be linked to.
* Good, because decisions are discussed in public, in PRs.
* Bad, because writing them takes a bit of discipline.

## More Information

* MADR: <https://adr.github.io/madr/>
* Michael Nygard, "Documenting Architecture Decisions" (2011).
