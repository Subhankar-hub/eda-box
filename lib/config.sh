# shellcheck shell=sh
# shellcheck disable=SC2034  # IMG_LIST, PDK_LIST etc. are read by bin/eda and lib/setup.sh
# Configuration. Sourced by bin/eda. Precedence: environment > /etc/eda-box.conf > defaults.
# The conf file is plain KEY=VALUE shell, written by install.sh.

EDA_CONF_FILE=${EDA_CONF_FILE:-/etc/eda-box.conf}

# Remember environment overrides, load the conf file, then re-apply the overrides.
_eda_keys="EDA_WORKSPACE EDA_VOL EDA_IMAGE EDA_NAME EDA_LIBRELANE_TAG EDA_OPENLANE_TAG EDA_PDKS"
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

EDA_WORKSPACE=${EDA_WORKSPACE:-/opt/eda-work}
EDA_VOL=${EDA_VOL:-eda-state}
EDA_IMAGE=${EDA_IMAGE:-eda:librelane}
EDA_NAME=${EDA_NAME:-eda}
EDA_LIBRELANE_TAG=${EDA_LIBRELANE_TAG:-3.1.1}
EDA_OPENLANE_TAG=${EDA_OPENLANE_TAG:-2.3.10}
# PDKs that `eda --setup` installs by default (space separated). Empty = sky130.
EDA_PDKS=${EDA_PDKS:-}

# Images offered: local tag | upstream source | label | tool family (librelane or openlane).
IMG_LIST="eda:librelane|ghcr.io/librelane/librelane:${EDA_LIBRELANE_TAG}|LibreLane ${EDA_LIBRELANE_TAG} (stable)|librelane
eda:librelane-cmos5l|ghcr.io/librelane/librelane:3.1.0rc1|LibreLane 3.1.0rc1 (Tiny Tapeout ihp-sg13cmos5l)|librelane
eda:openlane|ghcr.io/efabless/openlane2:${EDA_OPENLANE_TAG}|OpenLane ${EDA_OPENLANE_TAG} (OpenLane 2)|openlane"

# PDKs offered: ciel family | pinned version (empty = newest) | label.
# The ihp-sg13 family provides both ihp-sg13g2 and ihp-sg13cmos5l.
PDK_LIST="sky130|8afc8346a57fe1ab7934ba5a6056ea8b43078e71|Sky130 (sky130A, sky130B)
ihp-sg13|e73adb4045731ddec21634146d536380057f6a26|IHP SG13 (ihp-sg13g2 + ihp-sg13cmos5l)
gf180mcu||GF180MCU (newest ciel release)"
