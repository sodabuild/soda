# sodalabs.org on Derek's home server

The whole site and the Alpenglow test network run here, as one Docker Compose
project that follows Derek's server runbook (Docker Compose, Traefik, no host
ports, secrets in `.env`).

```
sodalabs.org, www  -> Cloudflare -> soda-tunnel -> Traefik -> soda-web  (3000)
rpc.soda.build     -> Cloudflare -> soda-tunnel -> Traefik -> soda-alpenglow-node (8899 HTTP, 8900 WebSocket)
rpc.sodalabs.org   (same node, kept so older links keep working)
```

| Container | What it does |
|---|---|
| `soda-alpenglow-node` | `solana-test-validator --alpenglow` (Agave 4.3.2) with the Yellowstone gRPC plugin v16.1.5. Public JSON RPC and WebSocket at `rpc.soda.build` (also `rpc.sodalabs.org`). gRPC (10000) is not routed. |
| `soda-web` | The Next.js site (`apps/web`). It reads the node directly: `http://node:8899` and gRPC `node:10000`. |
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
| Project | `/srv/projects/soda` (this folder, plus `src/`) |
| Web source | `/srv/projects/soda/src` (a copy of 5 repo paths, see below) |
| Ledger | `/mnt/Storage1/app-data/soda/alpenglow-ledger`, owned by UID 10001 (`sol` in the node image) |
| Secrets | `.env` (mode 600), `tunnel/credentials.json` (mode 600) |

## Deploy or update

Run on the Mac, from the repo root:

1. Copy this folder and the web source:
   ```bash
   rsync -a --exclude .env --exclude src --exclude tunnel/credentials.json --exclude tunnel/config.yml \
     infra/server/ dereks-server-remote:/srv/projects/soda/
   rsync -a --delete -R --exclude node_modules --exclude .next --exclude '.env*' \
     ./pnpm-workspace.yaml ./package.json ./pnpm-lock.yaml ./apps/web ./packages/soda-sdk \
     dereks-server-remote:/srv/projects/soda/src/
   ```

Run on the server, in `/srv/projects/soda`:

2. Validate, build, and start:
   ```bash
   docker compose config --quiet
   docker compose up -d --build
   docker compose ps
   ```
3. Test through Traefik:
   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: sodalabs.org' http://127.0.0.1:8080/
   curl -s -H 'Host: sodalabs.org' http://127.0.0.1:8080/api/alpenglow/local-status
   ```

First time only: copy `.env.example` to `.env` (mode 600) and fill it; make
the ledger folder and give it to UID 10001; create the tunnel with
`cloudflared tunnel create soda-labs` and copy its credentials to
`tunnel/credentials.json` (mode 600); make `tunnel/config.yml` from the
example; and point the hostnames at it with
`cloudflared tunnel route dns --overwrite-dns soda-labs <hostname>`.
`cloudflared tunnel login` binds the certificate to ONE zone: pick
`sodalabs.org`, or the routes land in the other zone as `<hostname>.<zone>`.

## Start a new chain

```bash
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
