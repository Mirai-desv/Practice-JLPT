#!/usr/bin/env bash
set -Eeuo pipefail

echo "=== JLPT server preflight (read-only) ==="
echo "Hostname: $(hostname)"
echo "OS:"
. /etc/os-release
echo "${PRETTY_NAME:-unknown}"
echo "Kernel: $(uname -r)"
echo "CPU:"
lscpu | grep -E 'Model name|CPU\(s\)|Thread|Core|Socket' | head -n 8 || true
echo "Memory:"
free -h
echo "Storage:"
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS,MODEL
echo "Network:"
ip -brief address || true
echo "Default route:"
ip route | grep default || true
echo "Docker:"
if command -v docker >/dev/null 2>&1; then
  docker --version
  docker compose version || true
else
  echo "Docker not installed"
fi
echo
echo "This script makes no changes."
