# eda-box image: an upstream flow image (LibreLane or OpenLane 2) plus GTKWave.
#
#   docker build --build-arg BASE=ghcr.io/librelane/librelane:3.1.1 -t eda-box:test docker/
#
# Both upstream images are Nix based and have no package manager besides nix.
# GTKWave comes from a pinned nixpkgs release (3.3.x) and is linked into
# /usr/local/bin so any user can run it.
ARG BASE
FROM ${BASE}

ARG NIXPKGS=github:NixOS/nixpkgs/nixos-24.05

# The upstream PATH has no /usr/local/bin, so add it for every user and for docker exec.
ENV PATH=/usr/local/bin:${PATH}

RUN set -eu; \
    out=$(nix --extra-experimental-features 'nix-command flakes' \
        build --no-link --print-out-paths "${NIXPKGS}#gtkwave"); \
    mkdir -p /usr/local/bin; \
    ln -s "$out/bin/gtkwave" /usr/local/bin/gtkwave; \
    test -x /usr/local/bin/gtkwave
