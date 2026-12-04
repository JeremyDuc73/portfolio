FROM node:26-alpine

# build tools, in case better-sqlite3 has no prebuilt binary for this Node version
RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 3333

CMD ["npx", "tsx", "watch", "src/server.ts"]
