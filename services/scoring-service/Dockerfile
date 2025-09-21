# 1) Dependencies for all workspaces
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY services/common/package.json services/common/
COPY services/scoring-service/package.json services/scoring-service/
RUN npm install --workspaces

# 2) Build workspaces
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY tsconfig.base.json ./
COPY services/common ./services/common
COPY services/scoring-service ./services/scoring-service
RUN npm run -w @app/common build
RUN cd services/scoring-service && npm run build

# 3) Runtime image with only prod deps and built JS
FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app

# Keep root and workspace manifests so workspace resolution works
COPY package.json ./
COPY services/common/package.json services/common/
COPY services/scoring-service/package.json services/scoring-service/

# Install only production deps for workspaces
RUN npm install --omit=dev --workspaces --include-workspace-root=false

# Copy built output
COPY --from=build /app/services/common/dist ./services/common/dist
COPY --from=build /app/services/scoring-service/dist ./services/scoring-service/dist

# Run from the service folder so Node uses its "main"
WORKDIR /app/services/scoring-service
CMD ["node", "."]
