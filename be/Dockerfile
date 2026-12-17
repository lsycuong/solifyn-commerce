FROM node:22-alpine AS builder

# Install pnpm globally
RUN npm install -g pnpm

WORKDIR /app

# Copy package configurations including .npmrc and pnpm-workspace.yaml to bypass checks
COPY package.json pnpm-lock.yaml .npmrc pnpm-workspace.yaml ./

# Install all dependencies (including devDependencies to build NestJS)
RUN pnpm install --frozen-lockfile

# Copy Prisma schema and generate Prisma client
COPY prisma ./prisma
RUN pnpm prisma generate

# Copy all source files and build the NestJS project
COPY . .
RUN pnpm run build

# Production runner stage
FROM node:22-alpine AS runner

# Install pnpm globally
RUN npm install -g pnpm

WORKDIR /app

# Copy built files and node_modules from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

# Expose NestJS backend port
EXPOSE 8000

# Set environment to production
ENV NODE_ENV=production

# Start the application
CMD ["node", "dist/main"]
