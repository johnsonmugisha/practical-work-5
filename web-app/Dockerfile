# ---- build stage: install, test and build with Node.js ----
FROM node:22-alpine AS builder
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY site.js ./
COPY test ./test
ARG RELEASE_VERSION=dev
ENV RELEASE_VERSION=${RELEASE_VERSION}
RUN npm test && npm run build

# ---- runtime stage: small Nginx image with only the built page ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /src/public/ /usr/share/nginx/html/
EXPOSE 80
