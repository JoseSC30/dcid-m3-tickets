FROM node:22-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY schema.sql ./
RUN mkdir -p /app/pdfs && chown node:node /app/pdfs

USER node
CMD ["node", "src/server.js"]
