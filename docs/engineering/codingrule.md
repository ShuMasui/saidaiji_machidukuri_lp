# Engineering Coding Rules & Architecture Guidelines

本ドキュメントは、モノレポ内の3つのワークスペース（`backend`, `web`, `hp`）におけるディレクトリ構成・依存方向・コーディング規約を定義します。AI エージェントおよび開発者は、各領域のコードを追加・変更する際に必ず本ルールを遵守してください。

---

## 1. Backend (`backend/` - Go 1.27 / Cloud Functions Gen2)

### 1.1 ディレクトリ構成とレイヤー責務（DDD / Hexagonal ベース）

`backend/` 配下は以下の構造を厳守し、機能（feature）ごとに `domain`, `repo`, `app` のサブパッケージを作成します。

```text
backend/
├── go.mod
├── function.go                                      # DI配線 & ServeMux ルーティング集約 (Entrypoint: Handler)
├── cmd/
│   └── main.go                                      # ローカル実行および単一バイナリ (bin/server) 生成用
└── internal/
    ├── authz/
    │   └── cors.go                                  # 認可・CORS等のHTTPミドルウェア (authz.CORS)
    ├── domain/
    │   └── <feature>/
    │       └── <feature>.go                         # 純粋なドメインモデル (外部ライブラリ・JSONタグ非依存)
    ├── repo/
    │   └── <feature>/
    │       └── firestore.go                         # データ永続化・外部API通信の具体実装 (domain に依存)
    └── app/
        └── <feature>/
            ├── app.go                               # ユースケース & HTTPレスポンス返却に専念
            ├── app_test.go                          # 単体テスト
            └── port/
                └── port.go                          # app が repo と接合する IF (Repository) & DTO変換
```

### 1.2 厳守すべきルール

1. **依存方向の原則 (`domain` → `repo` → `app` → `function.go`)**
   - `internal/domain/<feature>`: 他のどのパッケージにも依存してはならない。JSON タグや HTTP / DB 固有の知識を持ち込まない。
   - `internal/repo/<feature>`: `domain/<feature>` をインポートし、Firestore 等のデータストアから取得したデータをドメインモデルに変換して返す。
   - `internal/app/<feature>/port`: **必ず各 `app/<feature>/` の内部にのみ配置する。** `app` が `repo` と接合するためのインターフェース（`Repository`）および HTTP 入出力用の DTO（`LatestArticleDTO` 等）と変換関数（`FromDomain`）を定義する。
   - `internal/app/<feature>`: 具体的な `repo` パッケージを直接インポートせず、自身の `port.Repository` インターフェース越しにデータを取得し、`port` の DTO に変換してレスポンスを返すことだけに専念する。
2. **ミドルウェアの分離 (`internal/authz`)**
   - CORS ヘッダーの付与、OPTIONS プリフライト処理、認証・認可検証などの横断的関心事は、絶対に `app`（ハンドラ）内に書かず、`internal/authz` のミドルウェアとして実装する。
3. **ルーティングとエントリーポイント (`function.go`)**
   - Cloud Functions のサービス名は `backend-functions`、エントリーポイントは `Handler` に統一する。
   - `function.go` の `init()` 内で `http.NewServeMux()` を生成し、すべての機能エンドポイント（例: `"GET /api/latest-article"`）を `mux` にぶら下げた上で、最後に `authz.CORS(mux)` で包む。
   - HTTP メソッド判定は Go 標準の `ServeMux` パターン（`"GET /path"`）に任せ、`app` 内で手動のメソッド分岐を書かない。
4. **YAGNI / DRY & ゼロ外部依存の推奨**
   - 標準ライブラリ（`net/http`, `encoding/json` 等）で完結する処理に不要なサードパーティ製フレームワークを導入しない。
5. **検証コマンド**
   - 変更後は必ずルートで `make backend-lint`, `make backend-test`, `make backend-build` を実行して検証する。

---

## 2. Web 管理画面 (`web/` - React 19 + Vite + Tailwind CSS v4 SPA)

### 2.1 ディレクトリ構成と設計方針

管理画面（`web/`）は実質1名のオペレーター向けの内部ツールであるため、過度な状態管理ライブラリや複雑なルーティングを入れず、**YAGNI / DRY に従った最小限の SPA** とします。

