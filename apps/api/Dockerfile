FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci --prefer-offline --no-audit --no-fund

COPY apps/api apps/api
RUN npm run db:generate --workspace=api
RUN rm -rf apps/api/dist apps/api/tsconfig.tsbuildinfo && npm run build --workspace=api

FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api ./apps/api
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/package-lock.json ./package-lock.json

EXPOSE 3001

CMD ["sh", "-c", "cd /app/apps/api && npx prisma migrate deploy && cd /app && node apps/api/dist/main.js"]
