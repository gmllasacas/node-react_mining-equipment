# Mining Equipment Registry

![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=flat&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat&logo=prisma&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?style=flat&logo=mysql&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-3-6E9F18?style=flat&logo=vitest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-1.27-009639?style=flat&logo=nginx&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI/CD-2088FF?style=flat&logo=githubactions&logoColor=white)
![Railway](https://img.shields.io/badge/Railway-Deploy-0B0D0E?style=flat&logo=railway&logoColor=white)

English | [Español](README.es.md)

> **Note:** This project was created as a technical challenge for a job application.

Full-stack system for tracking operating hours (hour meter), monitoring preventive maintenance cycles, and recording historical service interventions for mining machinery.

The project is built on a decoupled architecture (independent Frontend and Backend services) with single-command automated deployment (`./deploy.sh`) and container-ready configuration for local Docker Compose or Railway.

---

## What the Application Does

* **Equipment Management (CRUD):** Create, view, update, and delete mining equipment across three categories (`camion`, `excavadora`, `perforadora`). Each unit has a unique code and an accumulated hour meter reading.
* **Preventive Maintenance Calculation:** Tracks operating hours elapsed since the last service based on equipment type:
  * **Truck (`camion`):** 500-hour interval.
  * **Excavator (`excavadora`):** 250-hour interval.
  * **Drill (`perforadora`):** 300-hour interval.
  * When `current_hour_meter - last_maintenance_hour_meter >= interval`, the system flags the unit as **"Requires maintenance"** (`Requiere mantenimiento`).
* **Service History & Cycle Reset:** Records each technical intervention (date, technician, description, and service hour meter reading). Within an atomic database transaction (`prisma.$transaction`), the history record is saved and the maintenance baseline is updated, resetting the equipment's operating cycle.
* **System Diagnostics:** Dedicated `GET /health` endpoint verifying process availability and active connectivity with the relational database.
* **API Key Protection:** Business endpoints under `/api/*` require the `x-api-key` request header.

---

## Architecture & Tech Stack

| Layer | Technology | Deployment Target |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 6, TypeScript 5.7, Tailwind CSS 3.4, Lucide React | **Railway / Docker Nginx 1.27** (Independent web service with its own public URL) |
| **Backend** | Node.js 22, Express 4, TypeScript 5.7, Prisma ORM 6 | **Railway / Docker Node 22** (Independent Node.js API service with its own public URL) |
| **Database** | MySQL 8.4 (ACID Transactions) | **Railway MySQL / Docker MySQL 8.4** (Managed or containerized instance) |
| **Testing** | Vitest 3, Supertest | Unit, security, and route integration test suites |
| **CI / CD** | GitHub Actions | Automated test, build, Docker verification, and deploy pipeline |

The formal data contract, REST API endpoints, and system boundaries are specified in [`CONTRACT.md`](./CONTRACT.md).

---

## Running Locally

### Prerequisites
* Node.js 22+ and npm.
* MySQL 8.4 running locally (e.g., Laragon or a local MySQL service), or Docker Desktop for containerized execution.
* Git and cURL.

### Option A: Docker Compose (Recommended)

1. Copy the root environment template:
   ```bash
   cp .env.example .env
   ```
2. Build and start all services (`db`, `backend`, `frontend`):
   ```bash
   docker compose up -d --build
   ```
3. Optional: seed sample data (6 equipment records in various maintenance states):
   ```bash
   make seed
   # or:
   docker compose exec backend npx prisma db seed
   ```

Default service URLs:
* **Frontend:** `http://localhost:80`
* **Backend API:** `http://localhost:4000`
* **Health Check:** `http://localhost:4000/health`

### Option B: Manual Local Development

#### 1. Configure environment files

**Backend (`backend/.env`):**
```env
PORT=4000
NODE_ENV=development
DATABASE_URL="mysql://root:@localhost:3306/equipos_mineros"
CORS_ORIGIN="http://localhost:5173"
API_KEY="mining_secret_key_2026"
RUN_SEED=false
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL="http://localhost:4000"
VITE_API_KEY="mining_secret_key_2026"
```

#### 2. Database and Backend setup

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run db:seed    # Optional: loads 6 sample equipment records
npm run dev
```
The backend will be available at `http://localhost:4000` and the health check at `http://localhost:4000/health`.

#### 3. Start the Frontend

In another terminal:
```bash
cd frontend
npm install
npm run dev
```
The web application will be accessible at `http://localhost:5173`.

### Running Automated Tests

The backend test suite in `backend/tests/` covers domain maintenance rules (`unit/maintenanceRules.test.ts`), API key authentication (`unit/apiKeyAuth.test.ts`), and API route integration (`integration/routes.test.ts`):

```bash
cd backend
npm test
# or from the repository root:
make test
```

---

## Database Seeding & Persistence (`RUN_SEED`)

The `RUN_SEED` environment variable controls initial seeding of the 6 sample equipment records defined in the contract:

* **`RUN_SEED=false` (Default & Recommended):**
  * Protects existing database records.
  * Container startups and deployments (`./deploy.sh`, `make deploy`, or GitHub Actions) run `prisma migrate deploy`, applying schema migrations without wiping or altering existing data.
* **`RUN_SEED=true` (Initial One-Time Use Only):**
  * When deploying to an empty database for the first time, set `RUN_SEED=true` to preload the 6 sample records.
  * **Important:** Reset `RUN_SEED=false` (or remove the variable) after the first deployment so subsequent restarts do not reset data.
* **On-Demand Manual Seeding:**
  ```bash
  make seed
  # or with Docker directly:
  docker compose exec backend npx prisma db seed
  ```

---

## Automated Deployment (`./deploy.sh` / `make deploy`)

Run the full automated local/VPS deployment pipeline from the repository root:

```bash
./deploy.sh
# or:
make deploy
```

### Phases executed by `./deploy.sh`
1. **Pre-flight Check:** Verifies required tools (`node`, `npm`, `git`, `curl`, `docker`), ensures the Docker daemon is running, and validates `.env` variables (auto-generating `.env` from `.env.example` if missing).
2. **Automated Tests:** Ensures MySQL is running and executes `npm test` (Vitest) in `backend/`. Aborts on any failure.
3. **Build:** Builds multi-stage Docker images for the backend (`node:22-alpine`) and frontend (`nginx:1.27-alpine`).
4. **Database Migrations:** Waits for MySQL 8.4 to report `healthy` and runs `prisma migrate deploy`.
5. **Service Startup:** Orchestrates containers with `docker compose up -d --remove-orphans`.
6. **Live Smoke Tests:**
   * Verifies `GET /health` returns HTTP `200` and `"status":"healthy"`.
   * Verifies `GET /api/equipos` with `x-api-key` returns HTTP `200`.
   * Verifies `GET /api/equipos` without an API key is rejected with HTTP `401`.
   * Verifies the Nginx frontend responds with HTTP `200`.
7. **Automatic Rollback on Failure:** Uses `trap 'rollback' ERR INT TERM` to stop unstable application containers while preserving the database container and volume.

---

## CI/CD Pipeline (GitHub Actions)

The workflow in [`.github/workflows/ci-cd.yml`](./.github/workflows/ci-cd.yml) runs on every `push` or `pull_request` to `main` or `master`:

1. **`test-and-build`:**
   * Spins up an ephemeral MySQL 8.4 service container with health checks.
   * Installs dependencies, generates the Prisma client, runs `prisma migrate deploy` and `prisma db seed`.
   * Builds the TypeScript backend (`npm run build`) and runs the Vitest suite (`npm test`).
   * Builds the Vite frontend SPA (`npm run build`) and uploads the `frontend-dist` artifact.
2. **`docker-verification`:**
   * Builds and starts the full stack using `docker compose up -d --build`.
   * Seeds the database and executes live smoke tests against `/health`, `/api/equipos` (200 and 401), and the Nginx frontend.
3. **`deploy`:**
   * Runs on pushes to `main` or `master` after `test-and-build` and `docker-verification` succeed.
   * When `RAILWAY_TOKEN` is configured in GitHub Secrets, deploys the `backend` and `frontend` services via Railway CLI.

---

## Railway Deployment (Two Independent Public URLs)

In Railway, the system runs as three linked services:

1. **Backend Service (`backend`):** `node:22-alpine` container running Express and Prisma, exposing its own public HTTPS URL and connecting to MySQL over the private network (`${{MySQL.DATABASE_URL}}`).
2. **Frontend Service (`frontend`):** `nginx:1.27-alpine` container serving the compiled Vite SPA on its own public HTTPS URL, configured with `VITE_API_URL` and `VITE_API_KEY`.
3. **Database Service (`MySQL`):** Managed MySQL 8.4 instance with persistent storage.

---

## Engineering Practices

* **Spec-Driven Development:** API endpoints, database models, validation rules, and system boundaries were specified in [`CONTRACT.md`](./CONTRACT.md) prior to implementation, backed by strict TypeScript (`"strict": true`) across frontend and backend.
* **Data Consistency:** Maintenance registration and hour-meter cycle resets execute inside `prisma.$transaction` to guarantee atomic updates.
* **Operational Resilience:** Automated deployments use strict bash error handling (`set -euo pipefail`), health-checked container dependencies, and automatic rollback traps.
* **AI-Assisted Development:** Built with **Google Antigravity** as a technical copilot under human architectural review and verification.
