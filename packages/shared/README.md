# packages/shared

Code shared between `apps/web` and `apps/api`: types (exclusions,
itineraries, reports), validation schemas, the typed API client and
translation files.

See [ADR-0003](../../docs/adr/0003-monorepo-with-pnpm-workspaces.md).

## Translations

Messages live in `src/i18n/messages/`, one JSON file per language (`en`,
`fr`, `nl`). Keys describe the meaning, e.g. `home.tagline`
([ADR-0012](../../docs/adr/0012-i18n-fr-nl-en.md)).

English is the reference. `pnpm --filter @spook/shared test` fails if a
language misses a key, has an extra one or has an empty message.
