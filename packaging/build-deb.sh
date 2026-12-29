#!/bin/sh
# Build the .deb from a clone:  packaging/build-deb.sh
# Uses the version in VERSION. Output: ../eda-box_<version>_all.deb
# Needs: debhelper (and devscripts for dch, only when VERSION differs from debian/changelog).
set -eu
cd "$(dirname "$0")/.."
V=$(tr -d '[:space:]' < VERSION)
cur=$(dpkg-parsechangelog -S Version)
if [ "$cur" != "$V" ]; then
  echo "build-deb: changelog is $cur, VERSION is $V; adding a changelog entry" >&2
  dch --newversion "$V" --distribution unstable --force-distribution "Release $V."
fi
dpkg-buildpackage -us -uc -b
echo "build-deb: built ../eda-box_${V}_all.deb"
