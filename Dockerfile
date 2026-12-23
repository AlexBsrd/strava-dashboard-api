FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY api api
COPY src src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
