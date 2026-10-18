---
name: create-article
description: >-
  Creates and publishes new blog articles and activity reports for saidaijimachidukuri_lp_v2.
  Use this skill whenever creating new blog posts, converting PDF flyers into eye-catching screenshots,
  uploading related PDFs to Firebase Storage, generating download URLs, and testing builds.
---

# 記事作成スキル (create-article)

本スキルは、「西大寺北地域まちづくり協議会 公式サイト」において、新しいブログ記事・活動だより・イベント告知を作成・公開するための公式ワークフローと自動化スクリプト（Python）を提供します。

---

## 記事作成の8ステップフロー

以下の手順を順番に実施して記事を作成・検証します。

```mermaid
graph TD
    Step1[1. slugの決定] --> Step2[2. タイトルの決定]
    Step2 --> Step3[3. 本文の執筆]
    Step3 --> Step4_6[4~6. PDFスクショ作成 & Storageアップロード & リンク貼付]
    Step4_6 --> Step7[7. ビルドチェック (npm run build)]
    Step7 --> Step8[8. 表示確認 (npm run dev)]
```

### ステップ 1: slug を決める
- 記事の識別子（slug）を決定します。
- **命名規則:** `YYYY-MM-DD-英語小文字とハイフン`
  - *例:* `2026-09-06-fureaimatsuri-promotion`
- Markdown ファイル名は `hp/src/content/blog/<slug>.md` となります。

### ステップ 2: タイトルを決める
- 記事のタイトル（Frontmatter の `title`）を決定します。
- 住民や閲覧者に分かりやすいよう、【告知】【報告】等の接頭辞や日付・場所を含めると効果的です。
  - *例:* `【告知】2026年11月22日（日）「ふれあい祭り」開催決定！`

### ステップ 3: 本文を入れる
- サイトのグランドデザイン（和モダン、Zen Old Mincho 見出し、Noto Sans JP 本文）に適合するよう Markdown で記述します。
- 見出し（`##`、`###`）、箇条書きリスト、強調（太字）を活用して読みやすく構成します。

### ステップ 4〜6: 関連ファイルの処理（Python スクリプトで自動化）
関連するチラシやポスターなどの PDF がある場合、提供されている Python 自動化スクリプトを実行することで、**「PDF全体スクショ生成」** と **「Firebase Storageアップロード＆ダウンロードURL発行」** を1コマンドで一括実行できます。

#### ■ 一括自動化スクリプトの実行

```bash
python3 .agents/skills/create-article/scripts/process_article_assets.py <ローカルPDFパス> <slug> [横幅(px)]
```

*実行例:*
```bash
python3 .agents/skills/create-article/scripts/process_article_assets.py ~/Downloads/flyer.pdf 2026-09-06-fureaimatsuri-promotion 1200
```

このスクリプトは内部で以下を自動処理します：
1. **全体スクショ（PNG）の自動生成:**
   Python（`pypdfium2` / `Pillow`）を用いて、PDF の 1 ページ目から高精細な全体スクショを生成し、`hp/src/assets/blog/<slug>/hero.png` に自動保存します。
2. **Firebase Storage へのアップロード規則の遵守:**
   - アップロード先バケット: `gs://saidaijimachidukuri-lp-v2.firebasestorage.app/blog/<slug>/<slug>.pdf`
   - ダウンロードトークン（UUID）を自動付与してアップロード。
   - 公開ダウンロードURLを発行:
     `https://firebasestorage.googleapis.com/v0/b/saidaijimachidukuri-lp-v2.firebasestorage.app/o/blog%2F<slug>%2F<slug>.pdf?alt=media&token=<TOKEN>`
3. **Markdown 用コードスニペットを出力:**
   フロントマターの `image` 指定および本文用のダウンロードリンク markdown をコンソールに出力します。

#### ■ Markdown への反映（ステップ 5 & 6）
スクリプトから出力された情報を記事 Markdown に記載します。

```markdown
---
title: "【告知】2026年11月22日（日）「ふれあい祭り」開催決定！"
pubDate: "2026-09-06"
image: "../../assets/blog/2026-09-06-fureaimatsuri-promotion/hero.png"
description: "今年度も「ふれあい祭り」の開催が決定いたしました！"
tags: ["ふれあい祭り", "イベント", "お知らせ"]
---

本文テキスト...

## 詳細はこちら
[配布ポスター(PDF)はこちら →](https://firebasestorage.googleapis.com/v0/b/saidaijimachidukuri-lp-v2.firebasestorage.app/o/blog%2F...pdf?alt=media&token=...)
```

### ステップ 7: ビルドできるかのチェックを行う
記事作成後、Astro のコンパイルエラーや画像パス切れがないかを検証します。
```bash
cd hp && npm run build
```
ターミナルに `Complete!` と表示され、エラーがないことを確認します。

### ステップ 8: `npm run dev` で見た目のチェックを行う
開発サーバーを立ち上げ、ブラウザでレイアウトや画像の表示、リンクの動作を確認します。
```bash
cd hp && npm run dev
```
ブラウザで `http://localhost:4321/blog/<slug>` を開き、以下のポイントを確認します：
- アイキャッチ画像が綺麗に表示されているか
- パンくずリスト、タイトル、公開日が正しいか
- PDF ダウンロードリンクが正しく機能するか
- 前後の記事へのリンクが正常か

---

## 付属 Python スクリプト一覧

本スキルには以下のツールが `.agents/skills/create-article/scripts/` に同梱されています。

| スクリプト | 用途 | 実行方法 |
| :--- | :--- | :--- |
| `process_article_assets.py` | **【推奨】** PDFスクショ生成＋Firebase Storageアップロード＋URL発行の一括実行 | `python3 scripts/process_article_assets.py <pdf> <slug>` |
| `pdf_to_image.py` | PDFから高解像度PNGスクショを単独生成 | `python3 scripts/pdf_to_image.py <pdf> <output.png> [width]` |
| `upload_pdf.py` | Firebase Storageへのアップロード＆URL発行を単独実行 | `python3 scripts/upload_pdf.py <pdf> <slug>` |

---

## 必要パッケージ
スクリプト実行には以下が必要です（未導入の場合）:
```bash
pip install pypdfium2 pillow
```

---

## 注意事項・ルール

- **Firebase Storage の規則:** バケットは `saidaijimachidukuri-lp-v2.firebasestorage.app`、パスは `blog/<slug>/<slug>.pdf` を厳守してください。
- **画像の配置:** アイキャッチ画像は `hp/src/assets/blog/<slug>/hero.png` に配置することで、Astro の画像最適化パイプラインによって自動的に次世代フォーマット（WebP）に変換されます。
- **デプロイ前チェック:** 必ず `cd hp && npm run build` が成功することを確認してからコミット・プッシュを行ってください。
