# Local infrastructure

This repository builds the storefront independently with Node 24. Its checked-in API contract supports a client-only clone. The container serves the built `dist` directory, original brand/product images, and self-hosted font files through Nginx. Templates only build local images; they contain no registry login, upload, publishing, or deployment steps.

## Development and API settings

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Vite serves `http://127.0.0.1:5173` and proxies `/api` to `API_PROXY_TARGET`, which defaults to `http://127.0.0.1:3000`. Restart the dev server after changing its environment.

The three API variables serve different stages:

| Variable            | Used by                                  | Default                            | Change takes effect |
| ------------------- | ---------------------------------------- | ---------------------------------- | ------------------- |
| `API_PROXY_TARGET`  | Vite development server                  | `http://127.0.0.1:3000`            | Restart Vite        |
| `VITE_API_BASE_URL` | Browser bundle at build time             | `/api`                             | Rebuild client      |
| `API_UPSTREAM`      | Nginx reverse proxy at container startup | `http://host.docker.internal:3000` | Recreate container  |

Keep `VITE_API_BASE_URL=/api` to use the same-origin proxy. Values prefixed with `VITE_` are public browser configuration. `API_UPSTREAM` is the backend origin without a trailing slash or URL path, for example `http://server:3000`; Nginx preserves `/api` and the request's query string.

## Standalone client container

Use Docker with Linux containers and Docker Compose 2.20 or newer. From this repository:

```powershell
Copy-Item .env.example .env
docker compose config
docker compose up --build -d
docker compose ps
```

Open `http://127.0.0.1:8080`. Set `CLIENT_PORT` to change the published host port. The container uses the official `nginx:stable-alpine` image, runs as `nginx`, and listens on unprivileged port 8080. `GET /healthz` checks the static server; it does not check the backend. `/api` routes to the runtime upstream, and other application routes fall back to `index.html`.

The default upstream reaches an API running on the Docker host. Compose adds `host.docker.internal:host-gateway` for Linux hosts. That API must be reachable from the container; on a Linux host, bind the API to an accessible interface such as `HOST=0.0.0.0`. The combined stack below connects over the internal Compose network.

The official Nginx entrypoint substitutes only `API_UPSTREAM` into the configuration template, leaving Nginx variables intact. `index.html` uses `Cache-Control: no-store`; fingerprinted `/assets/` files cache for a year; original public image/brand filenames cache for an hour. All image and font assets are served locally from the build output. The image writes its PID and temporary proxy files under `/tmp` and its generated configuration to an explicitly owned directory.

When changing only `API_UPSTREAM`, update `.env` and run `docker compose up -d --force-recreate`. Changing `VITE_API_BASE_URL`, source files, or assets needs `docker compose up --build -d`. `docker compose down` stops the client stack.

## Both repositories together

The optional parent `compose.yaml` assumes sibling `client/` and `server/` checkouts. From their parent directory:

```powershell
docker compose config
docker compose up --build -d
```

Open `http://127.0.0.1:8080`. The client waits for the API healthcheck and proxies `/api` to `http://server:3000`. SQLite data lives in the server's named volume. The parent folder does not need to be a Git repository; each checkout retains its own canonical infrastructure files.

For the optional PostgreSQL profile, follow the server's infrastructure guide to set `DATABASE_DRIVER=postgres` and a `DATABASE_URL` using service name `postgres`, then run from the parent directory:

```powershell
docker compose --env-file server/.env --profile postgres config
docker compose --env-file server/.env --profile postgres up --build -d
```

Run one stack at a time when using the default host ports. These templates provide local HTTP; production domains, TLS, and hosting configuration can be added when a deployment target is chosen.

## CI and verification

`.github/workflows/ci.yml` runs on pull requests, pushes to `main`, and manual dispatch. It uses this repository's lockfile with `npm ci`, then runs lint, types, architecture checks, tests, generated API consistency, a production build, and a Docker build without pushing the image. It has only `contents: read` permission and needs no configured secrets. Action major versions were checked against the official [checkout](https://github.com/actions/checkout) and [setup-node](https://github.com/actions/setup-node) READMEs. Nginx runtime substitution follows the [official image documentation](https://hub.docker.com/_/nginx).

Local preparation verified the standalone and combined Compose models, including both SQLite and PostgreSQL profile settings. Docker's Linux daemon was unavailable, so image builds, container healthchecks, Nginx configuration/proxy behavior, and real PostgreSQL execution were not run locally. GitHub Actions has not been executed by preparing this template.
