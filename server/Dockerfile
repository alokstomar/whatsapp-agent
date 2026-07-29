# ============================================================
# Stage 1: Build NestJS Backend Server
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package descriptors
COPY package*.json tsconfig.json nest-cli.json ./
COPY prisma ./prisma

# Install dependencies
RUN npm ci

# Copy application source
COPY src ./src

# Generate Prisma client & compile NestJS TypeScript
RUN npx prisma generate
RUN npm run build

# ============================================================
# Stage 2: Production Execution
# ============================================================
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Copy node_modules & build output
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/api/v1/health || exit 1

CMD ["node", "dist/main"]
