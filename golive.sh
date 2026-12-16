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
# The server has one pm2, which /usr/local/bin/pm2 always runs, whichever node nvm is using.
# It keeps running on the node it was installed with, so don't uninstall that version.

host="${GOLIVE_HOST:-root@p.jasperstephenson.com}"
pm2=/usr/local/bin/pm2

# colors, only when this is running in a terminal (the server gets told through GOLIVE_COLOR)
if [ -t 1 ]; then GOLIVE_COLOR=1; fi
bold="" dim="" red="" green="" yellow="" reset=""
if [ -n "${GOLIVE_COLOR:-}" ]; then
  bold=$'\e[1m' dim=$'\e[2m' red=$'\e[31m' green=$'\e[32m' yellow=$'\e[33m' reset=$'\e[0m'
fi
step() { printf '\n%s→ %s%s\n' "$bold" "$*" "$reset"; }
info() { printf '%s  %s%s\n' "$dim" "$*" "$reset"; }
warn() { printf '%s! %s%s\n' "$yellow" "$*" "$reset"; }
good() { printf '\n%s✓ %s%s\n' "$green$bold" "$*" "$reset"; }
fail() { printf '\n%s✗ %s%s\n' "$red$bold" "$*" "$reset"; exit 1; }

# runs here, on your computer
local_() {
  set -euo pipefail
  local folder="${1:-}" pm2Name="${2:-}" data="${3:-}"
  if [ -z "$folder" ] || [ -z "$pm2Name" ]; then
    echo "Usage: golive.sh <folder on server> <pm2 name> [data folder]"
    exit 1
  fi

  if [ -n "$(git status --porcelain)" ]; then
    warn "You have uncommitted changes, which won't go live."
  fi
  step "Pushing from here"
  git pull --no-rebase --no-edit
  git push

  # sends this file over ssh, so the server never has an old copy
  step "Connecting to $host"
  ssh "$host" "GOLIVE_COLOR=${GOLIVE_COLOR:-} bash -s -- --onServer '$folder' '$pm2Name' '$data'" < "$0"

  # get the data commit that the server just pushed
  if [ -n "$data" ]; then
    step "Getting the live data back here"
    git pull --no-rebase --no-edit
  fi
}

# runs on the server
server_() {
  local folder="$1" pm2Name="$2" data="${3:-}"

  cd "$HOME/$folder" || fail "Can't find the folder $folder on the server."

  # nvm has to load before "set -eu", which breaks it
  export NVM_DIR="$HOME/.nvm"
  . "$NVM_DIR/nvm.sh"
  # pnpm is only installed for the default node, so keep it as a fallback
  export PATH="$PATH:$(dirname "$(nvm which default)"):$HOME/.local/share/pnpm:$HOME/.bun/bin"
  if [ -f .nvmrc ]; then nvm use >/dev/null || fail "Can't use the node version in .nvmrc."; fi
  set -euo pipefail

  # check before changing anything
  local tool
  for tool in git node pnpm "$pm2"; do
    command -v "$tool" >/dev/null || fail "Can't find $tool on the server."
  done
  # looks at processes, because asking pm2 would start a daemon if there wasn't one
  local daemons
  daemons="$(pgrep -c -f '^PM2 .*God Daemon' || true)"
  if [ "$daemons" != 1 ]; then fail "There should be 1 pm2 daemon running on the server, but there are $daemons."; fi
  "$pm2" describe "$pm2Name" >/dev/null 2>&1 || fail "pm2 has no app called $pm2Name."
  info "$pm2Name, in ~/$folder, with node $(node -v)"

  step "Pulling on the server"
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
      fail "Couldn't pull, so nothing was restarted. The data is committed on the server."
    fi
    git push
  else
    git pull --ff-only
  fi

  step "Installing"
  pnpm install --frozen-lockfile

  if [ -n "$(node -p "require('./package.json').scripts?.build || ''")" ]; then
    step "Building"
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
      fail "Build failed, so nothing was restarted."
    fi
    rm -rf .outputBackup distBackup
  fi

  step "Restarting, then watching the logs for 10 seconds"
  # follow the logs from just before the restart, to catch load errors
  timeout 12 "$pm2" logs "$pm2Name" --raw --lines 0 | sed -u '/\[TAILING\]/d; s/^/  /' &
  local logs=$!
  sleep 2

  # restarting by name keeps the settings pm2 already has, including its node version
  "$pm2" restart "$pm2Name" >/dev/null || fail "pm2 couldn't restart $pm2Name."
  local pid
  pid="$("$pm2" pid "$pm2Name")"
  wait "$logs" || true # timeout always counts as an error
  # a different pid means it crashed and pm2 started it again
  if [ -z "$pid" ] || [ "$pid" = "0" ] || [ "$pid" != "$("$pm2" pid "$pm2Name")" ]; then
    fail "$pm2Name is not staying up!"
  fi
  checkPort "$pid"
  good "$pm2Name is live${port:+ on port $port} (took ${SECONDS}s)"
}

# Makes sure the app is listening on its PORT, because pm2 can call an app "online" when it didn't load.
# Gives slow starters 20 more seconds. Skips apps that have no PORT set in pm2.
checkPort() {
  port="$(tr '\0' '\n' <"/proc/$1/environ" | sed -n 's/^PORT=//p' || true)"
  if [ -z "$port" ]; then warn "No PORT set in pm2, so I can't check that it's listening."; return; fi
  local try
  for try in {1..20}; do
    if [ -n "$(ss -ltnH "sport = :$port")" ]; then return; fi
    sleep 1
  done
  fail "It's running, but nothing is listening on port $port! Check: pm2 logs"
}

if [ "${1:-}" = "--onServer" ]; then
  shift
  # the rest of this file comes in through stdin, so don't let other commands read it
  server_ "$@" </dev/null
else
  local_ "$@"
fi
