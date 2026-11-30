---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Deployment: docker-compose on a VPS

## Context and Problem Statement

Spook is a volunteer project with a small budget. It has to run reliably at
Belgian scale, and contributors should be able to run the same stack on their
machine.

## Decision Drivers

* Low and predictable monthly cost.
* Same stack in development and production.
* Simple enough for one person to run.
* Hosted in the EU (GDPR).

## Considered Options

* docker-compose on one VPS
* Managed Kubernetes
* A PaaS (Fly.io, Render, Railway)

## Decision Outcome

Chosen option: docker-compose on one VPS in the EU.

| Service | Role |
|---|---|
| `caddy` | Reverse proxy, HTTPS, serves the PWA |
| `api` | Hono API (ADR-0005) |
| `otp` | OpenTripPlanner with a prebuilt graph (ADR-0006), not public |
| `otp-builder` | Downloads the feeds and builds the graph, runs at night |
| `collector` | Real-time history (ADR-0009), from M3 |
| `postgres` | Database (ADR-0008), not public |

* OTP decides the server size. We expect at least 8 GB of RAM, to be measured
  in M0. Possible providers: Hetzner, OVHcloud, Scaleway.
* Images are built by GitHub Actions and pushed to GitHub Container Registry.
* Secrets (TEC and De Lijn API keys) are kept in a `.env` file on the server,
  never in git. `.env.example` lists them.
* Nightly `pg_dump` backups stored elsewhere.
* Monitoring is decided in the v1 milestone.

### Consequences

* Good, because it's cheap, and `docker compose up` reproduces production.
* Bad, because there's a single point of failure. Acceptable for a community
  service.
* Bad, because building the graph uses a lot of memory. It runs at night, or
  on a temporary machine if the VPS is too small.

### Confirmation

M0: the stack starts locally with one command. v1: the production deployment
is documented in `infra/README.md`.
