# --- Stage 1: Build Stage ---
FROM node:22-alpine AS builder
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install all dependencies (including devDependencies for tsc)
RUN npm ci

# Copy source code and config files
COPY tsconfig.json ./
COPY src/ ./src/

# Compile TypeScript to JavaScript (this also catches type errors during build)
RUN npm run build

# --- Stage 2: Production Runtime Stage ---
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copy package files
COPY package*.json ./

# Install ONLY production dependencies to keep the image small
RUN npm ci --only=production

# Copy compiled JavaScript code from the builder stage
COPY --from=builder /app/dist ./dist

# Expose your application port (change 3000 to your server port)
EXPOSE 5000

# Start the application using node natively
CMD ["node", "dist/src/index.js"]
