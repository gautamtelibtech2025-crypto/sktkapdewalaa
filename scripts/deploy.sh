#!/usr/bin/env bash
# ═══════════════════════════════════════════════
# SKT KAPDEWALA — Production Deploy Script
# Usage: bash scripts/deploy.sh [service]
# ═══════════════════════════════════════════════

set -euo pipefail

SERVICE=${1:-all}
COMPOSE_FILE="docker-compose.yml"
LOG_FILE="logs/deploy-$(date +%Y%m%d-%H%M%S).log"

mkdir -p logs

log() { echo "[$(date '+%H:%M:%S')] $*" | tee -a "$LOG_FILE"; }
error() { log "ERROR: $*"; exit 1; }
success() { log "✓ $*"; }

log "═══════════════════════════════════════"
log "SKT KAPDEWALA — Deploy Script"
log "Service: $SERVICE"
log "═══════════════════════════════════════"

# Check dependencies
command -v docker >/dev/null 2>&1 || error "Docker not found"
command -v docker-compose >/dev/null 2>&1 || docker compose version >/dev/null 2>&1 || error "Docker Compose not found"

# Check env files
[[ -f backend/.env ]] || error "backend/.env not found. Copy from backend/.env.example"

deploy_all() {
  log "Pulling latest code..."
  git pull origin main

  log "Building images..."
  docker compose -f "$COMPOSE_FILE" build --no-cache

  log "Starting infrastructure services..."
  docker compose -f "$COMPOSE_FILE" up -d postgres redis meilisearch
  sleep 5

  log "Running database migrations..."
  docker compose -f "$COMPOSE_FILE" run --rm backend sh -c "npx prisma migrate deploy"
  success "Migrations complete"

  log "Starting all services..."
  docker compose -f "$COMPOSE_FILE" up -d
  sleep 3

  log "Checking health..."
  for i in {1..10}; do
    if curl -sf http://localhost:4000/api/health > /dev/null 2>&1; then
      success "Backend healthy"
      break
    fi
    log "Waiting for backend... ($i/10)"
    sleep 3
  done

  success "All services deployed!"
  docker compose -f "$COMPOSE_FILE" ps
}

deploy_backend() {
  log "Deploying backend only..."
  docker compose -f "$COMPOSE_FILE" build backend
  docker compose -f "$COMPOSE_FILE" run --rm backend sh -c "npx prisma migrate deploy"
  docker compose -f "$COMPOSE_FILE" up -d backend
  success "Backend deployed"
}

deploy_frontend() {
  log "Deploying frontend only..."
  docker compose -f "$COMPOSE_FILE" build frontend
  docker compose -f "$COMPOSE_FILE" up -d frontend
  success "Frontend deployed"
}

case "$SERVICE" in
  all)      deploy_all ;;
  backend)  deploy_backend ;;
  frontend) deploy_frontend ;;
  admin)
    docker compose -f "$COMPOSE_FILE" build admin
    docker compose -f "$COMPOSE_FILE" up -d admin
    success "Admin deployed"
    ;;
  rollback)
    log "Rolling back to previous version..."
    git checkout HEAD^
    deploy_all
    ;;
  *)
    echo "Usage: $0 [all|backend|frontend|admin|rollback]"
    exit 1
    ;;
esac

log "Deploy complete. Log: $LOG_FILE"
