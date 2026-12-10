---
name: pr-creater
description: >-
  saidaijimachidukuri_lp_v2 で変更をコミットし、main 向けの Pull Request を決まったテンプレートで作り、
  hp/ や web/ の見た目に関わる変更なら、変更前（main）と変更後のスクショをローカルで撮って
  PR 本文ではなく PR にぶら下げるコメントに貼るスキル。
  「PR作って」「コミットしてPR」「プルリク出して」「PRにスクショ貼って」「変更箇所の画像をPRに」など、
  このリポジトリで PR を作る・PR に画面の画像を付けるときは、名前を出されなくても必ずこのスキルを使う。
---

# PR作成スキル (pr-creater)

このリポジトリでは「main から切ったブランチ → PR → マージ → ローカルから fetch してデプロイ」で運用している。
このスキルは、そのうち **コミットから PR 作成、スクショのコメント投稿まで** を毎回同じ形でやるためのもの。

スクショを PR 本文ではなくコメントに入れるのは、本文を「何を・なぜ・どう確認したか」の文章だけにして読みやすく保ち、
画像は差し替えや追加があってもコメントを足すだけで済むようにするため。

**PR や Issue に紐づく画像のような、寿命の短いものは、長く残るコードベースやブランチに置かない。**
スクショは PR のブランチに「追加するコミット」と「すぐ削除するコミット」の2つで載せ、
追加したコミットの SHA に固定した URL でコメントから参照する。PR をスカッシュマージすれば追加と削除が打ち消し合い、
main のファイルにも履歴にも画像は入らない。画像は PR の参照から辿れるコミットにだけ残り、PR が残る限り表示され続ける。
このため、このスキルで作った PR は **スカッシュマージ前提**。

スクリプトは `.agents/skills/pr-creater/scripts/` にある（以下 `$S` と書く）。

```bash
S=.agents/skills/pr-creater/scripts
```

## 流れ

1. main が最新か確かめる
2. ブランチを確かめる
3. コミットする
4. ビルドで確認する
5. push して PR を作る（テンプレート: `assets/pr-body.md`）
6. 画面に関わる変更なら、変更前後のスクショを撮る
7. スクショを PR のブランチに載せてすぐ消し、PR にコメントする（テンプレート: `assets/screenshot-comment.md`）
8. ユーザーに報告する

### 1. main が最新か確かめる

ローカルの `main` が遅れていると、PR のブランチが古い main から切られ、
確認したビルドに他の人の変更（たとえばロゴ差し替え）が入っていない、ということが起きる。最初に必ず確かめる。

```bash
git fetch origin
git rev-list --left-right --count main...origin/main   # 右の数字が 0 でなければ遅れている
git fetch origin main:main                               # main を checkout していなければこれで早送りできる
```

作業ブランチが `origin/main` より古いところから切られていたら、`git rebase --autostash origin/main` で乗せ直す。
まだ push していなければそのままでよい。すでに push 済みなら force push が必要になるので、ユーザーに確認してから
`git push --force-with-lease` を使う。

### 2. ブランチを確かめる

- `main` の上で作業していたら、コミットする前に main からブランチを切る。
- 記事ブランチ（`feat/article/...`）など、関係ない作業のブランチに混ぜない。別の変更なら main から新しく切る。
- ブランチ名: `<type>/<範囲>/<内容>`。例: `fix/hp/hero-title`, `feat/article/jugosho-shrine-history`, `chore/skills/pr-creater`

### 3. コミットする

- PR に入れるファイルだけを名前で `git add` する。作業ツリーにある関係ない未追跡ファイルや削除（記事の下書き、`.vscode/` など）は入れない。`git add -A` や `git add .` は使わない。
- メッセージは日本語で、このリポジトリの書き方に合わせる:

  ```
  <type>(<範囲>): <何をしたか>しました
  ```

  例: `fix(hp): ヒーロータイトルを「ここ西大寺北地域まちづくり協議会から」に変更しました`

  type は `feat` / `fix` / `chore` / `docs` / `refactor` など。範囲は `hp` / `web` / `backend` / `skills` / `git` など。
- 末尾にはそのセッションで指定されている `Co-Authored-By:` 行を付ける。

### 4. ビルドで確認する

変更したワークスペースを `Makefile` でビルドする（`make hp-build` / `make web-build` / `make backend-build`）。
作業ツリーで `Makefile` が消えているなど `make` が使えないときは、そのワークスペースで `npm run build` を使い、
そのことを報告に書く。文言の変更なら、生成物（`hp/dist/...`）に新しい文言が入っていることまで確かめる。

### 5. push して PR を作る

```bash
git push -u origin <ブランチ>
gh pr create --base main --head <ブランチ> --title "<コミットの1行目と同じ形>" --body-file <本文ファイル>
```

本文は `assets/pr-body.md` を埋めて作る。書くときの考え方:

- **概要**は、レビューする人が差分を開かなくても分かるように。文言変更なら変更前／変更後を並べる。
- **確認**には、実際に実行したことだけを書く。確認していないこと（スマホ幅など）は「未確認」と書く。やっていない確認を書かない。
- **スクリーンショット**の欄には画像を貼らない。画像はコメントに貼る。
- 最後の `🤖 Generated with [Claude Code](https://claude.com/claude-code)` 行は残す。

