# Dockerfile - Multi-stage production build [web:4][web:6][web:7]
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first for caching
COPY package*.json ./

# Install all dependencies (including dev for potential builds)
RUN npm ci --include=dev --only=production=false

# Copy source code
COPY . .

# Production optimized (no build step needed for plain JS)
RUN npm run build || true  # Optional if no build script


# Production stage - minimal runtime
FROM node:20-alpine AS production

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S indigo -u 1001

WORKDIR /app

# Copy only production dependencies
COPY package*.json ./
RUN npm ci --only=production --no-optional && \
    npm cache clean --force

# Copy app from builder
COPY --from=builder /app ./

# Ownership
RUN chown -R indigo:nodejs /app
USER indigo

EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Run non-root
CMD ["node", "server.js"]