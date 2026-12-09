#!/usr/bin/env bash
set -euo pipefail

# A failed upload stays in the draft until every tested package is available.
git fetch origin --tags
candidate=${RELEASE_TAG#desktop-v}
latest=$(git tag --list 'desktop-v*' --sort=-version:refname | sed -nE '/^desktop-v[0-9]+\.[0-9]+\.[0-9]+$/p' | sed -n '1p')
if [[ -n $latest && $candidate != "${latest#desktop-v}" &&
      $(printf '%s\n' "$candidate" "${latest#desktop-v}" | sort -V | tail -1) != "$candidate" ]]; then
  echo "A newer desktop tag already exists: $latest"
  exit 0
fi
if git show-ref --quiet --verify "refs/tags/$RELEASE_TAG"; then
  [[ $(git rev-parse "$RELEASE_TAG^{commit}") == "$GITHUB_SHA" ]] || { echo 'Desktop version already used by another commit' >&2; exit 1; }
else
  gh api -X POST "repos/$GITHUB_REPOSITORY/git/refs" -f ref="refs/tags/$RELEASE_TAG" -f sha="$GITHUB_SHA" >/dev/null
fi
if ! gh release view "$RELEASE_TAG" >/dev/null 2>&1; then
  gh release create "$RELEASE_TAG" --verify-tag --target "$GITHUB_SHA" --draft --latest=false \
    --title "Smart Press Desktop ${RELEASE_TAG#desktop-v}" --generate-notes
fi

if [[ $(gh release view "$RELEASE_TAG" --json isDraft --jq .isDraft) == true ]]; then
  target=$(gh release view "$RELEASE_TAG" --json targetCommitish --jq .targetCommitish)
  [[ $target == "$GITHUB_SHA" ]] || { echo "Draft belongs to another commit: $target" >&2; exit 1; }
  gh release upload "$RELEASE_TAG" publish/* --clobber
  gh release edit "$RELEASE_TAG" --draft=false --latest
fi