```text
web/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example                                     # 環境変数テンプレート
├── public/                                          # 静的配信アセット (favicon 類。hp/public と同じ画像)
└── src/
    ├── main.tsx                                     # エントリーポイント & アプリケーション本体
    ├── index.css                                    # Tailwind CSS v4 (@import "tailwindcss";)
    ├── vite-env.d.ts                                # Vite の型定義の参照 (画像 import 等)
    └── assets/                                      # ヘッダー用ロゴ画像
```

### 2.2 厳守すべきルール

1. **認証・セキュリティ（Google SSO オンリー）**
   - 認証は Firebase Authentication の **Google Sign-In (`GoogleAuthProvider`) のみ**を使用する。独自のID/パスワード管理や権限ロール管理は作らない（YAGNI）。
   - Firestore への書き込み（`settings/latestArticle`）は、必ず Firebase Auth ログイン済みのクライアントから実行し、`firestore.rules` の `request.auth != null` で保護する。
2. **依存パッケージの最小化**
   - UI スタイリングは Tailwind CSS v4 ユーティリティクラスで行う。
   - 公開HPの記事一覧は `${VITE_HP_ORIGIN}/articles.json` を `fetch` して取得し、二重管理を避ける（DRY）。
3. **バナー取り下げの仕様**
   - バナーの非表示（取り下げ）は、特別なフラグを増やすのではなく `settings/latestArticle` の `url` を空文字 `""` に更新することで表現する。
4. **検証コマンド**
   - 変更後は必ずルートで `make web-lint`, `make web-test`, `make web-build` を実行して検証する。

---

## 3. 公式HP (`hp/` - Astro v6 SSG + Tailwind CSS v4)

### 3.1 ディレクトリ構成と設計方針

公式HP（`hp/`）は「和モダン」デザインシステムに基づく完全静的生成（SSG）サイトです。動的な最新記事バナーのみクライアントサイドで REST API（`/api/latest-article`）を参照します。

```text
hp/
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── public/                                          # 静的配信アセット (和紙背景、favicon 類等)
└── src/
    ├── content.config.ts                            # Content Collections スキーマ定義
    ├── assets/                                      # Astro Image 最適化対象アセット (ロゴは assets/logo/)
    ├── components/                                  # UIコンポーネント (.astro)
    │   ├── Header.astro                             # 固定ヘッダー (内部に LatestArticleBanner を内包)
    │   ├── LatestArticleBanner.astro                # 最新記事バナーコンポーネント
    │   ├── Footer.astro
    │   ├── ArticleImages.astro                      # 記事本文の画像 (1枚表示・横並び。.mdx の記事で使う)
    │   └── BlogCard.astro
    ├── content/blog/                                # 記事 Markdown (YYYY-MM-DD-slug.md)
    ├── layouts/Layout.astro                         # 共通レイアウト・SEO/OGP・カラーテーマ定義
    └── pages/
        ├── index.astro
        ├── articles.json.ts                         # ビルド時に全記事メタデータJSONを自動出力
        └── blog/
```

### 3.2 厳守すべきルール

1. **和モダン・デザインパレットの維持**
   - `Layout.astro` の `@theme` で定義されたカラー変数（`bg-base`, `text-text-ink`, `bg-main`, `bg-accent`, `bg-sub`, `bg-cream`）およびフォント（`font-mincho`, `font-sans`）を使用する。
2. **Astro コンポーネント優先 & 最小限のクライアントJS**
   - 原則として `.astro` コンポーネントで静的に構築し、クライアント通信が必要な箇所（`LatestArticleBanner.astro` など）は軽量な `<script>` タグで実装する。
   - インタラクティブな下線アニメーション等は、文字と矢印を単一のラッパー要素で囲み `::after` 擬似要素の `width: 0 -> 100%` トランジションで滑らかに表現する。
3. **ビルド時の記事メタデータ公開 (`articles.json.ts`)**
   - `src/content/blog/` の記事一覧はビルド時に `/articles.json` として出力し、管理画面 (`web/`) やバナーのタイトル補完と DRY に共有する。
4. **検証コマンド**
   - 変更後は必ずルートで `make hp-lint`, `make hp-test`, `make hp-build` を実行して検証する。
