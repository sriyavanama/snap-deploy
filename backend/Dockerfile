# Multi-stage Docker build for Node.js backend
FROM node:18-alpine AS base

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apk add --no-cache \
    curl \
    git \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# Copy package files
COPY package*.json ./

# Create user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Development stage
FROM base AS development

# Install all dependencies (including dev dependencies)
RUN npm ci --include=dev

# Copy source code
COPY . .

# Change ownership to nodejs user
RUN chown -R nodejs:nodejs /app
USER nodejs

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Start development server with hot reload
CMD ["npm", "run", "dev"]

# Production dependencies stage
FROM base AS prod-deps

# Set NODE_ENV to production
ENV NODE_ENV=production

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Build stage
FROM base AS build

# Install all dependencies for building
RUN npm ci --include=dev

# Copy source code
COPY . .

# Build the application (if you have a build process)
RUN npm run build 2>/dev/null || echo "No build script found, skipping..."

# Production stage
FROM node:18-alpine AS production

# Set NODE_ENV
ENV NODE_ENV=production
ENV PORT=3001

# Create app directory
WORKDIR /app

# Install system dependencies for production
RUN apk add --no-cache curl dumb-init && \
    rm -rf /var/cache/apk/*

# Create nodejs user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy production dependencies
COPY --from=prod-deps --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copy application code
COPY --from=build --chown=nodejs:nodejs /app/src ./src
COPY --from=build --chown=nodejs:nodejs /app/package*.json ./

# Create logs directory
RUN mkdir -p /app/logs && chown -R nodejs:nodejs /app

# Switch to nodejs user
USER nodejs

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "src/server.js"]

# Labels for metadata
LABEL maintainer="SnapDeploy Team <team@snapdeploy.com>" \
      version="1.0.0" \
      description="SnapDeploy Backend API" \
      org.opencontainers.image.title="SnapDeploy Backend" \
      org.opencontainers.image.description="Serverless Multi-Cloud DevOps Platform Backend" \
      org.opencontainers.image.url="https://github.com/yourusername/snapdeploy" \
      org.opencontainers.image.source="https://github.com/yourusername/snapdeploy" \
      org.opencontainers.image.vendor="SnapDeploy Team" \
      org.opencontainers.image.licenses="MIT"