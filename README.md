# Caching Fetch Project

## Overview


This is a TypeScript-based web application project, demonstrating a full-stack rendering model with support for data caching and mock APIs. The project includes a minimal framework, mock server integration via MSW, and a directory-rendering application. 

However, **the caching-fetch library is incomplete**, and the goal of this challenge includes improving the project’s production-readiness and implementing key missing functionality.

 It contains three main parts:

- **Framework**: A complete server and client runtime with an MSW mock server for offline development.
- **Caching Fetch Library**: An incomplete but designed library to handle cached data fetching, now implemented.
- **Application**: A simple app rendering a directory of people, demonstrating usage of the caching fetch library with and without SSR (Server-Side Rendering).

---

## Setup & Running the Project

### Prerequisites

- Node.js (v16+ recommended)
- npm or yarn package manager

### Installation

```bash
npm install
npm start
```
## Project Structure Overview

- **application**: Frontend logic and rendering components
- **caching-fetch-library**: ❗ Incomplete caching fetch logic
- **dist**: Compiled JS output (build artifacts)
- **framework**: Client and server logic for SSR
- **mock-server**: MSW-based mock API server
- **server**: Server bootstrap and HTML renderer
- **.idea**: JetBrains IDE config
- **DevTask.md**: Challenge instructions
- **README.md**: This file
- **package.json**: Project metadata and scripts
- **tsconfig.json**: TypeScript compiler configuration
- **.gitignore**: Files to exclude from Git

## Task 1: configure and document the repository (Production-Ready Enhancements)

### Configuration Choices
   
   - **TypeScript**: Enforced through tsconfig.json; strict types improve reliability and dev experience.

   - **Minimal Build**: For simplicity, no bundler config was added, but production should include Webpack/Vite + optimization plugins.

   - **Mock Server**: MSW is pre-integrated, enabling offline development with realistic API mocks.

   - **Error Handling**: Errors are cached alongside data to prevent redundant failing requests.

### What Could Be Added (if time permitted)
   1. **TypeScript Strict Mode**: To enforce type safety and catch runtime bugs early, update tsconfig.json
      ```json
         {
            "compilerOptions": {
            "strict": true,
            "noImplicitAny": true,
            "strictNullChecks": true,
            "forceConsistentCasingInFileNames": true
            }
         }
      ```

   2. **Linting and Formatting**: For consistent code quality and formatting.

      - Install ESLint & Prettier
      ```bash
         npm install --save-dev eslint prettier \
         eslint-config-prettier eslint-plugin-import \
         @typescript-eslint/parser @typescript-eslint/eslint-plugin
      ```

      - Add .eslintrc.json
      ```json
         {
            "parser": "@typescript-eslint/parser",
            "extends": [
               "eslint:recommended",
               "plugin:@typescript-eslint/recommended",
               "prettier"
            ],
            "plugins": ["@typescript-eslint", "import"],
            "env": {
               "node": true,
               "es2021": true
            },
            "rules": {
               "no-console": "warn"
            }
         }
      ```

      - Add .prettierrc
      ```json
         {
           "semi": true,
           "singleQuote": true,
           "trailingComma": "all"
         }
      ```
      - Scripts in package.json:
      ```json
         "scripts": {
           "build": "tsc",
           "start": "node dist/server.js",
           "lint": "eslint . --ext .ts,.tsx",
           "format": "prettier --write ."
         }
      ```
   3. **Package Hygiene**
      - Ensure package.json includes metadata:
      ```json
         {
           "name": "caching-fetch-challenge",
           "version": "1.0.0",
           "description": "Caching Fetch Demo with SSR and MSW",
           "author": "Your Name",
           "license": "MIT"
         }
      ```

   4. **Testing Framework**: To ensure reliability and prevent regressions:
      - **Unit Tests** using **jest** or **vitest**
      - **Component** Tests with **react-testing-library**
      - **Mock Testing** with **msw**

   5. **CI/CD**: GitHub Actions or GitLab CI for tests, linting, and deploy pipelines.

   6. **Environment Management**: .env file support for dynamic API URLs.
   7. **Dockerfile for containerization**: Add Dockerfile:
   8. **Production Deployment config**:
       - **Suggestions**:
         - Vercel / Netlify for SSR-friendly hosting
         - Docker Compose for dev and test orchestration
         - PM2 or Node cluster mode for scalable production Node.js hosting
         - Reverse proxy via Nginx if self-hosting

## Task 2: Implementing the Caching Fetch Library

All logic is implemented in : caching-fetch-library/cachingFetch.ts.

- **The cachingFetch.ts library** provides a minimal but functional cache layer that works across both client and server boundaries. It reduces unnecessary fetch calls, supports SSR hydration, and offers room for growth in terms of cache policies, persistence, and retry strategies.

### Features
#### Client-side hook (useCachingFetch)

   - Deduplicates active fetches

   - Uses a global in-memory Map for caching

   - Automatically updates component state

#### Server-side preload (preloadCachingFetch)

   - Allows data to be prefetched during SSR

   - Caches response to avoid client re-fetch
    
   - Cache serialization and hydration

   - serializeCache() for sending to the client

   - initializeCache() to hydrate cache on the client

#### Manual cache clearing

   - wipeCache() resets everything (useful for testing or cache invalidation)

### Implemented APIs

#### `useCachingFetch(url: string)`

A React hook for fetching data with caching and deduplication.

```tsx
const { isLoading, data, error } = useCachingFetch('/api/people');
```

   - Automatically returns cached data if available.

   - Prevents duplicate network requests while a fetch is in progress.

   - Reactively updates component state when data becomes available.

#### `preloadCachingFetch(url: string): Promise<void>`
Preloads and caches data on the server before rendering. Designed for use in SSR environments.

```ts
await preloadCachingFetch('/api/people');
```
   - Skips if data is already cached.

   - On success, caches data.

   - On failure, caches the error to prevent repeat fetches.

#### `serializeCache(): string`
Serializes the internal cache (a Map) into a JSON string.

```ts
const json = serializeCache();
```
   - To be used on the server before sending HTML.

   - Enables SSR → client cache hydration.

#### `initializeCache(serialized: string): void`
Hydrates the cache on the client using the string generated by serializeCache.

```ts
initializeCache(serializedDataFromServer);
```

#### `wipeCache(): void`
Clears both the cached responses and in-progress fetch trackers.

```ts
wipeCache();
```
   - Useful for testing or manual cache invalidation.. 

### Known issues & next steps in Task2

#### Cache invalidation
 - currently time‑based eviction or manual wipeCache are not implemented.

#### Streaming SSR
 - the framework sends HTML serialised cache at the end; embedding it in a 
<scripttype="application/json"> chunk could avoid an extra blocking tag.

#### Error retries & back‑off
 - could expose a second arg to useCachingFetch(url, { retry: 3 }).

#### Suspense 
 - conversion to React 18 suspense boundaries would make the hook more ergonomic.

#### Type safety
 - callers cast data as T; a generic overload could infer the return type based on the URL map.

#### Bundle size
 - currently everything ships to the browser; consider splitting framework & app into separate chunks.