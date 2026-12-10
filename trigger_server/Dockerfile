FROM node:24-alpine AS base
WORKDIR /app
RUN npm install -g typescript
RUN apk add --no-cache ffmpeg
RUN apk add --no-cache yt-dlp

FROM base AS installer

COPY package.json /tmp/development/
COPY package-lock.json /tmp/development/
WORKDIR /tmp/development
RUN npm ci

COPY package.json /tmp/production/
COPY package-lock.json /tmp/production/
WORKDIR /tmp/production
RUN npm ci --omit=dev

FROM base AS builder

COPY --from=installer /tmp/development/node_modules node_modules
COPY ./src src
COPY ./tsconfig.json .
RUN tsc

FROM base AS deliverable

COPY --from=installer /tmp/production/node_modules node_modules
COPY --from=builder /app/dist .

ENTRYPOINT ["node", "index.js"]