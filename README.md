# ShopEase — Lab 13: Docker & CI/CD

**Task:** Deploy the e-commerce store using Docker images and design a complete CI/CD pipeline.

This extends the supplied ShopEase Lab 12 project. The React/Vite frontend, NestJS/TypeScript REST API, TypeORM entities, product management, cart, reviews and checkout remain intact.

## 1. Architecture

```text
Browser (http://localhost:3000)
             |
             v
    app container (Node.js image)
    React static files + NestJS API
             |
       Compose network
             |
             v
    db container (PostgreSQL 16 image)
             |
     named volume postgres_data
```

The Dockerfile compiles both the frontend and backend in build stages, then copies only the compiled application and production dependencies into a smaller runtime image. It runs as a non-root user. Compose starts PostgreSQL first, waits for its health check, then starts ShopEase. PostgreSQL is not exposed to the host. The application is exposed on localhost only, and its image health check requests `/api/products` to verify the API and database together.

## 2. Deploy locally with Docker (Windows, macOS or Linux)

**Prerequisites:** Docker Desktop (Windows/macOS) or Docker Engine with the Compose v2 plugin (Linux), internet access during the first build, and Git for the CI/CD steps.

1. Extract the ZIP and open the `shopease` folder in VS Code.
2. Start Docker Desktop and wait for the engine to be running.
3. Open the integrated terminal in the project folder. Verify Docker:

   ```bash
   docker --version
   docker compose version
   ```

4. Build the ShopEase Docker image, then start both containers:

   ```bash
   docker compose build app
   docker compose up -d --no-build --wait --wait-timeout 180
   ```

5. Open **http://localhost:3000** in your browser. The API is at **http://localhost:3000/api/products**.
6. The Docker database is initially empty. Use **Manage Products** to add example products. Example: Wireless Headphones, Electronics, Rs 3500, "Comfortable wireless headphones". Go to Shop and try the cart and checkout.

Check the deployment:

```bash
docker images
docker compose ps
docker compose logs --tail=50 app
```

Expected: `shopease:lab13` and `postgres:16-alpine` images, and two running, healthy containers. The first build may take some time because npm dependencies and base images must be downloaded.

If host port 3000 is already in use, copy `.env.example` to `.env`, set `APP_PORT=3001`, restart with `docker compose up -d --wait`, and access http://localhost:3001. The API uses the same origin.

Stop everything without deleting data:

```bash
docker compose down
```

To start again: `docker compose up -d --wait`. The named PostgreSQL volume retains products and orders. Do **not** run `docker compose down -v` against any database you want to keep; it permanently deletes the volume.

The original cloud database is **not** copied into the new Docker database. Existing Lab 12 cloud data remains unchanged. Local non-Docker development is still supported; see section 8.

## 3. Automated CI/CD pipeline design

```mermaid
flowchart TD
    A[Developer commits and pushes code] --> B[GitHub Actions: checkout source]
    B --> C[Build multi-stage Docker image]
    C --> D[Start temporary PostgreSQL and app containers]
    D --> E[Run frontend and API integration tests]
    E --> F{Tests pass?}
    F -- No --> G[Fail workflow; show logs; clean up]
    F -- Yes --> H{Main branch push?}
    H -- No --> I[PR CI complete; no publish]
    H -- Yes --> J[Push tested image to GHCR with commit SHA tag]
    J --> K[Record immutable image digest]
    K --> L{Persistent deployment enabled?}
    L -- No --> M[Image published; test deployment complete]
    L -- Yes --> N[Dedicated self-hosted runner pulls exact digest]
    N --> O[Docker Compose updates persistent app]
    O --> P[Verify web UI and database API]
```

| Stage | Purpose |
|---|---|
| Trigger | Pull requests to main, pushes to main, and manual workflow runs. |
| Build | Install locked npm packages; compile React and NestJS; create the Docker image. |
| Test | Deploy to a disposable Compose environment. Test the built frontend, product creation/update/deletion, permissions and validation, reviews, cart and order placement. |
| Publish | On a successful main-branch build, push the **same tested image** to GitHub Container Registry (GHCR) with a commit SHA tag and capture its immutable digest. |
| Deploy | When enabled, a self-hosted runner pulls that digest and updates the persistent Docker Compose deployment. |
| Verify | Wait for healthy containers; check the webpage and product API. A failed test blocks publication and deployment. |
| Cleanup | Remove the temporary CI containers and test database, not the persistent deployment database. |

## 4. Upload the project to GitHub and run CI

1. Sign in to GitHub, create a new **private** repository named `shopease-lab13`, and leave it empty (do not initialize a README).
2. From the extracted `shopease` folder, run the following commands, replacing YOUR_USERNAME with your GitHub username.

   ```bash
   git init
   git add .
   git commit -m "Lab 13: Docker deployment and CI/CD pipeline"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/shopease-lab13.git
   git push -u origin main
   ```

   If Git requests an identity, set your own `user.name` and `user.email`. Authenticate using GitHub's supported sign-in method when prompted. Do not add personal tokens, a real `.env` file or database credentials to Git.
