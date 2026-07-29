# WhatsApp Employee Automation Platform
## Production Deployment, DevOps & Operational Playbook

---

### 1. 🏗️ Local & Production Docker Compose Deployment

#### Prerequisites
- Docker (v24.0+) & Docker Compose (v2.20+)
- Domain name pointed to your server IP (for SSL/TLS)

#### Quickstart Deployment Steps
```bash
# 1. Clone repository
git clone https://github.com/your-org/whatsapp-employee-platform.git
cd whatsapp-employee-platform

# 2. Configure Environment Files
cp .env.example .env
cp server/.env.example server/.env

# Edit server/.env with your production credentials:
# - WHATSAPP_ACCESS_TOKEN
# - WHATSAPP_PHONE_NUMBER_ID
# - WHATSAPP_WEBHOOK_VERIFY_TOKEN
# - OPENAI_API_KEY
# - POSTGRES_PASSWORD

# 3. Build & Launch Containers
docker-compose up -d --build

# 4. Run Prisma Database Migrations & Seeders
docker exec -it whatsapp_agent_backend npx prisma migrate deploy
docker exec -it whatsapp_agent_backend npm run prisma:seed

# 5. Verify Running Services
docker-compose ps
```

---

### 2. 🌐 Reverse Proxy & SSL (Let's Encrypt / Certbot)

To secure HTTP/WebSocket traffic with SSL/TLS on a Linux VPS / AWS EC2 / DigitalOcean Droplet:

```bash
# Install Certbot
sudo apt update && sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL Certificate
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
```

---

### 3. ☁️ Deploying to Cloud PaaS (Render / Railway / Render)

#### NestJS Backend (`server/`)
- **Build Command**: `cd server && npm ci && npx prisma generate && npm run build`
- **Start Command**: `cd server && node dist/main`
- **Environment Variables**: Set `DATABASE_URL`, `REDIS_HOST`, `JWT_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `OPENAI_API_KEY`.

#### Next.js Frontend (`src/`)
- **Build Command**: `npm ci && npm run build`
- **Start Command**: `npm run start`
- **Environment Variables**: Set `NEXT_PUBLIC_API_URL` to your live NestJS API URL.

---

### 4. 🗄️ Database Backup & Disaster Recovery

#### Automated Backup Script
```bash
# Grant execution permissions
chmod +x scripts/backup-db.sh

# Run Backup
./scripts/backup-db.sh
```

#### Scheduled Nightly Cron Backup (Linux)
Add to crontab (`crontab -e`):
```cron
0 2 * * * /bin/bash /path/to/whatsapp-employee-platform/scripts/backup-db.sh >> /var/log/whatsapp_db_backup.log 2>&1
```

#### Database Restoration Steps
```bash
# Restore PostgreSQL dump into container
gunzip -c backups/whatsapp_agent_backup_20260728_120000.sql.gz | docker exec -i whatsapp_agent_postgres psql -U boss_admin -d whatsapp_agent_db
```

---

### 5. 🩺 Monitoring & Operational Health Diagnostics

#### Live Healthcheck Endpoint
```http
GET http://localhost:4000/api/v1/health
```

#### Expected JSON Diagnostic Output:
```json
{
  "status": "ok",
  "version": "1.0.0",
  "environment": "production",
  "timestamp": "2026-07-28T16:00:00.000Z",
  "services": {
    "database": { "status": "up", "latencyMs": 3, "migrationVersion": "20260728_init" },
    "redis": { "status": "up", "latencyMs": 2 },
    "whatsappApi": { "status": "up", "latencyMs": 95 },
    "openAiApi": { "status": "up", "latencyMs": 240 },
    "storage": { "status": "up", "provider": "local" }
  },
  "queues": {
    "broadcast": { "waiting": 0, "active": 0, "completed": 10, "failed": 0 },
    "automation": { "waiting": 0, "active": 1, "completed": 145, "failed": 1 }
  },
  "system": {
    "memoryUsedMb": 142,
    "uptimeSeconds": 86400,
    "websocketConnections": 1
  }
}
```

---

### 6. 🔒 Production Security Verification Checklist

- [x] **Helmet Headers**: Active HTTP security headers (`X-Frame-Options`, `X-XSS-Protection`, `X-Content-Type-Options`).
- [x] **Rate Limiting**: Middleware enabled on public API endpoints.
- [x] **Webhook HMAC SHA-256 Validation**: Verified against `WHATSAPP_APP_SECRET`.
- [x] **Webhook Idempotency Locks**: Redis lock on `metaMessageId` prevents duplicate execution.
- [x] **JWT Token Rotation**: 15m Access Token expiration with 7d Refresh Token rotation.
- [x] **Optimistic Concurrency Control**: `version` field checks prevent message state overwrites.
- [x] **DTO Input Validation**: NestJS `ValidationPipe` with `whitelist: true` strips unexpected payload properties.
