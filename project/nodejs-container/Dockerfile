# Stage 1: Install dependencies (none by default, but keeps parity for future packages)
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY src/ ./

# Stage 2: Lambda provided Node.js runtime
FROM public.ecr.aws/lambda/nodejs:20
WORKDIR /var/task

COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/ ./

# Entrypoint expects <file>.<export>
CMD ["handler.handler"]