3. Open your repository on GitHub and click **Actions → ShopEase CI/CD**. The workflow starts automatically after the push. Select the run and expand each step to see the logs. All required dependencies are installed during the Docker build.
4. On success, the image is available under your GitHub profile/organization's **Packages** section. The workflow Summary lists its digest. The pipeline uses GitHub's automatically supplied `GITHUB_TOKEN` to publish the image; no Docker Hub account is needed.

At this point the hosted runner has built the image, deployed it temporarily, tested it and published it. Hosted runners are temporary; their test containers are removed after CI. For automatic, lasting deployment, configure section 5.

## 5. Enable persistent CD (one-time setup)

For a real persistent lab deployment, use a dedicated **Linux x64** lab VM or machine with Docker Engine, Compose v2, curl, a working GitHub network connection, and port 3000 free. A dedicated Windows x64 machine with Docker Desktop in Linux-container mode and Git for Windows (Git Bash) also fits the runner configuration; keep Docker Desktop and the runner running. The store remains reachable from a browser on that machine at http://localhost:3000. You can also forward that port securely via SSH if working from another machine.

Use a trusted private repository only. A self-hosted runner can execute repository code with Docker access, so avoid installing it on a sensitive personal/production computer or allowing untrusted contributors to trigger it.

1. In GitHub, open **Settings → Actions → Runners → New self-hosted runner**. Choose the appropriate operating system (Linux x64 recommended, or Windows x64) and follow the commands GitHub shows. Register it with the custom label **shopease-deploy**. The standard labels `self-hosted` and `x64` must also be present. Start the runner (or install it as a service using GitHub's runner instructions). Verify it shows **Idle** and that running `docker info` as the runner user succeeds.
2. In **Settings → Secrets and variables → Actions → Secrets**, add repository secret **POSTGRES_PASSWORD** with a strong, unique password (e.g. generated by a password manager). Keep this value stable across deployments so the existing database password remains valid.
3. In **Settings → Secrets and variables → Actions → Variables**, add repository variable **ENABLE_DEPLOYMENT** with value **true**.
4. Go to **Actions → ShopEase CI/CD → Run workflow**, select main, and run. Alternatively, push a small change to main. The deploy job automatically pulls the exact tested image digest from GHCR, starts or updates both containers and verifies deployment. The package must grant this repository's token read access (normally granted when published by the same repository).
5. On the lab host, open http://localhost:3000 and run:

   ```bash
   docker ps
   docker images
   ```

The `shopease_postgres_data` volume persists across deployment jobs. If you already started Compose on this exact host using a different database password, do not overwrite its volume: retain the existing password or deliberately migrate/rotate it before enabling CD. For a brand-new dedicated host, the first deployment initializes PostgreSQL automatically.

**Rollback:** The previous successful workflow Summary contains its exact image digest. In the same project directory on the deployment host, set `POSTGRES_PASSWORD` to the existing database password and `SHOPEASE_IMAGE` to the previous digest (using environment variables or a trusted local `.env`), authenticate to GHCR if the image is private, and run `docker compose pull app` followed by `docker compose up -d --no-build --wait`. Check the website and API. A rollback does not reverse database schema changes; back up data first if those changes are involved.

## 6. Important files

| File | Purpose |
|---|---|
| `Dockerfile` | Multi-stage build and production runtime image with health check. |
| `compose.yaml` | ShopEase and PostgreSQL services, internal networking and persistent volume. |
| `.dockerignore` | Excludes credentials, dependencies, caches and original build output from Docker context. |
| `.github/workflows/ci-cd.yml` | Automated build, integration tests, publication and conditional persistent deployment. |
| `scripts/smoke-test.mjs` | Automated integration tests; only run against a disposable test DB. |
| `src/app.module.ts` and `src/main.ts` | Docker-compatible DB configuration and HTTP binding. |
| `.env.example` | Example local settings; never commit a real `.env`. |

## 7. Suggested lab evidence

Capture your **actual** screenshots after executing the steps:

1. Dockerfile and compose.yaml open in VS Code.
2. Successful Docker image build (`docker images`).
3. Both containers healthy (`docker compose ps` or Docker Desktop).
4. ShopEase webpage running at localhost with products, cart or checkout.
5. GitHub repository showing the workflow file.
6. Green GitHub Actions build/test/publish result, with the "Run integration tests" step expanded.
7. GHCR package and image tag/summary digest.
8. If persistent CD is configured, the green deploy job and the updated store running on the dedicated host.

To demonstrate the pipeline again, update the README or make a small application change, then push:

```bash
git add .
git commit -m "Demonstrate automated pipeline"
git push
```

## 8. Original non-Docker mode (optional)

Install Node.js 22+, create a PostgreSQL database, configure `DATABASE_URL` and the appropriate `DB_SSL` in `.env`, and run:

```bash
npm ci
npm run build:all
node dist/main.js
```

The original React development command `npm run dev:react` still proxies API requests to the backend on port 3000. The packaged source files and API features remain the same.

## 9. Scope and safety

This is a student lab deployment, intended for localhost and test data. The original header-based admin guard, permissive CORS, and TypeORM synchronize setting are retained; they are not production authentication or migration mechanisms. The original cloud SSL behavior does not validate server certificates. Do not expose this application to the public internet or collect real customer/payment data without implementing authentication and authorization, verified TLS, explicit CORS, migrations, backups, input/security hardening and monitoring.
