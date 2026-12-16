# Builds the Kumakaan web platform (Next.js standalone output, non-root user).
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Public address of the API (https://api.<domain>), required. It is used at build time (next.config.ts freezes the
# /media rewrite) AND at run time (server actions): give the same value as build arg and as environment variable.
ARG API_BASE_URL
RUN test -n "$API_BASE_URL" || (echo "API_BASE_URL build arg is required (public address of the API)" && exit 1)
ENV API_BASE_URL=$API_BASE_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=4101 HOSTNAME=0.0.0.0
RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app
COPY --from=builder --chown=app:app /app/public ./public
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
USER app
EXPOSE 4101
# Light probe with Node itself (the alpine image has no curl). Any answer below 500 means the server is up:
# without a session cookie the page redirects, which is expected.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4101/',{redirect:'manual'}).then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
