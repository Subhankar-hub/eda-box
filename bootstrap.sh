#!/bin/sh
# One-line installer:
#   curl -fsSL https://github.com/OWNER/eda-installer/releases/download/v0.1.0/bootstrap.sh | sh
# It downloads one pinned release tarball, verifies its SHA-256, and runs install.sh.
# To read before you run: download this file, inspect it, then `sh bootstrap.sh`,
# or skip it with `git clone ... && ./install.sh`.
#
# Environment: EDA_INSTALLER_REPO, EDA_INSTALLER_VERSION, EDA_INSTALLER_BASE_URL (tests), and
# any install.sh option via INSTALL_ARGS.
set -eu

REPO=${EDA_INSTALLER_REPO:-OWNER/eda-installer}
VERSION=${EDA_INSTALLER_VERSION:-v0.1.0}
BASE=${EDA_INSTALLER_BASE_URL:-https://github.com/$REPO/releases/download/$VERSION}
NAME=eda-installer-$VERSION

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT INT TERM

echo "bootstrap: downloading $NAME"
curl -fsSL "$BASE/$NAME.tar.gz" -o "$tmp/$NAME.tar.gz"
curl -fsSL "$BASE/$NAME.tar.gz.sha256" -o "$tmp/$NAME.tar.gz.sha256"

want=$(awk '{print $1}' "$tmp/$NAME.tar.gz.sha256")
if command -v sha256sum >/dev/null 2>&1; then
  got=$(sha256sum "$tmp/$NAME.tar.gz" | awk '{print $1}')
else
  got=$(shasum -a 256 "$tmp/$NAME.tar.gz" | awk '{print $1}')
fi
if [ -z "$want" ] || [ "$want" != "$got" ]; then
  echo "bootstrap: checksum mismatch, aborting (want '$want', got '$got')" >&2
  exit 1
fi
echo "bootstrap: checksum ok"

tar -xzf "$tmp/$NAME.tar.gz" -C "$tmp"
# shellcheck disable=SC2086
"$tmp/$NAME/install.sh" ${INSTALL_ARGS:-}
