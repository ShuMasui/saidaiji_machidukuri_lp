#!/usr/bin/env bash
# 変更前（base）と変更後（head、既定はいまの HEAD）を、それぞれ別の作業ツリーでビルドする。
# 未コミットの変更や未追跡ファイルはビルドに入らない（PR に入る内容だけを撮るため）。
#
# 使い方: build_before_after.sh <hp|web> <出力先ディレクトリ> [base=origin/main] [head=HEAD]
# 出力:   <出力先>/before/dist, <出力先>/after/dist
set -euo pipefail

workspace="${1:?usage: build_before_after.sh <hp|web> <outdir> [base]}"
outdir="${2:?usage: build_before_after.sh <hp|web> <outdir> [base]}"
base="${3:-origin/main}"

case "$workspace" in hp|web) ;; *) echo "workspace must be hp or web" >&2; exit 2 ;; esac

repo="$(git rev-parse --show-toplevel)"
head="${4:-HEAD}"
head_sha="$(git -C "$repo" rev-parse "$head")"
base_sha="$(git -C "$repo" rev-parse "$base")"

if [ ! -d "$repo/$workspace/node_modules" ]; then
  echo "$repo/$workspace/node_modules がありません。先に依存関係を入れてください。" >&2
  exit 1
fi

mkdir -p "$outdir"
outdir="$(cd "$outdir" && pwd)"

build_one() {
  local name="$1" sha="$2"
  local tree="$outdir/$name/tree"
  rm -rf "$outdir/$name"
  git -C "$repo" worktree add --detach "$tree" "$sha" >/dev/null
  # 依存関係はリポジトリ本体のものを共有する（package.json が変わる PR では作業ツリー側で npm ci すること）
  ln -s "$repo/$workspace/node_modules" "$tree/$workspace/node_modules"
  (cd "$tree/$workspace" && npm run build >"$outdir/$name/build.log" 2>&1) || {
    echo "$name のビルドに失敗しました: $outdir/$name/build.log" >&2
    git -C "$repo" worktree remove --force "$tree"
    exit 1
  }
  mv "$tree/$workspace/dist" "$outdir/$name/dist"
  git -C "$repo" worktree remove --force "$tree"
}

build_one before "$base_sha"
build_one after "$head_sha"

echo "before: $outdir/before/dist ($base -> ${base_sha:0:7})"
echo "after:  $outdir/after/dist ($head -> ${head_sha:0:7})"
