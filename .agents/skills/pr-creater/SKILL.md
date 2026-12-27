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

**PR や Issue に紐づく画像のような、寿命の短いものは、リポジトリに置かない。**
スクショは `gh pr comment --attach` で GitHub に直接アップロードし、コメントに添付する。
ブランチにもコミットにも画像は入らない。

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
7. スクショを添付して PR にコメントする（テンプレート: `assets/screenshot-comment.md`）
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
2. 変更前と変更後をビルドする。ビルドされるのはローカルの `HEAD` のコミットなので、先に push して、
   `git rev-parse HEAD` と `gh pr view <PR番号> --json headRefOid -q .headRefOid` が同じことを確かめる
   （PR に無い画面を撮らないため）。未コミットの変更は入らない:

   ```bash
   OUT=<スクラッチパッドなどの一時ディレクトリ>/pr-shots
   $S/build_before_after.sh hp "$OUT"          # web なら hp の代わりに web。base は既定で origin/main
   # いまの作業ブランチではない PR を撮るときは、3つ目に base、4つ目に head を渡す
   $S/build_before_after.sh hp "$OUT" origin/main origin/fix/hp/hero-title
   ```

   最後に出る `before` / `after` の短い SHA は、コメントの表の見出しに使う。

3. 撮る（初回だけ `npm --prefix $S install` が要る。ブラウザはインストール済みの Google Chrome を使う）:

   ```bash
   node $S/capture.mjs --dir "$OUT/before/dist" --path / --selector "#Top" --out "$OUT/hero-before.png"
   node $S/capture.mjs --dir "$OUT/after/dist"  --path / --selector "#Top" --out "$OUT/hero-after.png"
   ```

   ファイル名は `<箇所>-before.png` / `<箇所>-after.png`（`<箇所>` は空白なしの英数字）。撮ったら画像を自分で開いて、変更箇所が写っているか確かめる。

- 新しく追加したページなど、変更前に存在しない画面は変更後だけ撮り、コメントの変更前の欄に「（新規ページ）」と書く。
- `web/`（管理画面）のうちログインが要る画面は、このスクリプトでは撮れない。撮れなかったことをコメントと報告に書く。

### 7. スクショを添付して PR にコメントする

`gh pr comment --attach` を使う。`gh` は 2.103.0 以上が要る（`gh --version` で確かめる）。
古いときは `brew upgrade gh` をユーザーに頼み、更新されるまで画像の投稿だけを保留にする。
画像をブランチにコミットする方法では代用しない。

投稿を保留・中止したときは、PR 本文の「スクリーンショット」の欄を「画面の変更あり。画像は未掲載（理由）」に直し
（`gh pr edit <PR番号> --body-file <本文ファイル>`）、報告にも書く。あとで投稿できたら元の文に戻す。

1. **写っているものを確かめる。** 添付した画像を見られる範囲はリポジトリの公開範囲と同じで
   （`gh repo view --json visibility`。2026年12月時点では公開なので、誰でも見られる）、一度アップロードすると自分では消せない。
   個人情報や、`web/`（管理画面）の公開していない内容が写っていたら、投稿せずにユーザーに相談する。

2. **コメント本文を作る。** `assets/screenshot-comment.md` を埋めて、画像と同じ `$OUT` に `comment.md` として保存する。
   画像は `![変更前: トップページ ヒーロー](./hero-before.png)` のように、Markdown の画像記法とファイル名で書く。
   投稿するときに `gh` が、ファイル名をアップロード後の URL に置き換える。表の中でも置き換わるので、1回の投稿で完成する。
   `<img src="...">` は使わない。置き換わらずに表の中の画像が壊れ、添付した画像はコメントの末尾に別に追加されてしまう。

3. **投稿する。** 本文に書いた画像を、1枚につき1つの `--attach` で全部渡す:

   ```bash
   gh pr comment <PR番号> --body-file "$OUT/comment.md" \
     --attach "$OUT/hero-before.png" --attach "$OUT/hero-after.png"
   # → https://github.com/<owner>/<repo>/pull/<PR番号>#issuecomment-<コメントID>
   ```

4. **確かめる。** 投稿されたコメントの画像を一覧にする:

   ```bash
   gh api "repos/{owner}/{repo}/issues/comments/<コメントID>" -q .body | grep -oE '\]\([^)]*\)'
   ```

   枚数が合っていて、全部が `https://github.com/user-attachments/assets/...` になっていればよい。
   続けて PR のページをブラウザで開き、画像が表示されていることを見る。ブラウザで見られないときは、
   表示は未確認だと報告に書く。表示されないと分かったら、URL と見え方を報告し、完了扱いにしない。

**`gh` がエラーで終わったとき:** アップロードが途中で失敗しても、1枚でも成功していればコメントは投稿される。
コメントの URL が出力されたかどうかで分ける。

- **URL がまだ一度も出ていない**: コメントは投稿されていない。原因を直して、同じコマンドをもう一度実行する。
- **URL が出た**: 一部の画像が欠けたコメントが投稿されている。同じコマンドに `--edit-last` を付けて実行し、
  そのコメントを全部の画像で置き換える。これも失敗したら、次も `--edit-last` を付けたまま実行する（外すとコメントが二重になる）。
  `--edit-last` が書き換えるのは「このアカウントがその PR に最後に書いたコメント」で、ユーザー本人のコメントも含まれる。
  実行する前に、最後のコメントが出力された URL のものであることを確かめ、違っていたら実行せずにユーザーに相談する:

  ```bash
  gh pr view <PR番号> --json comments -q '[.comments[] | select(.viewerDidAuthor)] | last | .url'
  ```

撮り直したときは、6 の push の確認からやり直して、新しいコメントを足す。前のコメントは書き換えない（どの時点の画面だったかが残るように）。

### 8. ユーザーに報告する

- PR とスクショのコメントのリンク
- コミットに入れたファイルと、入れなかった作業ツリーの変更
- 実行した確認と、確認していないこと
- マージ後にユーザーがすること（このリポジトリでは、ローカルから fetch してデプロイ）

マージはしない。マージとデプロイはユーザーがする。
