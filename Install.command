#!/bin/sh
set -eu
# Use the runtime shipped with the desktop app, even when the shell path is minimal.
CDPATH= cd -P "$(dirname "$0")"
case "${0##*/}" in
  Install.command) action=install ;;
  Uninstall.command) action=uninstall ;;
  *) printf '%s\n' '请保留 Install.command 和 Uninstall.command 的原文件名。' >&2; exit 1 ;;
esac
if [ ! -f tools/install.py ]; then
  printf '%s\n' '未找到安装工具。请先完整解压 ZIP，保留文件夹内所有文件。' >&2
  exit 1
fi
for host in "/Applications/DeepSeek Harness.app" "$HOME/Applications/DeepSeek Harness.app"; do
  for exe in python3 python3.12; do
    py="$host/Contents/Resources/runtime/primary-runtime/dependencies/python/bin/$exe"
    if [ -x "$py" ] && "$py" -I -B -c 'import sys, fcntl, tarfile, hashlib, zlib; sys.exit(sys.version_info < (3,9))' >/dev/null 2>&1; then
      printf '使用 DeepSeek Harness 自带 Python。\n'
      exec "$py" -I -B tools/install.py "$action"
    fi
  done
done
path_python=$(command -v python3 || true)
for py in /Library/Frameworks/Python.framework/Versions/Current/bin/python3 /opt/homebrew/bin/python3 /usr/local/bin/python3 "$path_python" /usr/bin/python3; do
  case "$py" in /*) ;; *) continue ;; esac
  # Skip the macOS developer-tools shim (including aliases) if no tools are installed.
  if [ "$py" -ef /usr/bin/python3 ] && ! /usr/bin/xcode-select -p >/dev/null 2>&1; then continue; fi
  if [ -x "$py" ] && "$py" -I -B -c 'import sys, fcntl, tarfile, hashlib, zlib; sys.exit(sys.version_info < (3,9))' >/dev/null 2>&1; then
    printf 'Python: %s\n' "$py"
    exec "$py" -I -B tools/install.py "$action"
  fi
done
printf '%s\n' '没有可用的 Python 3.9+。请确认已安装 DeepSeek Harness 桌面版并打开过一次。自定义安装路径请阅读 INSTALL.md。' >&2
exit 1
