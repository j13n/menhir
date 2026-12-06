#!/usr/bin/env bash
# Installs the workspace with Solid 2's packages pinned to one version, so
# menhir's tests run against the oldest or newest Solid an app may have:
#
#   .github/scripts/pin-solid.sh min     # the floor of menhir's peer range
#   .github/scripts/pin-solid.sh latest  # each package's latest release
#
# It writes pnpm overrides into pnpm-workspace.yaml and rewrites the lockfile,
# so run it in CI or in a throwaway checkout, not in a working tree you keep.
set -euo pipefail

which=${1:?usage: pin-solid.sh min|latest}
cd "$(dirname "$0")/../.."

# The runtime, its reactive core, the JSX compiler apps build with, and
# @solidjs/diagnostics, which must share the runtime's copy of
# @solidjs/signals or it records nothing (test/workspace/signals.test.ts).
packages=(solid-js @solidjs/web @solidjs/signals @solidjs/compiler @solidjs/diagnostics)

case $which in
  min)
    range=$(jq -r '.peerDependencies["solid-js"]' packages/menhir/package.json)
    floor=${range#^}
    version() { echo "$floor"; }
    ;;
  latest)
    version() { npm view "$1" version; }
    ;;
  *)
    echo "usage: pin-solid.sh min|latest" >&2
    exit 1
    ;;
esac

# Indexed like `packages`; macOS's bash 3 has no associative arrays.
pinned=()
for package in "${packages[@]}"; do
  pinned+=("$(version "$package")")
done

# `solid-js@^2` leaves the Solid 1 apps under test/manual on their own version.
{
  echo
  echo "overrides:"
  for i in "${!packages[@]}"; do
    selector=${packages[$i]}
    [ "$selector" = solid-js ] && selector="solid-js@^2"
    echo "  \"$selector\": \"${pinned[$i]}\""
  done
} >> pnpm-workspace.yaml

pnpm install --no-frozen-lockfile

# The lockfile is what was installed: each package resolves to the pinned
# version and no other (Solid 1's solid-js aside).
status=0
for i in "${!packages[@]}"; do
  package=${packages[$i]}
  pattern="^ {2}'?${package//\//\\/}@([^:'(]+)"
  found=$(grep -oE "$pattern" pnpm-lock.yaml | sed -E "s/$pattern/\1/" | sort -u)
  [ "$package" = solid-js ] && found=$(grep -E '^2\.' <<< "$found" || true)
  found=$(echo $found)
  if [ "$found" = "${pinned[$i]}" ]; then
    echo "$package $found"
  else
    echo "::error::$package resolved to '$found', not ${pinned[$i]}"
    status=1
  fi
done
exit $status
