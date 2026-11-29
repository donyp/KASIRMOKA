# ---------- Build Stage ----------
FROM node:20-alpine AS builder

WORKDIR /app

# Cache bust to force fresh install
ARG CACHEBUST=1

# Install OpenSSL (required by Prisma)
RUN apk add --no-cache openssl

# Clean any cached lock files and node_modules
RUN rm -f package-lock.json yarn.lock pnpm-lock.yaml

# Install dependencies (fresh, no platform-specific lock file)
COPY package.json ./
RUN npm install --no-audit --no-fund --ignore-scripts

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner

WORKDIR /app

# Install OpenSSL (required by Prisma)
RUN apk add --no-cache openssl

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built files
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

# Set permission
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose port
EXPOSE 3000

# Start Next.js
CMD ["npm", "start"]
