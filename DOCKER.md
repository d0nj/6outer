# Docker

Run 9Router in a container. Published image: [`ghcr.io/d0nj/9router`](https://github.com/d0nj/9router/pkgs/container/9router) — `linux/amd64`.

---

# 👤 For Users

## Quick start

```bash
docker run -d \
  -p 20128:20128 \
  -v "$HOME/.9router:/app/data" \
  -e DATA_DIR=/app/data \
  --name 9router \
  ghcr.io/d0nj/9router:latest
```

App listens on port `20128`. Open: http://localhost:20128

## Manage container

```bash
docker logs -f 9router        # view logs
docker stop 9router           # stop
docker start 9router          # start again
docker rm -f 9router          # remove
```

## Data persistence

```bash
-v "$HOME/.9router:/app/data" \
-e DATA_DIR=/app/data
```

Without `DATA_DIR`, the app falls back to `~/.9router/` (macOS/Linux) or `%APPDATA%\9router\` (Windows). In the container, `DATA_DIR=/app/data` makes the bind mount work.

Data layout under `$DATA_DIR/`:

```text
$DATA_DIR/
├── db/
│   ├── data.sqlite       # main SQLite database
│   └── backups/          # auto backups
└── ...                   # certs, logs, runtime configs
```

Host path: `$HOME/.9router/db/data.sqlite`
Container path: `/app/data/db/data.sqlite`

## Optional env vars

```bash
docker run -d \
  -p 20128:20128 \
  -v "$HOME/.9router:/app/data" \
  -e DATA_DIR=/app/data \
  -e PORT=20128 \
  -e HOSTNAME=0.0.0.0 \
  -e DEBUG=true \
  --name 9router \
  ghcr.io/d0nj/9router:latest
```

## Optional Headroom sidecar

The 9Router image does not bundle Python or Headroom. To use Headroom in Docker, run it as a separate service and point 9Router at that proxy:

```yaml
services:
  9router:
    image: ghcr.io/d0nj/9router:latest
    ports:
      - "20128:20128"
    volumes:
      - "$HOME/.9router:/app/data"
    environment:
      DATA_DIR: /app/data
      HEADROOM_URL: http://headroom:8787
    depends_on:
      - headroom

  headroom:
    image: ghcr.io/chopratejas/headroom:latest
    ports:
      - "8787:8787"
```

In the dashboard, open `Endpoint` → `Token Saver` → `Headroom`, confirm the URL is `http://headroom:8787`, recheck status, then enable Headroom.

If Headroom runs on the Docker host instead of as a sidecar, use `http://host.docker.internal:8787` on macOS/Windows. On Linux, add `--add-host=host.docker.internal:host-gateway` or the equivalent compose `extra_hosts` entry.

## Update to latest

```bash
docker pull ghcr.io/d0nj/9router:latest
docker rm -f 9router
# re-run the quick start command
```

To pin a specific version instead of following `latest`, use a numbered image tag:

```bash
docker pull ghcr.io/d0nj/9router:0.9.1
```

---

# 🛠 For Developers

## Build image locally (test)

```bash
docker build -t 9router .

docker run --rm -p 20128:20128 \
  -v "$HOME/.9router:/app/data" \
  -e DATA_DIR=/app/data \
  9router
```

The Dockerfile uses the official Alpine and npm registries by default. Regional mirrors can be supplied when needed:

```bash
docker build \
  --build-arg ALPINE_MIRROR=mirrors.aliyun.com \
  --build-arg NPM_REGISTRY=https://registry.npmmirror.com/ \
  -t 9router .
```

## Publish (automatic via CI)

Workflow: `.github/workflows/docker-publish.yml`. It derives its mode from the ref it runs on:

- Continuous mode — every push to `master`, or a manual dispatch on a branch: builds `linux/amd64`, pushes `ghcr.io/d0nj/9router:sha-<full-commit>`, smoke-tests that image against `/api/health`, and only after the smoke test passes promotes `ghcr.io/d0nj/9router:latest` to it.
- Release mode — a version tag push (`vX.Y.Z`), or a manual dispatch on a tag: validates that the tag (without the leading `v`) equals both `package.json` and `cli/package.json` versions, builds `linux/amd64`, pushes `ghcr.io/d0nj/9router:X.Y.Z`, and smoke-tests it. Release mode does not promote `:latest`; `:latest` tracks healthy `master`, so a tag publish cannot move it backward.

Version tags are created by Release Please when a release PR is merged (see `.github/workflows/release.yml`). The `v` prefix is used only for the git tag; image tags omit it. The workflow rejects SemVer build metadata such as `v1.2.3+build.7` because the `+` form is not a valid Docker image tag.

For a deployment that must be immutable, pin the image digest instead of a mutable tag:

```bash
docker pull ghcr.io/d0nj/9router@sha256:<verified-digest>
```

GHCR publishing uses the workflow's `GITHUB_TOKEN` with package write permission.

The optional repository variables `ALPINE_MIRROR` and `NPM_REGISTRY` can override the default package mirrors used by the CI Docker build.
