#!/usr/bin/env bash
set -Eeuo pipefail

# Run on Machine A (Ubuntu 24.04). This uses Supabase's official Linux setup script.
# It downloads and prepares the official self-hosted Docker Compose project.
# It does NOT apply our application migration or start public access.

if [[ $EUID -eq 0 ]]; then
  echo "Do not run this script as root. Run as your normal Ubuntu user."
  exit 1
fi

if ! grep -qi 'ubuntu' /etc/os-release; then
  echo "This installer is intended for Ubuntu."
  exit 1
fi

echo "This will install/prepare the official Supabase self-hosted stack."
echo "Review the official guide first: https://supabase.com/docs/guides/self-hosting/docker"
read -r -p "Continue on Machine A? Type PREPARE to continue: " confirm
[[ "$confirm" == "PREPARE" ]] || { echo "Cancelled."; exit 0; }

workdir="$HOME/supabase-project"
if [[ -e "$workdir" ]]; then
  echo "Target already exists: $workdir"
  echo "Refusing to overwrite an existing Supabase installation."
  exit 1
fi

installer="$(mktemp)"
trap 'rm -f "$installer"' EXIT
curl -fsSL https://supabase.link/setup.sh -o "$installer"

echo
echo "Downloaded official setup script. First 100 lines for review:"
sed -n '1,100p' "$installer"
echo
read -r -p "If you have reviewed it, type RUN-OFFICIAL-INSTALLER: " confirm2
[[ "$confirm2" == "RUN-OFFICIAL-INSTALLER" ]] || { echo "Cancelled."; exit 0; }

cd "$HOME"
sh "$installer"

echo
echo "Supabase files prepared in $workdir"
echo "IMPORTANT: Do not expose the server yet."
echo "Next: configure .env, review secrets, configure firewall/proxy, then apply our migration."
echo "Do not run reset.sh: it deletes database volumes."
