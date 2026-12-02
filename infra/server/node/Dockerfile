# The Alpenglow test node for the /alpenglow demo:
# solana-test-validator --alpenglow (Agave 4.3.2) with the Yellowstone gRPC
# plugin (v16.1.5), which streams block footers with their finality
# certificates. Linux x86_64 only: Agave publishes no other Linux build.

FROM ubuntu:24.04 AS download
ARG AGAVE_VERSION=v4.3.2
ARG AGAVE_SHA256=5c9599d7fa397375df69d58e8d4f550ee45463dd6d1ecad9e5a1f053ce8e0933
ARG YELLOWSTONE_TAG=v16.1.5+solana.4.3.2
ARG YELLOWSTONE_SHA256=4655c43532acc4ffc0403e9078d7c758f3e59eebd58bf05294acbb41c10d6dd1
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl bzip2 && rm -rf /var/lib/apt/lists/*
WORKDIR /dl
RUN curl -fsSL -o agave.tar.bz2 \
      "https://github.com/anza-xyz/agave/releases/download/${AGAVE_VERSION}/solana-release-x86_64-unknown-linux-gnu.tar.bz2" \
 && echo "${AGAVE_SHA256}  agave.tar.bz2" | sha256sum -c - \
 && tar -xjf agave.tar.bz2 \
 && curl -fsSL -o libyellowstone_grpc_geyser.so \
      "https://github.com/rpcpool/yellowstone-grpc/releases/download/$(echo "${YELLOWSTONE_TAG}" | sed 's/+/%2B/')/libyellowstone_grpc_geyser.so" \
 && echo "${YELLOWSTONE_SHA256}  libyellowstone_grpc_geyser.so" | sha256sum -c -

FROM ubuntu:24.04
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl bzip2 libudev1 && rm -rf /var/lib/apt/lists/* \
 && useradd --uid 10001 --create-home --shell /usr/sbin/nologin sol
# Only the two binaries the node needs, to keep the image small.
COPY --from=download /dl/solana-release/bin/solana-test-validator /dl/solana-release/bin/solana /usr/local/bin/
COPY --from=download /dl/libyellowstone_grpc_geyser.so /opt/yellowstone/libyellowstone_grpc_geyser.so
COPY yellowstone.json /opt/yellowstone/yellowstone.json
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod 0755 /usr/local/bin/entrypoint.sh
USER sol
VOLUME /ledger
# 8899 JSON RPC, 10000 Yellowstone gRPC. Reached only on the private network.
EXPOSE 8899 10000
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=4 \
  CMD curl -fsS -X POST -H 'content-type: application/json' \
      -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' "http://$(hostname -i | awk '{print $1}'):8899" | grep -q '"ok"'
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
