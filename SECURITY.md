# Security Policy

## Supported versions

Spook has not been released yet. Once it is, only the version running on the
official service and the `main` branch will receive security fixes.

## Reporting a vulnerability

Please don't open a public issue for security problems.

Use GitHub's private vulnerability reporting: go to the Security tab of this
repository and click "Report a vulnerability".

If you can, include:

- a description of the issue and its impact,
- steps to reproduce or a proof of concept,
- the affected part (`apps/web`, `apps/api`, infrastructure, ...).

## What to expect

- An acknowledgement within 7 days.
- A first assessment and, if confirmed, a timeline for the fix within 30 days.
- Credit in the release notes if you want it.

This is a volunteer project, thanks for your patience.

## Scope

- Personal data: Spook tries to store as little as possible
  (see [ADR-0016](docs/adr/0016-user-accounts-and-privacy.md)). Any leak of
  exclusions, locations or report authors is treated as high severity.
- Abuse of community reports (spam, manipulating reliability scores) is in
  scope.
- Problems in the operators' data feeds should be reported to the operator.
