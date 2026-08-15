# Multi-stage Dockerfile for RLHF Labeling & Data Export Tool

# Stage 1: Build React Client
FROM node:20-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: Final Node.js App Server
FROM node:20-alpine
WORKDIR /app

# Install curl for container healthcheck
RUN apk add --no-cache curl

# Copy server dependencies and code
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm install --production

WORKDIR /app
COPY server/ ./server/
COPY scripts/ ./scripts/
COPY downstream/ ./downstream/

# Copy built React client assets into client/dist
COPY --from=client-builder /app/client/dist ./client/dist

# Expose port
EXPOSE 8000

# Set Environment Defaults
ENV PORT=8000
ENV NODE_ENV=production

# Healthcheck definition
HEALTHCHECK --interval=5s --timeout=5s --retries=5 \
  CMD curl -f http://localhost:8000/health || exit 1

# Command to start application
CMD ["npm", "--prefix", "server", "start"]
