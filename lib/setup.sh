# shellcheck shell=sh
# Image / volume / PDK setup dialog. Sourced by bin/eda.
# Needs: IMG_LIST, PDK_LIST, EDA_IMAGE, EDA_VOL (lib/config.sh), plat_flag, host_arch (lib/platform.sh).
# Non-interactive inputs: SETUP_IMAGES, SETUP_PDKS (newline separated), SETUP_YES=1.

is_tty() { [ -t 0 ] && [ -t 1 ]; }

have_image() { docker image inspect "$1" >/dev/null 2>&1; }

# Print the requested image if present, else any other eda image. Fail if none.
any_image() {
  if have_image "$EDA_IMAGE"; then echo "$EDA_IMAGE"; return 0; fi
  for t in $(echo "$IMG_LIST" | cut -d'|' -f1); do
    if have_image "$t"; then echo "$t"; return 0; fi
  done
  return 1
}

# image_family TAG   openlane or librelane. first_image FAMILY   first image tag of that family.
image_family() { echo "$IMG_LIST" | awk -F'|' -v t="$1" '$1==t {print $4}'; }
first_image() { echo "$IMG_LIST" | awk -F'|' -v f="$1" '$4==f {print $1; exit}'; }

# Image used to install PDKs: a LibreLane image if one is installed (it has ciel), else any.
pdk_image() {
  for t in $(echo "$IMG_LIST" | awk -F'|' '$4=="librelane" {print $1}'); do
    if have_image "$t"; then echo "$t"; return 0; fi
  done
  any_image
}

# PDK families already in the volume, one per line (ciel and volare layouts).
installed_pdks() {
  img=$(any_image) || return 0
  docker volume inspect "$EDA_VOL" >/dev/null 2>&1 || return 0
  # shellcheck disable=SC2046
  docker run --rm $(plat_flag "$img") -v "$EDA_VOL":/eda-home:ro "$img" \
    zsh -c 'ls /eda-home/pdk/ciel 2>/dev/null; ls /eda-home/pdk/volare 2>/dev/null; true' 2>/dev/null || true
}

# choose TITLE tag label ON|OFF ...   Selected tags land in $CHOSEN, one per line.
# whiptail: Space toggles [*], Enter (OK) proceeds, Cancel aborts setup.
choose() {
  title=$1; shift
  if command -v whiptail >/dev/null 2>&1; then
    n=$(($# / 3))
    if ! CHOSEN=$(whiptail --title "eda setup" --separate-output --checklist \
        "$title\n\nSpace toggles. Enter continues. Tab moves to Ok / Cancel." $((n + 10)) 78 "$n" \
        "$@" 3>&1 1>&2 2>&3); then
      echo "eda: setup cancelled" >&2
      exit 1
    fi
    return 0
  fi
  # Plain fallback without whiptail.
  echo "$title" >&2
  i=0; defaults=
  while [ "$#" -ge 3 ]; do
    i=$((i + 1))
    eval "tag_$i=\$1"
    mark=' '
    if [ "$3" = ON ]; then mark='*'; defaults="$defaults $i"; fi
    printf '  %d) [%s] %s\n' "$i" "$mark" "$2" >&2
    shift 3
  done
  printf 'Numbers to install (space separated) or "none" [default:%s]: ' "$defaults" >&2
  read -r ans || ans=none
  [ -z "$ans" ] && ans=$defaults
  CHOSEN=
  [ "$ans" = none ] && return 0
  for k in $ans; do
    case $k in *[!0-9]*) continue ;; esac
    if [ "$k" -ge 1 ] && [ "$k" -le "$i" ]; then
      eval "CHOSEN=\"\$CHOSEN\$tag_$k
\""
    fi
  done
}

# choose_family   Ask OpenLane / LibreLane / Both. Sets $FAMILY to openlane, librelane or both.
# The default is the family of $EDA_IMAGE. EDA_NO_WHIPTAIL=1 forces the plain prompt.
choose_family() {
  def=$(image_family "$EDA_IMAGE")
  [ -n "$def" ] || def=librelane
  if [ "${EDA_NO_WHIPTAIL:-0}" != 1 ] && command -v whiptail >/dev/null 2>&1; then
    if ! FAMILY=$(whiptail --title "eda setup" --default-item "$def" --menu \
        "Which flow do you want to install?\n\nArrows select. Enter continues." 15 70 3 \
        openlane "OpenLane 2" librelane "LibreLane" both "OpenLane and LibreLane" \
        3>&1 1>&2 2>&3); then
      echo "eda: setup cancelled" >&2
      exit 1
    fi
    return 0
  fi
  echo "Which flow do you want to install?" >&2
  printf '  1) OpenLane 2\n  2) LibreLane\n  3) Both\n' >&2
  case $def in openlane) d=1 ;; *) d=2 ;; esac
  printf 'Number [default: %s]: ' "$d" >&2
  read -r ans || ans=
  [ -n "$ans" ] || ans=$d
  case $ans in
    1) FAMILY=openlane ;;
    2) FAMILY=librelane ;;
    3) FAMILY=both ;;
    *) echo "eda: invalid choice '$ans'" >&2; exit 1 ;;
  esac
}

