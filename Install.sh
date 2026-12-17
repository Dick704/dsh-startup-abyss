#!/bin/sh
set -eu
CDPATH= cd -P "$(dirname "$0")"
case "${0##*/}" in
  Install.sh) action=install ;;
  Uninstall.sh) action=uninstall ;;
  *) printf '%s\n' '请保留 Install.sh 和 Uninstall.sh 的原文件名。' >&2; exit 1 ;;
esac
if [ ! -f tools/install.py ]; then
  printf '%s\n' '未找到安装工具。请先完整解压 ZIP，保留文件夹内所有文件。' >&2
  exit 1
fi

run_python() {
  case "$1" in /*) ;; *) return 0 ;; esac
  if [ -x "$1" ] && "$1" -I -B -X utf8 -c 'import sys, fcntl, tarfile, hashlib, zlib; sys.exit(sys.version_info < (3,9))' >/dev/null 2>&1; then
    printf 'Python: %s\n' "$1"
    exec "$1" -I -B -X utf8 tools/install.py "$action"
  fi
}

# A mounted AppImage is transient. Never search /tmp for interpreters.
for host in '/opt/DeepSeek Harness' /opt/deepseek-harness /usr/lib/deepseek-harness; do
  run_python "$host/resources/runtime/primary-runtime/dependencies/python/bin/python3"
done
run_python "$(command -v python3 || true)"
run_python /usr/bin/python3
run_python /usr/local/bin/python3
printf '%s\n' '找不到 Python 3.9+。请安装带完整标准库的 Python 3 并确认 python3 在 PATH 中，然后重试。' >&2
exit 1
