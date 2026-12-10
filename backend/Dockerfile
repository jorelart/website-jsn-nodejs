FROM node:22-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund --fetch-retries=2 --fetch-timeout=60000 --loglevel=verbose \
    && mkdir -p /app/uploads/images /app/uploads/reports \
    && chown -R node:node /app

COPY --chown=node:node . .

USER node
EXPOSE 5000
CMD ["npm", "start"]
