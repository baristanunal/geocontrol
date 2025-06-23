# GeoControl Docker Setup

This directory contains all the necessary files to run GeoControl in a containerized environment using Docker Compose.

## Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose on Linux)
- At least 1GB of available RAM

## Services

The application consists of two services:

1. **Frontend** (`geocontrol-frontend`): React-based web interface
2. **Backend** (`geocontrol-backend`): Node.js/TypeScript API server with SQLite database

## Quick Start

1. **Navigate to the docker directory:**
   ```bash
   cd docker
   ```

2. **Build and start all services:**
   ```bash
   docker compose up --build
   ```

3. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5001
   - Swagger Documentation: http://localhost:5001/api/v1/doc

## Default Credentials

The system automatically creates a root admin user with these credentials:
- **Username:** `root`
- **Password:** `rootpassword`

## Useful Commands

### Start services in background:
```bash
docker compose up -d --build
```

### View logs:
```bash
docker compose logs -f
```

### Stop services:
```bash
docker compose down
```

### Reset database (removes all data):
```bash
docker compose down -v
```

### Update frontend image:
```bash
docker compose up --pull always
```

## Environment Variables

The backend service uses these environment variables:
- `DB_TYPE=sqlite`
- `DB_NAME=/app/data/database.sqlite`
- `PORT=5001`

## Data Persistence

The SQLite database is stored in a Docker volume (`sqlite_data`) to persist data between container restarts.

## Dockerfile Structure

The backend uses a simple single-stage Dockerfile that:
1. Installs all dependencies
2. Builds the TypeScript application
3. Sets up the environment
4. Runs the create-root script and starts the server

## Troubleshooting

### Port Conflicts
If ports 5001 or 5173 are already in use:
1. Stop the conflicting services
2. Or modify the port mappings in `docker-compose.yml`

### Build Issues
If the backend build fails:
1. Ensure all source files are present
2. Check that TypeScript compilation succeeds locally first
3. View build logs: `docker compose logs backend`

### Database Issues
The SQLite database is automatically created when the backend starts. If you encounter database issues:
1. Reset the database: `docker compose down -v && docker compose up --build`
2. Check backend logs: `docker compose logs backend` 