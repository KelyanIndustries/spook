# Spook API image. Build from the repository root:
#   docker build -f apps/api/Dockerfile .
# Node runs the TypeScript sources directly (type stripping), there is no
# build step. The workspace layout is kept so @spook/shared resolves to its
# sources outside node_modules, where Node can strip types.

FROM node:24-alpine

WORKDIR /app

# pnpm version from "packageManager" in package.json.
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --prod --filter "@spook/api..."

COPY packages/shared/src packages/shared/src
COPY apps/api/src apps/api/src
COPY apps/api/drizzle apps/api/drizzle

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

USER node
CMD ["node", "apps/api/src/index.ts"]