### 6. 画面に関わる変更なら、変更前後のスクショを撮る

撮るのは、`hp/src`, `hp/public`, `web/src`, `web/public`, `web/index.html` などが変わったとき。
`backend/` やスキル、ドキュメントだけの変更なら撮らずに 8 へ進む。

撮るのは **PC 幅（1280px）の変更前（main）と変更後** の2枚を、変更した箇所ごとに。

1. 差分を読んで、変わった箇所が見える **ページのパス** と **CSS セレクタ** を決める。
   - 例: トップページのヒーロー → パス `/`、セレクタ `#Top`
   - 例: ブログ記事 → パス `/blog/<slug>/`、セレクタ `article` など
   - セレクタは、変わった部分が収まる一番小さい要素にする。ページ全体を撮ると、どこが変わったのか分からなくなる。
     ただしヘッダー・フッターなど全ページ共通の変更なら、その要素をトップページで撮る。
2. 変更前と変更後をビルドする（PR に入るコミットだけでビルドされ、未コミットの変更は入らない）:

   ```bash
   OUT=<スクラッチパッドなどの一時ディレクトリ>/pr-shots
   $S/build_before_after.sh hp "$OUT"          # web なら hp の代わりに web。base は既定で origin/main
   # いまの作業ブランチではない PR を撮るときは、3つ目に base、4つ目に head を渡す
   $S/build_before_after.sh hp "$OUT" origin/main origin/fix/hp/hero-title
   ```

3. 撮る（初回だけ `npm --prefix $S install` が要る。ブラウザはインストール済みの Google Chrome を使う）:

   ```bash
   node $S/capture.mjs --dir "$OUT/before/dist" --path / --selector "#Top" --out "$OUT/hero-before.png"
   node $S/capture.mjs --dir "$OUT/after/dist"  --path / --selector "#Top" --out "$OUT/hero-after.png"
   ```

   ファイル名は `<箇所>-before.png` / `<箇所>-after.png`。撮ったら画像を自分で開いて、変更箇所が写っているか確かめる。

- 新しく追加したページなど、変更前に存在しない画面は変更後だけ撮り、コメントの変更前の欄に「（新規ページ）」と書く。
- `web/`（管理画面）のうちログインが要る画面は、このスクリプトでは撮れない。撮れなかったことをコメントと報告に書く。

### 7. スクショを PR のブランチに載せてすぐ消し、PR にコメントする

リポジトリは非公開で、GitHub の API では PR コメントに画像を直接添付できない。そこで、スクショを PR のブランチの
`docs/pr-images/pr-<PR番号>/` にコミットし、すぐ次のコミットで削除して push する。コメントでは、画像が残っている
「追加したコミット」の SHA に固定した URL を使う。画像を見られるのは、このリポジトリにアクセスできる人だけ。

```bash
$S/upload_assets.sh <PR番号> "$OUT"/*-before.png "$OUT"/*-after.png
# → 「ファイル名<TAB>URL」が1行ずつ出る
```

- 作業は一時的な作業ツリーで行うので、いまの作業ツリーの未コミットの変更には触らない。
- push 後、ローカルの PR ブランチも追いつかせる（差分はゼロなので作業ツリーのファイルは変わらない）。
- ローカルの PR ブランチに push していないコミットがあると止まる。先に push する。
- 画像を置くための専用ブランチ（`pr-assets` のような、マージされずに残り続けるブランチ）は作らない。

`assets/screenshot-comment.md` を埋めてコメント本文を作り、投稿する:

```bash
gh pr comment <PR番号> --body-file <コメント本文ファイル>
```

投稿したら、PR のページを開いて画像が表示されていることを確かめる（ブラウザペインで GitHub にログインしていれば見られる）。
ログインしていないときは、PR ページは 404 になり、画像 URL も curl では 404 になる（非公開リポジトリなので正常）。
その場合は、GitHub がコメントを HTML にしたときに画像 URL を書き換えていないことだけ確かめ、
画面での表示はユーザーに見てもらうよう報告に書く:

```bash
gh api repos/<owner>/<repo>/issues/comments/<コメントID> -H "Accept: application/vnd.github.html+json" -q .body_html | grep -o '<img[^>]*>'
```

表示されないと分かったら、URL と見え方を報告し、完了扱いにしない。

撮り直したときは、もう一度 `upload_assets.sh` を実行して、新しいコメントを足す。前のコメントは書き換えない（どの時点の画面だったかが残るように）。

### 8. ユーザーに報告する

- PR とスクショのコメントのリンク
- コミットに入れたファイルと、入れなかった作業ツリーの変更
- 実行した確認と、確認していないこと
- マージ後にユーザーがすること（このリポジトリでは、ローカルから fetch してデプロイ）
- スクショを載せた PR は **Squash and merge でマージする** こと。通常のマージだと、画像の追加・削除の2コミットが main の履歴に入ってしまう

マージはしない。マージとデプロイはユーザーがする。
