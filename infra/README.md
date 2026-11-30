# infra

docker-compose stack, used for local development and in production on one
VPS. See [ADR-0013](../../docs/adr/0013-deployment-docker-compose-vps.md).

Not started yet, planned for [M0](../../docs/backlog/m0-foundations.md).

## Planned services

| Service | Public | Notes |
|---|---|---|
| `caddy` | 80/443 | HTTPS, serves the PWA, proxies `/api` |
| `api` | no | Hono, built from `apps/api` |
| `otp` | no | OpenTripPlanner, `--load --serve` |
| `otp-builder` | no | Builds the graph (`--build --save`), runs at night |
| `collector` | no | From M3 |
| `postgres` | no | Daily `pg_dump` backups |

## To measure in M0

- Graph build time and peak memory for Belgium
- OTP memory use and response time when serving
- The VPS size this requires
