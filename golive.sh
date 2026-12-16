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
#   2. npm install -g pnpm pm2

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

# runs on the server
server_() {
  local folder="$1" pm2Name="$2" data="${3:-}"

  cd "$HOME/$folder" || exit 1

  # nvm has to load before "set -eu", which breaks it
  export NVM_DIR="$HOME/.nvm"
  . "$NVM_DIR/nvm.sh"
  # pnpm and pm2 are only installed for the default node, so keep it as a fallback
  export PATH="$PATH:$(dirname "$(nvm which default)"):$HOME/.local/share/pnpm:$HOME/.bun/bin"
  if [ -f .nvmrc ]; then nvm use || exit 1; fi
  set -euo pipefail

  # check before changing anything
  local tool
  for tool in git node pnpm pm2; do
    command -v "$tool" >/dev/null || { echo "Can't find $tool on the server."; exit 1; }
  done
  pm2 describe "$pm2Name" >/dev/null || { echo "pm2 has no app called $pm2Name."; exit 1; }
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
    rm -rf .outputBackup
    if [ -d .output ]; then cp -a .output .outputBackup; fi
    if ! pnpm run build; then
      if [ -d .outputBackup ]; then
        rm -rf .output
        mv .outputBackup .output
      fi
      echo "Build failed, so nothing was restarted."
      exit 1
    fi
    rm -rf .outputBackup
  fi

  # follow the logs from just before the restart until ~10 seconds after, to catch load errors
  timeout 12 pm2 logs "$pm2Name" --lines 0 &
  local logs=$!
  sleep 2

  # restarting by name keeps the settings pm2 already has, including its node version
  pm2 restart "$pm2Name"
  local pid
  pid="$(pm2 pid "$pm2Name")"
  wait "$logs" || true # timeout always counts as an error
  # a different pid means it crashed and pm2 started it again
  if [ -z "$pid" ] || [ "$pid" = "0" ] || [ "$pid" != "$(pm2 pid "$pm2Name")" ]; then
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
