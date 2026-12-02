# 1) Dependências
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# 2) Build do Next (modo standalone)
FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* são gravadas no JavaScript do navegador durante o build
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_APP_PRICE
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_APP_PRICE=$NEXT_PUBLIC_APP_PRICE
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 3) Imagem final: só o servidor compilado
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --chown=node:node sql/schema.sql ./sql/schema.sql
COPY --chown=node:node scripts/migrate.mjs ./scripts/migrate.mjs
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD wget -qO- http://127.0.0.1:3000/api/saude > /dev/null || exit 1
# Um processo só: o rate limit fica em memória (ver README).
CMD ["sh", "-c", "node scripts/migrate.mjs && exec node server.js"]
