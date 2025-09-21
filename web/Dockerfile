# web/Dockerfile

FROM node:20-alpine AS deps
WORKDIR /app
COPY web/package*.json ./
RUN npm install --omit=dev

FROM node:20-alpine AS build
WORKDIR /app
COPY web/package*.json ./
COPY web/tsconfig.json ./
COPY web/next.config.ts ./
COPY web/next-env.d.ts ./
COPY web/src ./src
COPY web/public ./public
RUN npm install
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package*.json ./
EXPOSE 3000
CMD ["npm", "start"]
