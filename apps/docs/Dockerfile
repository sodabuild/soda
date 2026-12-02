# docs.soda.build. Build from the repository root:
#   docker build -f apps/docs/Dockerfile .
# infra/server/compose.yaml does this.

FROM node:22-alpine AS deps
RUN corepack enable
WORKDIR /repo
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/docs/package.json apps/docs/
RUN pnpm install --filter docs... --frozen-lockfile

FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /repo
COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/docs/node_modules ./apps/docs/node_modules
COPY pnpm-workspace.yaml package.json ./
COPY apps/docs ./apps/docs
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /repo/apps/docs
RUN pnpm build

FROM node:22-alpine
RUN corepack enable
WORKDIR /repo
COPY --from=build /repo/node_modules ./node_modules
COPY --from=build /repo/apps/docs ./apps/docs
COPY --from=build /repo/pnpm-workspace.yaml /repo/package.json ./
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
EXPOSE 3001
WORKDIR /repo/apps/docs
USER node
CMD ["pnpm", "start"]
