#!/usr/bin/env bash
# スクショを PR のブランチに「追加するコミット」と「すぐ削除するコミット」の2つで載せて push し、
# 画像が残っている側（追加したコミット）の SHA に固定した URL を出力する。
#
# PR をスカッシュマージすれば、追加と削除が打ち消し合って main には何も入らない。
# 画像は PR の参照（refs/pull/<番号>/head）から辿れるコミットにだけ残り、PR のコメントからは見え続ける。
# 長生きするブランチやコードベースに、PR 限りの画像を置かないための方式。
#
# 作業は一時的な作業ツリーで行うので、いまの作業ツリー（未コミットの変更など）には触らない。
#
# 使い方: upload_assets.sh <PR番号> <画像ファイル>...
# 出力:   1行に1つ「ファイル名<TAB>URL」
set -euo pipefail

pr="${1:?usage: upload_assets.sh <pr-number> <files...>}"
shift
[ "$#" -gt 0 ] || { echo "画像ファイルを1つ以上指定してください" >&2; exit 2; }

repo="$(git rev-parse --show-toplevel)"
slug="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
branch="$(gh pr view "$pr" --json headRefName -q .headRefName)"
dir="docs/pr-images/pr-$pr"

git -C "$repo" fetch -q origin "$branch"
remote_sha="$(git -C "$repo" rev-parse "origin/$branch")"

# ローカルに push していないコミットがあると、あとで早送りできなくなるので先に止める
if git -C "$repo" show-ref -q --verify "refs/heads/$branch"; then
  local_sha="$(git -C "$repo" rev-parse "refs/heads/$branch")"
  if [ "$local_sha" != "$remote_sha" ] && ! git -C "$repo" merge-base --is-ancestor "$local_sha" "$remote_sha"; then
    echo "ローカルの $branch に push していないコミットがあります。先に push してください。" >&2
    exit 1
  fi
fi

tree="$(mktemp -d)/pr-images"
cleanup() { git -C "$repo" worktree remove --force "$tree" >/dev/null 2>&1 || true; }
trap cleanup EXIT
git -C "$repo" worktree add -q --detach "$tree" "$remote_sha"

mkdir -p "$tree/$dir"
for f in "$@"; do
  cp "$f" "$tree/$dir/$(basename "$f")"
done
git -C "$tree" add "$dir"
git -C "$tree" commit -q -m "docs: PR #$pr 用の比較画像を追加しました"
image_sha="$(git -C "$tree" rev-parse HEAD)"

git -C "$tree" rm -q -r "$dir"
git -C "$tree" commit -q -m "docs: PR #$pr 用の比較画像を削除しました（画像は直前のコミットに残ります）"

git -C "$tree" push -q origin "HEAD:refs/heads/$branch"
new_sha="$(git -C "$tree" rev-parse HEAD)"

# ローカルのブランチも追いつかせる（追加と削除で差分はゼロなので、作業ツリーのファイルは変わらない）
git -C "$repo" fetch -q origin "$branch"
if [ "$(git -C "$repo" branch --show-current)" = "$branch" ]; then
  git -C "$repo" merge -q --ff-only "$new_sha"
elif git -C "$repo" show-ref -q --verify "refs/heads/$branch"; then
  git -C "$repo" update-ref "refs/heads/$branch" "$new_sha"
fi

for f in "$@"; do
  name="$(basename "$f")"
  printf '%s\thttps://github.com/%s/blob/%s/%s/%s?raw=true\n' "$name" "$slug" "$image_sha" "$dir" "$name"
done
