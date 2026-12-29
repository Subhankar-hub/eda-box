#!/bin/sh
# Build a signed apt repository from every .deb in POOL_DIR.
#   build-apt-repo.sh POOL_DIR OUT_DIR GPG_KEY_ID
# Output: OUT_DIR/{dists,pool,eda-box.gpg}. Needs reprepro and the key in the GPG keyring.
set -eu
POOL=$1; OUT=$2; KEY=$3
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT INT TERM
mkdir -p "$work/conf" "$OUT"
cat >"$work/conf/distributions" <<CONF
Origin: eda-box
Label: eda-box
Codename: stable
Suite: stable
Architectures: amd64 arm64 i386 armhf riscv64
Components: main
Description: EDA BOX apt repository
SignWith: $KEY
CONF
for deb in "$POOL"/*.deb; do
  [ -e "$deb" ] || { echo "no .deb files in $POOL" >&2; exit 1; }
  reprepro -b "$work" includedeb stable "$deb"
done
rm -rf "$OUT/dists" "$OUT/pool"
cp -R "$work/dists" "$work/pool" "$OUT/"
gpg --batch --yes --export "$KEY" >"$OUT/eda-box.gpg"
