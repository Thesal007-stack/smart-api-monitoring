# Monorepo web image — build from repository root:
#   docker build -f apps/web/Dockerfile .

FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/contracts ./packages/contracts
COPY apps/web/package.json ./apps/web/

RUN npm ci --include-workspace-root \
  --workspace=@acme/contracts \
  --workspace=web

COPY apps/web ./apps/web
# GraphQL codegen (web prebuild) reads the committed API schema — no Nest process in this image.
COPY apps/api/src/schema.gql ./apps/api/src/schema.gql

ENV API_URL=http://api:3001
RUN npm run build -w @acme/contracts \
  && npm run build -w web

FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV HOSTNAME=0.0.0.0
ENV API_URL=http://api:3001

RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=build /app/apps/web/public ./apps/web/public
COPY --from=build --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static

USER nextjs
EXPOSE 8080

CMD ["node", "apps/web/server.js"]