# pull_src SRC   Pull SRC. If the registry has no image for this host's
# architecture but has amd64, pull amd64 (runs under emulation).
pull_src() {
  src=$1
  plat=
  if manifest=$(docker manifest inspect "$src" 2>/dev/null) && [ -n "$manifest" ]; then
    harch=$(host_arch)
    if ! echo "$manifest" | grep -q "\"architecture\": *\"$harch\"" \
        && echo "$manifest" | grep -q '"architecture": *"amd64"'; then
      plat="--platform linux/amd64"
      echo "eda: no $harch image for $src; using amd64 under emulation (slow)" >&2
    fi
  fi
  echo "eda: pulling $src" >&2
  # shellcheck disable=SC2086
  docker pull $plat "$src"
}

# pull_image TAG SRC [FALLBACK]   Pull SRC and tag it as TAG. If that fails and FALLBACK
# differs, pull FALLBACK instead (an upstream image, which has no gtkwave).
pull_image() {
  tag=$1; src=$2; fallback=${3:-}
  if ! pull_src "$src"; then
    if [ -z "$fallback" ] || [ "$fallback" = "$src" ]; then return 1; fi
    echo "eda: could not pull $src; using upstream $fallback (no gtkwave in this image)" >&2
    src=$fallback
    pull_src "$src" || return 1
  fi
  docker tag "$src" "$tag"
}

install_pdk() {
  img=$1; fam=$2
  ver=$(echo "$PDK_LIST" | awk -F'|' -v f="$fam" '$1==f {print $2}')
  if ! echo "$PDK_LIST" | cut -d'|' -f1 | grep -qx "$fam"; then
    echo "eda: unknown PDK '$fam' (known: $(echo "$PDK_LIST" | cut -d'|' -f1 | tr '\n' ' '))" >&2
    return 1
  fi
  echo "eda: installing PDK $fam ${ver:-(newest)}" >&2
  # shellcheck disable=SC2046
  docker run --rm $(plat_flag "$img") --user "$(id -u):$(id -g)" \
    -e HOME=/eda-home -e PDK_ROOT=/eda-home/pdk -e XDG_CACHE_HOME=/eda-home/.cache \
    -v "$EDA_VOL":/eda-home "$img" \
    zsh -c '
      fam=$1 ver=$2
      if command -v ciel >/dev/null 2>&1; then
        if [ -z "$ver" ]; then
          ver=$(ciel ls-remote --pdk-family "$fam" | grep -oE "[0-9a-f]{40}" | head -n1)
        fi
        [ -n "$ver" ] || { echo "no ciel version found for $fam" >&2; exit 1; }
        ciel enable --pdk-family "$fam" --pdk-root "$PDK_ROOT" "$ver"
      else
        # OpenLane 2 image: no ciel, volare instead. It has no IHP PDK.
        case $fam in
          sky130|gf180mcu) ;;
          *) echo "PDK $fam needs a LibreLane image (run: eda --setup, choose LibreLane)" >&2; exit 1 ;;
        esac
        if [ -z "$ver" ]; then
          ver=$(volare ls-remote --pdk "$fam" | grep -oE "[0-9a-f]{40}" | head -n1)
        fi
        [ -n "$ver" ] || { echo "no volare version found for $fam" >&2; exit 1; }
        volare enable --pdk "$fam" --pdk-root "$PDK_ROOT" "$ver"
      fi
    ' zsh "$fam" "$ver" || { echo "eda: PDK $fam failed to install" >&2; return 1; }
}

