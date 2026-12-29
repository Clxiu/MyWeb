#!/usr/bin/env bash
set -euo pipefail
dir="${1:-build/models}"
test -d "$dir"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# Pin the optimizer; source models remain unchanged.
npm install --prefix "$tmp" --no-audit --no-fund @gltf-transform/cli@4.5.0
cli="$tmp/node_modules/.bin/gltf-transform"
total_before=0
total_after=0
for input in "$dir"/*.glb; do
  name=$(basename "$input")
  before=$(wc -c < "$input")
  total_before=$((total_before + before))
  output="$tmp/$name"
  if "$cli" optimize "$input" "$output" --compress meshopt --texture-compress webp --texture-size 1024 --simplify false --flatten false --join false --instance false --palette false; then
    after=$(wc -c < "$output")
    if (( after < before )); then
      mv "$output" "$input"
    fi
  else
    echo "::warning::Optimization failed for $name; keeping original."
  fi
  after=$(wc -c < "$input")
  total_after=$((total_after + after))
  printf '%s: %s -> %s bytes\n' "$name" "$before" "$after"
done
printf 'Total model bytes: %s -> %s\n' "$total_before" "$total_after"
