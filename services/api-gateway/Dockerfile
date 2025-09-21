FROM  node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY tsconfig.base.json ./
COPY services/api-gateway/package*.json services/api-gateway/
COPY services/api-gateway/tsconfig.json services/api-gateway/
COPY services/api-gateway/src services/api-gateway/src
RUN npm install --workspaces
RUN npm run -w api-gateway build

# 2) Install prod deps for the api-gateway workspace only
FROM node:20-alpine AS proddeps
WORKDIR /app/services/api-gateway
COPY services/api-gateway/package*.json ./
RUN npm install --omit=dev

# 3) Slim runtime image
FROM node:20-alpine
WORKDIR /app/services/api-gateway
ENV NODE_ENV=production
COPY --from=proddeps /app/services/api-gateway/node_modules ./node_modules
COPY --from=builder  /app/services/api-gateway/dist        ./dist
EXPOSE 4000
CMD ["node", "dist/server.js"]