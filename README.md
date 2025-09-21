# Github Scoring App

## Overview
This is a multi-service Node.js/TypeScript monorepo for a home assignment. It includes several backend microservices and a Next.js web frontend, all orchestrated via Docker Compose.

## Services
- **api-gateway**: Handles API requests and routes them to the appropriate backend services.
- **common**: Shared TypeScript code, types, and utilities used by other services.
- **scoring-service**: Processes scoring logic for repositories.
- **search-service**: Handles search, caching, and integration with GitHub.
- **web**: Next.js frontend for user interaction.

## Running Locally
1. Install Docker and Docker Compose.
2. Clone the repository.
3. Run `docker-compose up --build` from the project root.
4. Access the web frontend at [http://localhost:3000](http://localhost:3000).

## Development
Each service is a separate Node.js project with its own dependencies and Dockerfile. Shared code is in the `common` package.

### Running Tests
Each backend service has its own test suite. Run tests with:
```bash
npm test
```
from the root or inside each service folder.

## popularity scoring algorithm
Improved popularity scoring algorithm that provides better score distribution

Scoring factors:
1. Base score: stars + (forks * 2) - forks are weighted less than stars
2. Recency bonus: up to 20% bonus for recent updates (decays over 365 days)
3. Logarithmic scaling: prevents saturation and provides better differentiation
4. Normalization: ensures scores are distributed across 0-100 range

## Project Structure
```
docker-compose.yml
package.json
tsconfig.base.json
services/
	api-gateway/
		Dockerfile
		package.json
		tsconfig.json
		src/
			server.ts
			__tests__/
				server.test.ts
	common/
		package.json
		tsconfig.json
		src/
			index.ts
			mq.ts
			score.ts
			types.ts
			__tests__/
				types.test.ts
				score.test.ts
				mq.test.ts
	scoring-service/
		Dockerfile
		package.json
		tsconfig.json
		src/
			worker.ts
			__tests__/
				worker.test.ts
	search-service/
		Dockerfile
		package.json
		tsconfig.json
		src/
			cache.ts
			github.ts
			server.ts
			__tests__/
				cache.test.ts
				github.test.ts
				server.test.ts
web/
	Dockerfile
	eslint.config.mjs
	next-env.d.ts
	next.config.ts
	package.json
	README.md
	tsconfig.json
	public/
		file.svg
		globe.svg
		next.svg
		vercel.svg
		window.svg
	src/
		app/
			favicon.ico
			globals.css
			layout.tsx
			page.module.css
			page.tsx
			theme.ts
			components/
				ResultsTable.tsx
				SearchForm.tsx
		lib/
			schema.ts
			types.ts
```
