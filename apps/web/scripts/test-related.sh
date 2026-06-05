#!/usr/bin/env bash
set -euo pipefail

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

staged=$(git diff --staged --name-only --diff-filter=ACMR 2>/dev/null \
  | grep -E '\.(ts|tsx)$' \
  | grep -v '^src/gql/' \
  || true)

if [[ -z "$staged" ]]; then
  echo "[test-related] staged ts/tsx 변경 없음 — skip" >&2
  exit 0
fi

count=$(printf '%s\n' "$staged" | wc -l)
echo "[test-related] vitest related (${count} 파일)" >&2

printf '%s\n' "$staged" | xargs pnpm vitest related --run --passWithNoTests
