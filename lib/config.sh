# shellcheck shell=sh
# shellcheck disable=SC2034  # IMG_LIST, PDK_LIST etc. are read by bin/eda and lib/setup.sh
# Configuration. Sourced by bin/eda. Precedence: environment > /etc/eda-box.conf > defaults.
# The conf file is plain KEY=VALUE shell, written by install.sh.

EDA_CONF_FILE=${EDA_CONF_FILE:-/etc/eda-box.conf}

# Remember environment overrides, load the conf file, then re-apply the overrides.
_eda_keys="EDA_WORKSPACE EDA_PROJECTS_DIR EDA_VOL EDA_IMAGE EDA_NAME EDA_LIBRELANE_TAG EDA_OPENLANE_TAG EDA_REGISTRY EDA_PDKS"
for _k in $_eda_keys; do
  eval "_env_$_k=\${$_k-__unset__}"
done
if [ -r "$EDA_CONF_FILE" ]; then
  # shellcheck disable=SC1090
  . "$EDA_CONF_FILE"
fi
_v=
for _k in $_eda_keys; do
  eval "_v=\$_env_$_k"
  if [ "$_v" != "__unset__" ]; then
    eval "$_k=\$_v"
  fi
done
unset _k _v

# Designs live in $EDA_PROJECTS_DIR/<project_dir>. `eda` run inside one of them mounts that
# project at /work. EDA_WORKSPACE is an optional override that mounts one fixed directory instead.
EDA_PROJECTS_DIR=${EDA_PROJECTS_DIR:-$HOME/Projects}
EDA_WORKSPACE=${EDA_WORKSPACE:-}
EDA_VOL=${EDA_VOL:-eda-state}
EDA_IMAGE=${EDA_IMAGE:-eda:librelane}
EDA_NAME=${EDA_NAME:-eda}
EDA_LIBRELANE_TAG=${EDA_LIBRELANE_TAG:-3.1.1}
EDA_OPENLANE_TAG=${EDA_OPENLANE_TAG:-2.3.10}
# PDKs that `eda --setup` installs by default (space separated). Empty = sky130.
EDA_PDKS=${EDA_PDKS:-}

# Registry with the eda-box images: the upstream flow images plus GTKWave (see docker/Dockerfile).
# Set EDA_REGISTRY= (empty) to pull the upstream images only; they have no gtkwave.
EDA_REGISTRY=${EDA_REGISTRY-ghcr.io/subhankar-hub/eda-box}

# Images offered: local tag | source | label | tool family (librelane or openlane) | upstream fallback.
# The fallback is used when the source cannot be pulled (for example a tag we did not build).
IMG_LIST="eda:librelane|${EDA_REGISTRY}:librelane-${EDA_LIBRELANE_TAG}|LibreLane ${EDA_LIBRELANE_TAG} (stable)|librelane|ghcr.io/librelane/librelane:${EDA_LIBRELANE_TAG}
eda:librelane-cmos5l|${EDA_REGISTRY}:librelane-3.1.0rc1|LibreLane 3.1.0rc1 (Tiny Tapeout ihp-sg13cmos5l)|librelane|ghcr.io/librelane/librelane:3.1.0rc1
eda:openlane|${EDA_REGISTRY}:openlane-${EDA_OPENLANE_TAG}|OpenLane ${EDA_OPENLANE_TAG} (OpenLane 2)|openlane|ghcr.io/efabless/openlane2:${EDA_OPENLANE_TAG}"
# No registry: use the upstream image as the source.
if [ -z "$EDA_REGISTRY" ]; then
  IMG_LIST=$(echo "$IMG_LIST" | awk -F'|' -v OFS='|' '{ $2 = $5 } 1')
fi

# PDKs offered: ciel family | pinned version (empty = newest) | label.
# The ihp-sg13 family provides both ihp-sg13g2 and ihp-sg13cmos5l.
PDK_LIST="sky130|8afc8346a57fe1ab7934ba5a6056ea8b43078e71|Sky130 (sky130A, sky130B)
ihp-sg13|e73adb4045731ddec21634146d536380057f6a26|IHP SG13 (ihp-sg13g2 + ihp-sg13cmos5l)
gf180mcu||GF180MCU (newest ciel release)"