run_setup() {
  interactive=1
  if [ -n "${SETUP_IMAGES:-}${SETUP_PDKS:-}" ] || [ "${SETUP_YES:-0}" = 1 ]; then
    interactive=0
  elif ! is_tty; then
    echo "eda: setup needed but no terminal is attached." >&2
    echo "     Run 'eda --setup' in a terminal, or 'eda --setup --yes [--image TAG] [--pdk NAME]'." >&2
    exit 1
  fi

  # 1. Images
  if [ "$interactive" = 1 ]; then
    choose_family
    set --
    for tag in $(echo "$IMG_LIST" | awk -F'|' -v f="$FAMILY" 'f=="both" || $4==f {print $1}'); do
      label=$(echo "$IMG_LIST" | awk -F'|' -v t="$tag" '$1==t {print $3}')
      if have_image "$tag"; then
        state=OFF; label="$label [installed]"
      elif [ "$tag" = "$EDA_IMAGE" ]; then
        state=ON
      elif [ "$(image_family "$tag")" != "$(image_family "$EDA_IMAGE")" ] && [ "$(first_image "$(image_family "$tag")")" = "$tag" ]; then
        # A flow other than the default's: pre-select its first image.
        state=ON
      else
        state=OFF
      fi
      set -- "$@" "$tag" "$label" "$state"
    done
    choose "Docker images to pull (pre-selected = needed now):" "$@"
  else
    CHOSEN=${SETUP_IMAGES:-}
    if [ -z "$CHOSEN" ] && ! have_image "$EDA_IMAGE"; then CHOSEN=$EDA_IMAGE; fi
  fi
  for tag in $CHOSEN; do
    src=$(echo "$IMG_LIST" | awk -F'|' -v t="$tag" '$1==t {print $2}')
    if [ -z "$src" ]; then
      echo "eda: unknown image '$tag' (known: $(echo "$IMG_LIST" | cut -d'|' -f1 | tr '\n' ' '))" >&2
      exit 1
    fi
    fallback=$(echo "$IMG_LIST" | awk -F'|' -v t="$tag" '$1==t {print $5}')
    pull_image "$tag" "$src" "$fallback" || { echo "eda: failed to pull $tag" >&2; exit 1; }
  done

  img=$(pdk_image) || { echo "eda: no eda image installed, cannot continue" >&2; exit 1; }

  # 2. Volume
  if ! docker volume inspect "$EDA_VOL" >/dev/null 2>&1; then
    echo "eda: creating volume $EDA_VOL" >&2
    docker volume create "$EDA_VOL" >/dev/null
  fi
  # shellcheck disable=SC2046
  docker run --rm $(plat_flag "$img") -v "$EDA_VOL":/eda-home "$img" \
    zsh -c 'mkdir -p /eda-home/pdk /eda-home/.cache && chmod 1777 /eda-home /eda-home/pdk /eda-home/.cache'

  # 3. PDKs
  have=$(installed_pdks)
  if [ "$interactive" = 1 ]; then
    set --
    for fam in $(echo "$PDK_LIST" | cut -d'|' -f1); do
      label=$(echo "$PDK_LIST" | awk -F'|' -v f="$fam" '$1==f {print $3}')
      if echo "$have" | grep -qx "$fam"; then
        state=OFF; label="$label [installed]"
      elif [ -n "${EDA_PDKS:-}" ]; then
        case " $EDA_PDKS " in *" $fam "*) state=ON ;; *) state=OFF ;; esac
      elif [ -z "$have" ] && [ "$fam" = sky130 ]; then
        state=ON
      else
        state=OFF
      fi
      set -- "$@" "$fam" "$label" "$state"
    done
    choose "PDKs to install into volume $EDA_VOL:" "$@"
  else
    CHOSEN=${SETUP_PDKS:-}
    if [ -z "$CHOSEN" ] && [ -z "$have" ]; then CHOSEN=${EDA_PDKS:-sky130}; fi
  fi
  failed=0
  for fam in $CHOSEN; do
    install_pdk "$img" "$fam" || failed=1
  done
  if [ "$failed" = 1 ]; then
    echo "eda: setup finished with errors" >&2
    return 1
  fi
  echo "eda: setup finished" >&2
}
