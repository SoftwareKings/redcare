# 1) Dependencies for all workspaces
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY services/common/package.json services/common/
COPY services/search-service/package.json services/search-service/
RUN npm install --workspaces

# 2) Build workspaces
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY tsconfig.base.json ./
COPY services/common ./services/common
COPY services/search-service ./services/search-service
RUN npm run -w @app/common build
RUN cd services/search-service && npm run build

# 3) Runtime image with only prod deps and built JS
FROM node:20-alpine
ENV NODE_ENV=production
ENV PORT=4001
WORKDIR /app

# Keep root and workspace manifests so workspace resolution works
COPY package.json ./
COPY services/common/package.json services/common/
COPY services/search-service/package.json services/search-service/

# Install only production deps for workspaces
RUN npm install --omit=dev --workspaces --include-workspace-root=false

# Copy built output
COPY --from=build /app/services/common/dist ./services/common/dist
COPY --from=build /app/services/search-service/dist ./services/search-service/dist

# Run from the service folder so Node uses its "main"
WORKDIR /app/services/search-service
EXPOSE 4001
CMD ["node", "."]
