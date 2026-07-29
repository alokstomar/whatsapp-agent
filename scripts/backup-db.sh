#!/usr/bin/env bash
# ============================================================
# PostgreSQL Automated Backup & Retention Script
# ============================================================

set -e

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/whatsapp_agent_backup_${TIMESTAMP}.sql.gz"
RETENTION_DAYS=14

# Ensure backup directory exists
mkdir -p "${BACKUP_DIR}"

echo "📦 Starting PostgreSQL database backup..."

# Execute pg_dump inside Docker container
docker exec whatsapp_agent_postgres pg_dump -U boss_admin -d whatsapp_agent_db | gzip > "${BACKUP_FILE}"

echo "✅ Backup complete: ${BACKUP_FILE}"

# Enforce Retention Policy (delete backups older than 14 days)
echo "🧹 Pruning backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -type f -name "whatsapp_agent_backup_*.sql.gz" -mtime +${RETENTION_DAYS} -delete

echo "🎉 Backup workflow finished successfully!"
