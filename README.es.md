# Registro de Equipos Mineros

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

[English](README.md) | Español

> **Nota:** Este proyecto fue desarrollado como un reto técnico para una postulación laboral.

Sistema integral para el control de horas de uso (horómetro), seguimiento de ciclos de mantenimiento preventivo y registro histórico de intervenciones en maquinaria minera.

El proyecto está diseñado bajo una arquitectura desacoplada (Frontend y Backend independientes), con despliegue automatizado en un solo comando (`./deploy.sh`) y configuración lista para contenedores mediante Docker Compose o Railway.

---

## Qué hace la aplicación

* **Gestión de Equipos (CRUD):** Registro, consulta, edición y eliminación de maquinaria en tres categorías (`camion`, `excavadora`, `perforadora`). Cada equipo cuenta con un código único y una lectura de horómetro acumulado.
* **Cálculo de Mantenimiento Preventivo:** Monitorea las horas de operación transcurridas desde el último servicio según el tipo de equipo:
  * **Camión (`camion`):** intervalo de 500 horas.
  * **Excavadora (`excavadora`):** intervalo de 250 horas.
  * **Perforadora (`perforadora`):** intervalo de 300 horas.
  * Cuando `horometro_actual - horometro_ultimo_mantenimiento >= intervalo`, el sistema reporta el estado **"Requiere mantenimiento"**.
* **Historial y Reinicio de Ciclo:** Permite registrar cada intervención técnica (fecha, técnico, descripción y lectura de horómetro). Dentro de una transacción atómica de base de datos (`prisma.$transaction`), se guarda el registro histórico y se actualiza la base del horómetro de mantenimiento, reiniciando el ciclo operativo del equipo.
* **Diagnóstico del Sistema:** Endpoint dedicado `GET /health` que verifica la disponibilidad del proceso y la conectividad activa con la base de datos relacional.
* **Protección con API Key:** Los endpoints de negocio bajo `/api/*` requieren la cabecera `x-api-key`.

---

## Arquitectura y Stack Tecnológico

| Capa | Tecnología | Plataforma de Publicación |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 6, TypeScript 5.7, Tailwind CSS 3.4, Lucide React | **Railway / Docker Nginx 1.27** (Servicio web independiente con URL pública propia) |
| **Backend** | Node.js 22, Express 4, TypeScript 5.7, Prisma ORM 6 | **Railway / Docker Node 22** (Servicio API Node.js con URL pública independiente) |
| **Base de Datos** | MySQL 8.4 (Transacciones ACID) | **Railway MySQL / Docker MySQL 8.4** (Instancia gestionada o contenerizada) |
| **Pruebas** | Vitest 3, Supertest | Suites de pruebas unitarias, de seguridad y de integración |
| **CI / CD** | GitHub Actions | Pipeline automatizado de pruebas, compilación, verificación Docker y despliegue |

El contrato formal de datos, endpoints de la API REST y límites del sistema se encuentran detallados en [`CONTRACT.md`](./CONTRACT.md).

---

## Cómo levantarlo en local

### Prerrequisitos
* Node.js 22+ y npm.
* MySQL 8.4 corriendo localmente (por ejemplo mediante Laragon o servicio local), o Docker Desktop para ejecución contenerizada.
* Git y cURL.

### Opción A: Docker Compose (Recomendado)

1. Copiar la plantilla de variables de entorno en la raíz:
   ```bash
   cp .env.example .env
   ```
2. Construir e iniciar todos los servicios (`db`, `backend`, `frontend`):
   ```bash
   docker compose up -d --build
   ```
3. Opcional: poblar datos de prueba (6 equipos en distintos estados de mantenimiento):
   ```bash
   make seed
   # o directamente:
   docker compose exec backend npx prisma db seed
   ```

URLs por defecto:
* **Frontend:** `http://localhost:80`
* **Backend API:** `http://localhost:4000`
* **Health Check:** `http://localhost:4000/health`

### Opción B: Desarrollo local manual

#### 1. Configurar archivos de entorno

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

#### 2. Base de datos y dependencias del Backend

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run db:seed    # Opcional: carga 6 equipos de prueba
npm run dev
```
El backend estará disponible en `http://localhost:4000` y el health check en `http://localhost:4000/health`.

#### 3. Levantar el Frontend

En otra terminal:
```bash
cd frontend
npm install
npm run dev
```
La aplicación web estará accesible en `http://localhost:5173`.

### Ejecutar Pruebas Automatizadas

La suite de pruebas en `backend/tests/` cubre las reglas de mantenimiento (`unit/maintenanceRules.test.ts`), autenticación por API Key (`unit/apiKeyAuth.test.ts`) e integración de rutas (`integration/routes.test.ts`):

```bash
cd backend
npm test
# o desde la raíz del repositorio:
make test
```

---

## Sembrado de Datos y Persistencia (`RUN_SEED`)

La variable de entorno `RUN_SEED` controla la carga inicial de los 6 equipos de prueba definidos en el contrato:

* **`RUN_SEED=false` (Valor por defecto y recomendado):**
  * Protege la integridad de los registros existentes.
  * Los arranques de contenedor y despliegues (`./deploy.sh`, `make deploy` o GitHub Actions) ejecutan `prisma migrate deploy`, aplicando cambios de esquema sin borrar ni alterar datos existentes.
