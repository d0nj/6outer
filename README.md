# 9Router

9Router is a local AI routing gateway and dashboard that provides a single OpenAI-compatible endpoint (`/v1`) and routes requests across multiple upstream providers.

## Quick start

### Docker (recommended)

Published image: `ghcr.io/d0nj/9router:latest` (linux/amd64).

```bash
docker run -d \
  -p 20128:20128 \
  -v "$HOME/.9router:/app/data" \
  -e DATA_DIR=/app/data \
  --name 9router \
  ghcr.io/d0nj/9router:latest
```

Then open the dashboard at http://localhost:20128 and point OpenAI-compatible clients at the base URL `http://localhost:20128/v1`.

Manage the container with:

```bash
docker logs -f 9router        # view logs
docker stop 9router           # stop
docker start 9router          # start again
docker rm -f 9router          # remove
```

To update to the latest image, pull it again, remove the old container, and re-run the quick start command above:

```bash
docker pull ghcr.io/d0nj/9router:latest
docker rm -f 9router
```

Data persistence: the `-v "$HOME/.9router:/app/data"` bind mount plus `-e DATA_DIR=/app/data` keeps all state on the host. Without `DATA_DIR`, the app falls back to `~/.9router/` (macOS/Linux) or `%APPDATA%\9router\` (Windows). The main database lives at `$DATA_DIR/db/data.sqlite` (container path: `/app/data/db/data.sqlite`), alongside auto-backups under `$DATA_DIR/db/backups/`.

Alternatively, use the included `docker-compose.yml`. It runs the same image with a named `9router-data` volume mounted at `/app/data`, reads settings from a local `.env` file (see [Configuration](#configuration) below), and also defines an optional Headroom sidecar service:

```yaml
services:
  9router:
    image: ghcr.io/d0nj/9router:latest
    container_name: 9router
    restart: always
    ports:
      - "20128:20128"
    volumes:
      - 9router-data:/app/data
    env_file:
      - .env
    environment:
      DATA_DIR: /app/data
      PORT: "20128"
      HOSTNAME: "0.0.0.0"
      NODE_ENV: production
      HEADROOM_URL: http://headroom:8787
    depends_on:
      - headroom

  headroom:
    image: ghcr.io/chopratejas/headroom:latest
    container_name: headroom
    restart: always
    ports:
      - "127.0.0.1:8787:8787"

volumes:
  9router-data:
    name: 9router-data
```

See [DOCKER.md](DOCKER.md) for the full Docker guide, including optional environment variables, the Headroom sidecar, pinning a specific image version, and building the image locally.

### CLI (npm)

Install the CLI package and start the server with the `9router` command:

```bash
npm i -g 9router
9router
```

The CLI package name is currently still `9router` (see `cli/package.json`); no rename has been applied yet. It requires Node.js >= 20.18.1.

Once running, use `http://localhost:20128/v1` as the base URL for OpenAI-compatible clients, and open http://localhost:20128 for the dashboard. For example, list the available models through the local endpoint:

```bash
curl http://localhost:20128/v1/models
```

## What it does

- Provides a single OpenAI-compatible API at `/v1` for CLI tools and other clients.
- Translates requests and responses between provider formats.
- Supports model combos: a sequence of models tried in order, with fallback when one fails.
- Supports account-level fallback across multiple accounts for the same provider.
- Manages provider connections using either OAuth or API keys.
- Provides a dashboard for managing providers, keys, model aliases, combos, and settings.
- Tracks usage and cost, and can record request logs.

## Configuration

Copy [.env.example](.env.example) to `.env` (or pass the variables with `-e` when using `docker run`) and set at least the essential variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | Port the server listens on (default in `.env.example`: `20128`). |
| `DATA_DIR` | Directory for persistent data (database, backups, certs, logs). In Docker this is `/app/data`, backed by your volume or bind mount. |
| `JWT_SECRET` | Secret used to sign dashboard session tokens. Set a long random value of your own. |
| `INITIAL_PASSWORD` | Initial dashboard password. **Change it from the default example value (`change-me`) before using the dashboard.** |
| `API_KEY_SECRET` | Secret for endpoint proxy API keys. Set your own value. |

Do not deploy with the placeholder values shipped in `.env.example` (`JWT_SECRET=change-me-to-a-long-random-secret`, `INITIAL_PASSWORD=change-me`).

See [.env.example](.env.example) for the full list of supported variables, including optional proxy and observability settings.

## Documentation

- Architecture and design summary: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Docker usage and publishing: [DOCKER.md](DOCKER.md)

## Fork origin / Credits

This repository is a maintained fork of [9Router](https://github.com/decolua/9router) by decolua, continued as a standalone project under its own releases and container images. Original work © 2024–2026 decolua and contributors, used under the MIT License — see [LICENSE](LICENSE); that notice is retained in all distributions. Issues, pull requests, and updates for this fork belong in this repository, not upstream.

## License

MIT — see [LICENSE](LICENSE). The upstream copyright notice (`Copyright (c) 2024-2026 decolua and contributors`) is retained in `LICENSE` and in all distributions of this software.
