FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev \
    && mkdir -p /app/uploads/images /app/uploads/reports \
    && chown -R node:node /app

COPY --chown=node:node . .

USER node
EXPOSE 5000
CMD ["npm", "start"]
