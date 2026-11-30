# M0: Foundations

**Set up the pnpm workspace**
Root package, workspace config, base TypeScript config. Check that Expo works
with pnpm (ADR-0003).

**Add linting and formatting**
Pick ESLint + Prettier or Biome.

**Add CI**
Lint and typecheck on pull requests, plus a check on PR titles (ADR-0014).

**Configure the GitHub repository**
Branch protection on `main`, CLA (write `CLA.md` first), Discussions, private
vulnerability reporting.

**Run OTP and PostgreSQL with docker-compose**
With a `.env.example`.

**Build a Belgian OTP graph**
From the four GTFS feeds and the OSM extract. Note the build time and memory
used in `infra/README.md`.

**Start the API**
Hono app with a health route, called from the front-end through the typed
client (ADR-0005).

**Check the terms of use of each data source**
Fill in `data-sources.md`.
