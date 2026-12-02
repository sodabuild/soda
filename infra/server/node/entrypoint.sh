#!/usr/bin/env bash
# Starts the Alpenglow test node. The ledger in /ledger survives restarts, so
# the validator keys and the chain stay the same. Move the ledger folder away
# on the host to start a new chain; the web app then loads the new validator
# set into the light client by itself.
#
# --bind-address must be a real address (0.0.0.0 panics in gossip), so the
# node binds to this container's own IP on the Docker network. The container
# must be on ONE network only, because RPC listens on this one address.
# Traefik and the web app reach it by the service name "node".
#
# The RPC is public (rpc.sodalabs.org), so the faucet is limited: at most
# 1 SOL per request and 50 SOL per minute for all users together.
set -euo pipefail
IP="$(hostname -i | awk '{print $1}')"
exec solana-test-validator \
  --alpenglow \
  --ledger /ledger \
  --bind-address "$IP" \
  --rpc-port 8899 \
  --geyser-plugin-config /opt/yellowstone/yellowstone.json \
  --faucet-per-request-sol-cap 1 \
  --faucet-per-time-sol-cap 50 \
  --faucet-time-slice-secs 60 \
  --log
