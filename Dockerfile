FROM node:24-alpine AS build
WORKDIR /work
RUN --mount=type=bind,target=/source --mount=type=tmpfs,target=/work --mount=type=secret,id=ca \
    set -eu; if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; \
    cd /work; cp -R /source/. .; npm ci --cache /work/.cache --no-audit --fetch-retries=1; \
    npm run build; npm run build:api; mkdir /release; cp -R dist dist-server /release/

FROM node:24-alpine AS api
COPY --from=build --chown=node:node /release/dist-server /app
ENV HOST=0.0.0.0 PORT=8787 MODEL_DIR=/models
USER node
CMD ["node","/app/server.mjs"]

FROM caddy:2-alpine AS web
COPY --from=build /release/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
