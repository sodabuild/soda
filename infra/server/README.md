# sodalabs.org on Derek's home server

The whole site and the Alpenglow test network run here, as one Docker Compose
project that follows Derek's server runbook (Docker Compose, Traefik, no host
ports, secrets in `.env`).

```
sodalabs.org, www  -> Cloudflare -> soda-tunnel -> Traefik -> soda-web  (3000)
docs.soda.build    -> Cloudflare -> soda-tunnel -> Traefik -> soda-docs (3001)
soda.build, www    -> redirect to sodalabs.org (Traefik)
rpc.soda.build     -> Cloudflare -> soda-tunnel -> Traefik -> soda-alpenglow-node (8899 HTTP, 8900 WebSocket)
rpc.sodalabs.org   (same node, kept so older links keep working)
```

| Container | What it does |
|---|---|
| `soda-alpenglow-node` | `solana-test-validator --alpenglow` (Agave 4.3.2) with the Yellowstone gRPC plugin v16.1.5. Public JSON RPC and WebSocket at `rpc.soda.build` (also `rpc.sodalabs.org`). gRPC (10000) is not routed. |
| `soda-web` | The Next.js site (`apps/web`). It reads the node directly: `http://node:8899` and gRPC `node:10000`. |
| `soda-docs` | The documentation site (`apps/docs`) at `docs.soda.build`. |
| `soda-tunnel` | `cloudflared` for the tunnel `soda-labs` in the Cloudflare account that owns `sodalabs.org`. Derek's own tunnel is not used. |

## Public RPC limits

| Limit | Where |
|---|---|
| 30 requests per second per client IP, burst 60 | Traefik `ratelimit`, keyed on `CF-Connecting-IP` |
| 10 requests in flight per client IP | Traefik `inflightreq` |
| Faucet: 1 SOL per request, 50 SOL per minute in total | `node/entrypoint.sh`. A refused airdrop still returns a signature: a memo-only transaction that moves 0 SOL. |

## Two settings that are not defaults

1. **seccomp.** Agave 4.3.2 stops on Linux unless `io_uring` works
   (`assertion failed: io_uring_supported()`). Docker's default seccomp
   profile blocks `io_uring`. `node/seccomp-io_uring.json` is Docker
   v29.6.2's default profile with only `io_uring_setup`, `io_uring_enter`
   and `io_uring_register` added. It applies to the node container only,
   which runs as a non-root user with `no-new-privileges`.
2. **Bind address.** `--bind-address 0.0.0.0` panics in gossip
   (`UnspecifiedIpAddr`), and this version has no separate RPC address flag.
   The entrypoint binds to the container's own IP, so the node must stay on
   one Docker network.

The node logs at `warn` level, and Docker keeps at most 3 files of 20 MB for
each container, because images and logs are on the server's main disk.

## Server layout

| Item | Path |
|---|---|
| Project | `/srv/projects/soda`, a git clone of `sodabuild/soda` (public, no credentials). Compose runs from `infra/server/` inside it, with the fixed project name `soda`. |
| Ledger | `/mnt/Storage1/app-data/soda/alpenglow-ledger`, owned by UID 10001 (`sol` in the node image) |
| Secrets | `infra/server/.env` (mode 600), `infra/server/tunnel/credentials.json` (mode 600). Git ignores them, and `git reset --hard` does not touch ignored files. |
| Deploy state and log | `/mnt/Storage1/app-data/soda/deploy/` (`last-commit`, `deploy.log`) |

## Deploy: automatic on every push to main

A cron job on the server runs `deploy.sh` every minute:

1. `git fetch`. If `origin/main` has a commit that was not deployed yet, `git reset --hard` to it.
2. Rebuild `tunnel/config.yml` from the example, keeping the tunnel id. Restart the tunnel only if it changed.
3. `docker compose up -d --build --remove-orphans`. Docker rebuilds only what changed. If the build fails, the old containers keep running.
4. Wait until every container with a health check is healthy, then remove the SODA images the rebuild replaced.

Each commit is tried once. A failed commit is logged and not retried; the
next push tries again. Nothing on GitHub has access to the server: the
server pulls a public repository.

The cron line (user `derek2403`, `crontab -l`):

```
* * * * * flock -n /tmp/soda-deploy.lock /srv/projects/soda/infra/server/deploy.sh
```

Useful commands on the server:

```bash
tail -f /mnt/Storage1/app-data/soda/deploy/deploy.log   # watch a deploy
cat /mnt/Storage1/app-data/soda/deploy/last-commit      # "<sha> ok" or "<sha> failed"
/srv/projects/soda/infra/server/deploy.sh --force        # redeploy the current main now
cd /srv/projects/soda/infra/server && docker compose ps
```

Test through Traefik:

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: sodalabs.org' http://127.0.0.1:8080/
curl -s -H 'Host: sodalabs.org' http://127.0.0.1:8080/api/alpenglow/local-status
```

First time only: `git clone https://github.com/sodabuild/soda /srv/projects/soda`; in `infra/server/`, copy `.env.example` to `.env` (mode 600) and fill it; make
the ledger folder and give it to UID 10001; create the tunnel with
`cloudflared tunnel create soda-labs` and copy its credentials to
`tunnel/credentials.json` (mode 600); make `tunnel/config.yml` from the
example; and point the hostnames at it with
`cloudflared tunnel route dns --overwrite-dns soda-labs <hostname>`.
`cloudflared tunnel login` binds the certificate to ONE zone: pick
`sodalabs.org`, or the routes land in the other zone as `<hostname>.<zone>`.

## Start a new chain

```bash
cd /srv/projects/soda/infra/server
docker compose stop node web
docker run --rm --user root -v /mnt/Storage1/app-data/soda:/d --entrypoint sh \
  soda-alpenglow-node:agave-4.3.2 -c 'mv /d/alpenglow-ledger /d/alpenglow-ledger-old-$(date +%F) && mkdir /d/alpenglow-ledger && chown 10001:10001 /d/alpenglow-ledger'
docker compose up -d
```

The web app loads the new validator set into the light client on the next
certification. Delete the old ledger folder when you no longer need it.

## Backup

Nothing here needs a backup. The ledger is a test chain, and a new chain
works the same way. Keep a copy of `.env` and the tunnel credentials in a
password manager.
