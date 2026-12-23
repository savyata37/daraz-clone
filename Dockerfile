FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/build ./build
COPY src/server.js ./src/server.js
COPY src/USERID.csv ./src/USERID.csv
COPY public/inventory.json ./public/inventory.json

EXPOSE 3000
CMD ["node", "src/server.js"]
