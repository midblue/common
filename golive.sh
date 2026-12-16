#!/usr/bin/env bash
# Deploys a project to the server: push, pull there, install, build, restart.
#
# In a project's package.json:
#   "golive": "~/Code/common/golive.sh <folder on server> <pm2 name> [data folder]"
#
# The data folder is optional, for projects whose live data is saved in git.
# It gets committed on the server before pulling, then pushed and pulled back here.
#
# Uses the node version in the project's .nvmrc, or nvm's default if there isn't one.
# To deploy somewhere else: GOLIVE_HOST=root@example.com golive.sh ...
#
# After updating node on the server:
#   1. nvm alias default <version>
#   2. npm install -g pnpm
# Don't install pm2 again! That's how you end up with two of them that can't see each other.
# It keeps running on the node it was installed with, so don't uninstall that version.

host="${GOLIVE_HOST:-root@p.jasperstephenson.com}"

# runs here, on your computer
local_() {
  set -euo pipefail
  local folder="${1:-}" pm2Name="${2:-}" data="${3:-}"
  if [ -z "$folder" ] || [ -z "$pm2Name" ]; then
    echo "Usage: golive.sh <folder on server> <pm2 name> [data folder]"
    exit 1
  fi

  if [ -n "$(git status --porcelain)" ]; then
    echo "Note: you have uncommitted changes, which won't go live."
  fi
  git pull --no-rebase --no-edit
  git push

  # sends this file over ssh, so the server never has an old copy
  ssh "$host" "bash -s -- --onServer '$folder' '$pm2Name' '$data'" < "$0"

  # get the data commit that the server just pushed
  if [ -n "$data" ]; then git pull --no-rebase --no-edit; fi
}

# Each node version can have its own pm2, with its own daemon that can't see the others' apps.
# This finds the daemon that's running the most apps, and sets $pm2 to the command that talks to it.
# Looks at processes instead of asking pm2, because asking would start a new daemon if there wasn't one.
findPm2() {
  local daemon count best="" bestCount=-1 total=0
  for daemon in $(pgrep -u "$(id -u)" -f '^PM2 .*God Daemon' || true); do
    count="$(pgrep -c -P "$daemon" || true)" # apps are children of their daemon
    total=$((total + 1))
    echo "Found pm2 daemon $daemon, running $count: $(readlink "/proc/$daemon/exe")"
    if [ "$count" -gt "$bestCount" ]; then best="$daemon" bestCount="$count"; fi
  done
  if [ -z "$best" ]; then echo "pm2 isn't running on the server."; exit 1; fi
  if [ "$total" -gt 1 ]; then echo "Warning: $total pm2 daemons are running! Using $best."; fi

  # the daemon's title ends with its home folder: "PM2 v5.3.0: God Daemon (/root/.pm2)"
  local home bin
  home="$(ps -ww -o args= -p "$best" | sed 's/.*God Daemon (\(.*\)).*/\1/')"
  # two daemons can share a home folder, but then pm2 can only talk to the newest one
  if [ "$(cat "$home/pm2.pid" 2>/dev/null || true)" != "$best" ]; then
    echo "pm2 daemon $best has the most apps, but another daemon has taken over $home, so it can't be reached."
    echo "Nothing was changed. Sort out the extra daemon on the server first."
    exit 1
  fi

  # use the pm2 that was installed next to the daemon's node, if it's still there
  bin="$(dirname "$(readlink "/proc/$best/exe")")"
  if [ ! -x "$bin/pm2" ]; then
    command -v pm2 >/dev/null || { echo "Can't find pm2 on the server."; exit 1; }
    bin="$(dirname "$(command -v pm2)")"
  fi
  # the PATH is only changed for pm2, so the build still uses the project's node
  pm2=(env "PM2_HOME=$home" "PATH=$bin:$PATH" "$bin/pm2")
}

# runs on the server
server_() {
  local folder="$1" pm2Name="$2" data="${3:-}"

  cd "$HOME/$folder" || exit 1

  # nvm has to load before "set -eu", which breaks it
  export NVM_DIR="$HOME/.nvm"
  . "$NVM_DIR/nvm.sh"
  # pnpm is only installed for the default node, so keep it as a fallback
  export PATH="$PATH:$(dirname "$(nvm which default)"):$HOME/.local/share/pnpm:$HOME/.bun/bin"
  if [ -f .nvmrc ]; then nvm use || exit 1; fi
  set -euo pipefail

  # check before changing anything
  local tool
  for tool in git node pnpm; do
    command -v "$tool" >/dev/null || { echo "Can't find $tool on the server."; exit 1; }
  done
  local pm2
  findPm2
  "${pm2[@]}" describe "$pm2Name" >/dev/null || { echo "pm2 has no app called $pm2Name."; exit 1; }
  echo "Building with node $(node -v)"

  if [ -n "$data" ]; then
    # git won't commit without a name and email
    if [ -z "$(git config user.email || true)" ]; then
      export GIT_AUTHOR_NAME=golive GIT_AUTHOR_EMAIL=golive@localhost
      export GIT_COMMITTER_NAME=golive GIT_COMMITTER_EMAIL=golive@localhost
    fi
    git add -- "$data"
    if ! git diff --cached --quiet -- "$data"; then
      git commit --quiet -m "data commit" -- "$data"
    fi
    if ! git pull --no-rebase --no-edit; then
      git merge --abort 2>/dev/null || true
      echo "Couldn't pull, so nothing was restarted. The data is committed on the server."
      exit 1
    fi
    git push
  else
    git pull --ff-only
  fi

  pnpm install --frozen-lockfile

  if [ -n "$(node -p "require('./package.json').scripts?.build || ''")" ]; then
    # keep the working build, in case the new one fails
    # (nuxt builds to .output, plain typescript projects build to dist)
    local out
    for out in .output dist; do
      rm -rf "${out}Backup"
      if [ -e "$out" ]; then cp -a "$out" "${out}Backup"; fi
    done
    if ! pnpm run build; then
      for out in .output dist; do
        if [ -e "${out}Backup" ]; then
          rm -rf "$out"
          mv "${out}Backup" "$out"
        fi
      done
      echo "Build failed, so nothing was restarted."
      exit 1
    fi
    rm -rf .outputBackup distBackup
  fi

  # follow the logs from just before the restart until ~10 seconds after, to catch load errors
  timeout 12 "${pm2[@]}" logs "$pm2Name" --lines 0 &
  local logs=$!
  sleep 2

  # restarting by name keeps the settings pm2 already has, including its node version
  "${pm2[@]}" restart "$pm2Name"
  local pid
  pid="$("${pm2[@]}" pid "$pm2Name")"
  wait "$logs" || true # timeout always counts as an error
  # a different pid means it crashed and pm2 started it again
  if [ -z "$pid" ] || [ "$pid" = "0" ] || [ "$pid" != "$("${pm2[@]}" pid "$pm2Name")" ]; then
    echo "$pm2Name is not staying up!"
    exit 1
  fi
  echo "$pm2Name is live"
}

if [ "${1:-}" = "--onServer" ]; then
  shift
  # the rest of this file comes in through stdin, so don't let other commands read it
  server_ "$@" </dev/null
else
  local_ "$@"
fi
