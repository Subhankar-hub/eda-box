#!/bin/sh
# Lifecycle test, run INSIDE a Debian/Ubuntu container as root:
#   docker run --rm -v "$PWD/..:/pkg:ro" -v "$PWD/packaging:/t:ro" debian:stable-slim sh /t/test-deb.sh /pkg/eda-box_*_all.deb
set -eu
# The caller's shell cannot expand /pkg/... (it exists only in this container), so expand here.
DEB=
for f in $1; do [ -f "$f" ] && DEB=$f; done
[ -n "$DEB" ] || { echo "test-deb: no package matches $1" >&2; exit 1; }
echo "test-deb: testing $DEB"
export DEBIAN_FRONTEND=noninteractive
fails=0
chk() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fails=$((fails + 1)); fi; }

apt-get update -qq >/dev/null
apt-get install -y -qq --no-install-recommends debconf ucf >/dev/null

# Preseed, install (no Docker present: must still succeed).
echo "eda-box eda-box/image select eda:librelane-cmos5l
eda-box eda-box/pdks multiselect gf180mcu, ihp-sg13" | debconf-set-selections
apt-get install -y -qq --no-install-recommends "$DEB" >/dev/null
chk "eda on PATH"                 'eda --version >/dev/null'
chk "installed without docker"     "! command -v docker >/dev/null"
chk "conf has no fixed workspace"  '! grep -q "^EDA_WORKSPACE" /etc/eda-box.conf'
chk "conf has preseeded image"     'grep -q "EDA_IMAGE=eda:librelane-cmos5l" /etc/eda-box.conf'
chk "conf has preseeded pdks"      'grep -q "EDA_PDKS=.gf180mcu ihp-sg13." /etc/eda-box.conf'
chk "no /opt/eda-work created"     '[ ! -e /opt/eda-work ]'
chk "conf sourceable"              '(. /etc/eda-box.conf)'
chk "eda uses ~/Projects/<name>"   'mkdir -p /root/Projects/demo && cd /root/Projects/demo && [ "$(HOME=/root eda --print-workspace)" = /root/Projects/demo ]'

# Reconfigure picks up new answers.
echo "eda-box eda-box/image select eda:librelane" | debconf-set-selections
dpkg-reconfigure -f noninteractive eda-box >/dev/null 2>&1
chk "reconfigure updates conf"     'grep -q "EDA_IMAGE=eda:librelane$" /etc/eda-box.conf'

# Remove keeps config.
apt-get remove -y -qq eda-box >/dev/null
chk "remove deletes program"       '[ ! -e /opt/eda-box ] && [ ! -e /usr/bin/eda ]'
chk "remove keeps conf"            '[ -f /etc/eda-box.conf ]'

# Purge with a mock docker: must delete volume and images, keep projects.
cat >/usr/local/bin/docker <<'MOCK'
#!/bin/sh
echo "docker $*" >>/tmp/docker.log
case $1 in info) exit 0 ;; volume|image|rm|rmi) exit 0 ;; esac
exit 0
MOCK
chmod +x /usr/local/bin/docker
apt-get purge -y -qq eda-box >/dev/null
chk "purge removes conf"           '[ ! -e /etc/eda-box.conf ]'
chk "purge removes volume"         'grep -q "docker volume rm eda-state" /tmp/docker.log'
chk "purge removes images"         'grep -q "docker rmi eda:librelane-cmos5l" /tmp/docker.log'
chk "purge removes container"      'grep -q "docker rm -f eda" /tmp/docker.log'
chk "purge keeps projects"         '[ -d /root/Projects/demo ]'
chk "purge forgets debconf"        '! debconf-show eda-box 2>/dev/null | grep -q image'

if [ "$fails" = 0 ]; then echo "ALL PASSED"; else echo "$fails FAILED"; exit 1; fi
