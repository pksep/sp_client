#!/usr/bin/env bash
set -euo pipefail

latest=$(git tag --list 'desktop-v*' --sort=-version:refname |
  sed -nE '/^desktop-v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/p' |
  sed -n '1p')

if [[ -z $latest ]]; then
  echo 'version=0.0.1'
elif [[ $(git rev-parse HEAD) == "$(git rev-parse "$latest^{commit}")" ]]; then
  echo "version=${latest#desktop-v}"
elif git merge-base --is-ancestor HEAD "$latest^{commit}"; then
  echo 'version='
else
  version=${latest#desktop-v}
  echo "version=${version%.*}.$(( ${version##*.} + 1 ))"
fi
