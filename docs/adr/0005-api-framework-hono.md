---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# API framework: Hono

## Context and Problem Statement

The front-end never calls OpenTripPlanner directly. The Spook API sits in
between: it turns user exclusions into OTP query parameters (ADR-0007),
filters the results, adds real-time status, scores and reports, and stores
data in PostgreSQL. Which Node.js framework should it use?

## Decision Drivers

* TypeScript first, with types shared with the front-end.
* A small codebase that is easy to read.
* Input validation (exclusions, reports).
* Runs on Node.js in Docker (ADR-0013).

## Considered Options

* Hono
* Fastify
* Express
* NestJS

## Decision Outcome

Chosen option: Hono, running on Node.js with `@hono/node-server`.

Hono is a small framework built on the standard `Request`/`Response` Web APIs.
Its API looks like Express (`app.get('/path', handler)`), so it's quick to
pick up. The main reason to choose it is its RPC client: the front-end imports
the type of the API routes from the monorepo and gets a typed client, without
a code generation step.

Inputs are validated with Zod through Hono's validator middleware. The schemas
live in `packages/shared` so the front-end can reuse them.

### Consequences

* Good, because renaming a field in the API breaks the front-end build instead
  of failing in production.
* Good, because it's small and fast, and could run on Bun or Deno if needed.
* Good, because the Zod schemas can also produce OpenAPI docs for third
  parties.
* Bad, because there are fewer plugins than for Fastify or Express.
* Bad, because the maintainer hasn't used Hono before. The API is small, so
  this should be fine.

Hono is less widely known than Fastify. We don't expect this to matter much
for contributors: the code reads like Express.

### Confirmation

In M0, `apps/web` calls a typed route of the API through the Hono client.

## Pros and Cons of the Options

### Fastify

* Good, because it's mature, has many plugins and is part of the OpenJS
  Foundation.
* Bad, because typing the front-end client means generating it from an
  OpenAPI spec.

### Express

* Good, because everyone knows it.
* Bad, because its TypeScript support is weak and it's slower.

### NestJS

* Good, because it gives a strong structure to large teams.
* Bad, because it's heavy and decorator-based, too much for this project.

## More Information

* Hono: <https://hono.dev/>
* Hono RPC: <https://hono.dev/docs/guides/rpc>
