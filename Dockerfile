# ============================================================
# Stage 1: Build Next.js Frontend
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package descriptors
COPY package*.json tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy application source
COPY src ./src
COPY public ./public

# Build production bundle
ENV NODE_ENV=production
RUN npm run build

# ============================================================
# Stage 2: Production Execution
# ============================================================
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Copy node_modules & build artifacts
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/v1/health || exit 1

CMD ["npm", "run", "start"]