* **`RUN_SEED=true` (Uso único inicial):**
  * Si la base de datos está vacía en el primer despliegue, puedes definir `RUN_SEED=true` para precargar los 6 equipos de prueba.
  * **Importante:** Vuelve a configurarlo en `RUN_SEED=false` (o elimina la variable) tras el primer arranque para evitar reiniciar datos en despliegues posteriores.
* **Sembrado manual bajo demanda:**
  ```bash
  make seed
  # o directamente con Docker:
  docker compose exec backend npx prisma db seed
  ```

---

## Despliegue Automatizado (`./deploy.sh` / `make deploy`)

El despliegue automatizado completo se ejecuta desde la raíz del proyecto:

```bash
./deploy.sh
# o alternativamente:
make deploy
```

### Fases ejecutadas por `./deploy.sh`
1. **Pre-flight Check:** Valida las herramientas requeridas (`node`, `npm`, `git`, `curl`, `docker`), verifica que el daemon de Docker esté activo y valida las variables en `.env` (generando `.env` desde `.env.example` si no existe).
2. **Pruebas Automatizadas:** Asegura la disponibilidad de MySQL y ejecuta `npm test` (Vitest) en `backend/`. Cancela el despliegue si alguna prueba falla.
3. **Build:** Construye imágenes Docker multi-stage para backend (`node:22-alpine`) y frontend (`nginx:1.27-alpine`).
4. **Migraciones de Base de Datos:** Espera a que MySQL 8.4 alcance estado `healthy` y aplica `prisma migrate deploy`.
5. **Publicación de Servicios:** Orquesta los contenedores con `docker compose up -d --remove-orphans`.
6. **Smoke Tests en Vivo:**
   * Verifica que `GET /health` responda HTTP `200` y `"status":"healthy"`.
   * Verifica que `GET /api/equipos` con `x-api-key` responda HTTP `200`.
   * Verifica que `GET /api/equipos` sin clave sea rechazado con HTTP `401`.
   * Verifica que el frontend en Nginx responda HTTP `200`.
7. **Rollback Automático ante Fallos:** Mediante `trap 'rollback' ERR INT TERM`, detiene los contenedores de aplicación inestables preservando el contenedor y volumen de la base de datos.

---

## Pipeline de Integración Continua (CI/CD en GitHub Actions)

El flujo en [`.github/workflows/ci-cd.yml`](./.github/workflows/ci-cd.yml) se ejecuta en cada `push` o `pull_request` hacia `main` o `master`:

1. **`test-and-build`:**
   * Levanta un contenedor de servicio efímero de MySQL 8.4 con healthcheck nativo.
   * Instala dependencias, genera el cliente Prisma, ejecuta `prisma migrate deploy` y `prisma db seed`.
   * Compila el backend TypeScript (`npm run build`) y ejecuta la suite de Vitest (`npm test`).
   * Compila el frontend SPA con Vite (`npm run build`) y guarda el artefacto `frontend-dist`.
2. **`docker-verification`:**
   * Construye y levanta la pila completa con `docker compose up -d --build`.
   * Ejecuta el sembrado de datos y smoke tests en vivo contra `/health`, `/api/equipos` (200 y 401) y el frontend en Nginx.
3. **`deploy`:**
   * Se ejecuta en eventos `push` a `main` o `master` tras superar `test-and-build` y `docker-verification`.
   * Cuando `RAILWAY_TOKEN` está configurado en GitHub Secrets, despliega los servicios `backend` y `frontend` mediante Railway CLI.

---

## Despliegue en Railway (Dos URLs Públicas Independientes)

En Railway, el sistema se estructura en tres servicios conectados:

1. **Servicio Backend (`backend`):** Contenedor `node:22-alpine` con Express y Prisma, expuesto en su propia URL HTTPS pública y conectado a MySQL por red privada (`${{MySQL.DATABASE_URL}}`).
2. **Servicio Frontend (`frontend`):** Contenedor `nginx:1.27-alpine` que sirve la SPA compilada de Vite en su propia URL HTTPS pública, configurado con `VITE_API_URL` y `VITE_API_KEY`.
3. **Servicio Base de Datos (`MySQL`):** Instancia gestionada de MySQL 8.4 con volumen persistente.

---

## Prácticas de Ingeniería

* **Spec-Driven Development:** Los endpoints de la API, modelos de base de datos, reglas de validación y límites del sistema se definieron en [`CONTRACT.md`](./CONTRACT.md) antes de la implementación, respaldados por tipado estricto en TypeScript (`"strict": true`) en frontend y backend.
* **Consistencia de Datos:** El registro de mantenimiento y el reinicio del ciclo del horómetro se ejecutan dentro de `prisma.$transaction` para garantizar actualizaciones atómicas.
* **Resiliencia Operativa:** Los scripts de despliegue aplican manejo estricto de errores en bash (`set -euo pipefail`), dependencias con healthcheck y rutinas de reversión automática.
* **Desarrollo Asistido por IA:** Desarrollado con **Google Antigravity** como copiloto técnico bajo supervisión y criterio de arquitectura humana.
