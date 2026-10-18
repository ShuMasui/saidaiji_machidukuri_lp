# 西大寺北地域まちづくり協議会 公式サイト

本リポジトリは、奈良市西大寺北地域の伝統と歴史を未来へつなぎ、地域の魅力的な活動情報を発信するための公式ホームページ＆ブログサイトのソースコードです。
従来のHTML/CSS構成から、現代的で超高速な **Astro v6** フレームワークと最新の **Tailwind CSS v4** を用いて、プレミアムな「和モダン」テイストの静的サイトとして再構築されました。

---

## 🚀 プロジェクトの概略

### 1. デザインシステム (和モダン・Aesthetics)
西大寺の歴史と景観に寄り添う、厳選された日本の伝統色と現代的なWebデザイン（グラスモーフィズム、パララックス等）を融合しています。
* **メインカラー:** 藍鉄色 (Deep Indigo-Navy: `#1C2A39`) - 吉井川の清流や信頼感。
* **アクセントカラー:** 朱赤・弁柄色 (Sacred Vermilion: `#D13B2E`) - 観音院や会陽の熱気。
* **サブカラー:** 黄金色・真鍮色 (Antique Gold: `#C5A059`) - 灯籠の光、プレミアムな高級感。
* **ベース背景:** 生成り・胡粉色 (`#FBF9F5`) - 温かみのある和紙のテクスチャ背景。
* **フォント:** `Zen Old Mincho`（優美な明朝体見出し）と `Noto Sans JP`（視認性に優れたゴシック本文）。

### 2. 主な機能と特徴
* **超高速静的生成 (SSG):** Astro v6による爆速なページローディングと、完璧なSEOメタ情報（各ページ独自のTitle / Meta description / OGP）。
* **ハイブリッド・コンテンツ管理:** サイト内でのリッチなMarkdown投稿（内部記事）と、既存の外部Note.com記事へのシームレスなカードリンク（`externalUrl`指定）の双方に対応。
* **レスポンシブデザイン:** PC・タブレット・スマートフォンの全画面サイズで破綻のない美麗なレイアウト。
* **スマートメニュー:** スマホでの快適な操作を提供するドロワーメニューおよびスクロール追従型ブラーヘッダー。

---

## 📁 ディレクトリ構造（モノレポ構成）

```text
/
├── hp/                     # 公式HP (Astro v6 + Tailwind v4)
│   ├── public/             # 静的アセット（画像、ファビコン等）
│   └── src/
│       ├── assets/         # 最適化用ビルド内アセット
│       ├── components/     # UIコンポーネント (Header, Footer, BlogCard, LatestArticleBanner)
│       ├── content/blog/   # ブログ記事のMarkdown（.md）データ
│       ├── layouts/        # 共通ページテンプレート (Layout.astro)
│       └── pages/          # ルーティング用ページ & /articles.json エンドポイント
├── web/                    # 最新記事バナー管理ツール (React + Vite SPA)
├── backend/                # 最新記事取得 REST API (Go 1.23 Cloud Functions)
├── docs/                   # 設計・運用ドキュメント
├── firebase.json           # Firebase Hosting / Firestore / App Hosting 設定
├── firestore.rules         # Firestore セキュリティルール
├── create-article.md       # 📝 ブログ記事の追加および本番公開マニュアル
├── CLAUDE.md               # 🛠 開発起動・ビルドコマンドの要約
└── package.json            # モノレポ一括ビルド・デプロイ定義
```

---

## 🛠 開発・デプロイ用コマンド

すべてのコマンドはプロジェクトのルートディレクトリで実行してください（詳細は `docs/02-monorepo-and-banner-setup.md` を参照）。

| コマンド | アクション |
| :--- | :--- |
| `npm run dev:hp` | 公式HPローカル開発サーバーの起動（http://localhost:4321） |
| `npm run dev:web` | 管理画面SPAローカル開発サーバーの起動（http://localhost:5173） |
| `npm run dev:backend` | Go Functions ローカルサーバーの起動（http://localhost:8080） |
| `npm run build` | `hp` / `web` / `backend` の一括ビルド検証 |
| `npm run deploy:hp` | 公式HPのビルド＆デプロイ |
| `npm run deploy:web` | 管理画面SPAのビルド＆デプロイ |
| `npm run deploy:backend` | Go Cloud Functions のデプロイ |
| `npm run deploy:firestore` | Firestore ルールのデプロイ |

---

## 📌 コミットメッセージ規約 (Prefix Rules)

Gitの履歴をクリーンかつ追跡しやすく保つため、コミット時には以下の **Prefix（接頭辞）ルール** を遵守してください。メッセージは日本語で簡潔に記述します。

### 基本フォーマット
```text
<prefix>: <変更内容の要約>
```

### 採用するPrefix一覧

| Prefix | 変更内容と用途 | 具体例 |
| :--- | :--- | :--- |
| `feat:` | 新機能の追加、新しいページやコンポーネントの作成 | `feat: お問い合わせリンク用の新規ボタンを追加` |
| `add:` | 新しいブログ記事（Markdown）や画像ファイルの追加 | `add: ブログ「ふれあい祭り開催報告」の記事を追加` |
| `fix:` | バグ修正、表示崩れの調整、リンク切れの修正 | `fix: スマホ表示時のヘッダーロゴの切り切れを修正` |
| `style:` | 和モダンカラー、余白、フォントなどのCSS・デザイン調整 | `style: カードホバー時の影をより深く滑らかに調整` |
| `docs:` | README、マニュアル、作業ログなどのドキュメント修正 | `docs: READMEのコミットメッセージ規約を更新` |
| `refactor:`| 機能を変えないコードの整理、リファクタリング | `refactor: HeaderとFooterのクラス重複を整理` |
| `chore:` | ライブラリの更新、設定ファイルの変更、ビルドスクリプト調整 | `chore: tailwindの依存関係を最新にアップデート` |

---

## 📝 運用ドキュメント
* **新しい記事を追加する場合:**
  ルートディレクトリにある [create-article.md](create-article.md) をご参照ください。画像の準備からMarkdownの記述、デプロイ方法まで全ステップを網羅しています。
