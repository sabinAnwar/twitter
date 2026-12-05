# Milestone 5 (stretch): run the app in Docker
#   docker build . -t lets-tweet
#   docker run -p 3000:80 -e MONGODB_URI="..." -e JWT_SECRET="..." lets-tweet
# Secrets are passed when the container starts, never baked into the image.

FROM node:24 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=80
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 80
CMD ["node", "server.js"]
