#!/usr/bin/env bash
# スクショを専用ブランチ pr-assets の pr-<番号>/ に置いて push し、PR コメントに貼れる URL を出力する。
# pr-assets は main と履歴を共有しない（orphan）ブランチ。main にも PR の差分にも画像は入らない。
#
# 使い方: upload_assets.sh <PR番号> <画像ファイル>...
# 出力:   1行に1つ「ファイル名<TAB>URL」
set -euo pipefail

pr="${1:?usage: upload_assets.sh <pr-number> <files...>}"
shift
[ "$#" -gt 0 ] || { echo "画像ファイルを1つ以上指定してください" >&2; exit 2; }

branch="pr-assets"
repo="$(git rev-parse --show-toplevel)"
slug="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
tree="$(mktemp -d)/pr-assets"

created_local_branch=0
cleanup() {
  git -C "$repo" worktree remove --force "$tree" >/dev/null 2>&1 || true
  # 初回に orphan で作ったローカルブランチは残さない（次回以降は origin/pr-assets から作業する）
  if [ "$created_local_branch" = 1 ]; then git -C "$repo" branch -D "$branch" >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT

if git -C "$repo" ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
  git -C "$repo" fetch -q origin "$branch"
  git -C "$repo" worktree add --detach "$tree" "origin/$branch" >/dev/null
else
  git -C "$repo" worktree add --detach "$tree" >/dev/null
  git -C "$tree" switch -q --orphan "$branch"
  created_local_branch=1
  printf '# pr-assets\n\nPR コメントに貼るスクショ置き場です（pr-creater スキルが使います）。main にはマージしません。\n' >"$tree/README.md"
fi

mkdir -p "$tree/pr-$pr"
for f in "$@"; do
  cp "$f" "$tree/pr-$pr/$(basename "$f")"
done

git -C "$tree" add -A
if git -C "$tree" diff --cached --quiet; then
  echo "変更なし（同じ画像がすでに置かれています）" >&2
else
  git -C "$tree" commit -q -m "chore(pr-assets): PR #$pr のスクショを追加しました"
fi
git -C "$tree" push -q origin "HEAD:refs/heads/$branch"

sha="$(git -C "$tree" rev-parse HEAD)"
for f in "$@"; do
  name="$(basename "$f")"
  # コミットSHAで固定した URL にする（あとで同名ファイルを上書きしても過去のコメントの画像は変わらない）
  printf '%s\thttps://github.com/%s/blob/%s/pr-%s/%s?raw=true\n' "$name" "$slug" "$sha" "$pr" "$name"
done
