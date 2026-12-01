# Contributing to Spook

Thanks for your interest. Code, translations (FR/NL/EN), bug reports, data
quality reports, design and documentation are all useful.

## Before you start

- Read the [Code of Conduct](CODE_OF_CONDUCT.md).
- Have a look at the [roadmap](docs/roadmap.md) and open issues. Issues
  labelled `good first issue` are a good place to start.
- For anything bigger than a small fix, open an issue first so we can agree
  on the approach.
- Important technical choices are written down as
  [Architecture Decision Records](docs/adr/). If your change goes against one,
  propose a new ADR that replaces it.

## Contributor License Agreement (CLA)

On your first pull request a bot will ask you to sign the
[Spook CLA](CLA.md). You keep the copyright on your work and grant the
project a licence to use it, including the right to change the project
licence later. See
[ADR-0002](docs/adr/0002-license-agpl-trademark-cla.md) for why.

## Development setup

Not available yet, there is no application code. This section will describe
the prerequisites (Node.js LTS, pnpm, Docker) and the `pnpm install` /
`docker compose up` workflow once milestone M0 is done.

## Workflow

We use trunk-based development
([ADR-0014](docs/adr/0014-conventional-commits-and-branching.md)):

1. Fork the repository and create a short-lived branch from `main`, for
   example `feat/exclude-stop`, `fix/otp-timeout`, `docs/adr-0017`.
2. Keep pull requests small and focused on one thing. See
   [Pull request size](#pull-request-size).
3. Fill in the pull request template and link the issue it closes.
4. CI has to pass, and one maintainer review is required.
5. Pull requests are squash-merged. The PR title becomes the commit message,
   so it has to follow Conventional Commits.

## Pull request size

Pull requests over 400 changed lines (added plus deleted) are refused: the
"PR size" check fails and the PR can't be merged. `pnpm-lock.yaml` and
Markdown files are not counted. Split big changes into several PRs that each
make sense on their own.

The only exception is a security update, when a maintainer adds the
`security` label. Even then, a security fix that introduces new bugs is
refused like any other PR.

## Using AI tools

AI tools are allowed, with these rules:

- Say so: tick "This PR contains AI-generated code" in the pull request
  template.
- You answer for every line. You have read and understood the code, and you
  can explain it in review. "The AI wrote it" is not an answer.
- AI-generated code comes with tests, and the coverage check applies as for
  any other code.

The size limit applies the same way: generating more code does not make a
bigger PR acceptable.

## Commit messages

Code, comments, commits and technical docs are written in English. We follow
[Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <short summary in imperative mood>
```

| Type | Use for |
|---|---|
| `feat` | a new user-facing feature |
| `fix` | a bug fix |
| `docs` | documentation only |
| `refactor` | code change that neither fixes a bug nor adds a feature |
| `perf` | performance improvement |
| `test` | adding or fixing tests |
| `build` / `ci` | build system, dependencies, CI |
| `chore` | anything else |

Scopes: `web`, `api`, `shared`, `infra`, `otp`, `i18n`, `adr`, `github`.

Examples:

```
feat(api): forward banned trips to OTP plan query
fix(web): keep exclusions when switching language
docs(adr): record decision on ghost trip detection
```

For breaking changes, add `!` after the type (`feat(api)!: ...`) and a
`BREAKING CHANGE:` footer.

## Translations

The app is available in French, Dutch and English
([ADR-0012](docs/adr/0012-i18n-fr-nl-en.md)). Reviews by native Dutch and
French speakers are very welcome.

Messages are JSON files in `packages/shared/src/i18n/messages/`, one per
language. When you add a key, add it to the three files: the tests fail
otherwise.

## Reporting data problems

If a line, stop or timetable looks wrong, use the "Data issue" template and
give the operator, line, stop and date. It helps to tell a Spook bug apart
from an error in the operator's data.

## Security

Please don't report vulnerabilities in public issues, see
[SECURITY.md](SECURITY.md).
