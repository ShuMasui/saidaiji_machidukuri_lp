# モノレポ構成・最新記事バナー管理システム 設計＆運用ドキュメント

本ドキュメントでは、西大寺北地域まちづくり協議会 公式サイトにおける **モノレポ構成（`hp` / `web` / `backend`）** と、**最新記事バナー機能・管理ツール** の設計・初期セットアップ・デプロイ手順を定義します。

---

## 1. アーキテクチャ概要

YAGNI / DRY の原則に基づき、既存の Astro 静的サイト構成を一切崩さず最小限のコンポーネントで実現しています。

```mermaid
flowchart LR
    subgraph Operator["オペレーター (1名)"]
        AdminUI["管理画面 SPA (web/)\nReact + Vite\nGoogle SSO のみ"]
    end

    subgraph Firebase["Firebase / Google Cloud (saidaijimachidukuri-lp-v2)"]
        Auth["Firebase Authentication\n(Google Sign-In)"]
        Firestore[("Cloud Firestore\nsettings/latestArticle\n{ url, title }")]
        Func["Cloud Functions (backend/)\nGo 1.23 HTTP REST API\nGET /api/latest-article"]
    end

    subgraph Public["一般閲覧者"]
        HP["公式HP (hp/)\nAstro SSG\nLatestArticleBanner"]
    end

    AdminUI -->|1. Google SSO 認証| Auth
    AdminUI -->|2. URL 更新 / 空文字で取り下げ\n(allow write: if request.auth != null)| Firestore
    HP -->|3. ビルド時に /articles.json 出力| AdminUI
    HP -->|4. GET /api/latest-article| Func
    Func -->|5. latestArticle 取得| Firestore
```

### ディレクトリ構成

```text
/ (リポジトリルート)
├── firebase.json            # Hosting(hp/web), Firestore Rules, App Hosting 設定
├── .firebaserc              # Firebase Project & Hosting Targets 定義
├── firestore.rules          # settings/latestArticle のみ認証済み書き込み許可
├── firestore.indexes.json   # Firestore インデックス定義
├── package.json             # モノレポ一括ビルド・デプロイスクリプト
├── hp/                      # 公式HP (Astro v6 + Tailwind v4)
│   ├── src/components/LatestArticleBanner.astro # バナー表示コンポーネント
│   └── src/pages/articles.json.ts               # 公開記事一覧JSONの自動生成
├── web/                     # 管理画面ツール (React + Vite SPA)
│   ├── src/main.tsx         # Google SSO ログイン & バナーURL設定・取り下げ画面
│   └── .env.example         # Firebase Web SDK 設定テンプレート
├── backend/                 # REST API (Go 1.23 Cloud Functions)
│   ├── function.go          # GetLatestArticle エンドポイント
│   └── cmd/main.go          # ローカル動作確認用サーバー
└── docs/                    # 設計・運用ドキュメント
```

---

## 2. データ構造とセキュリティ

### Cloud Firestore ドキュメント
- **パス:** `settings/latestArticle`
- **フィールド:**
  - `url` (`string`): バナーから遷移する記事のURL（例: `/blog/2026-09-06-fureaimatsuri-promotion`）。**バナーを取り下げる（非表示にする）場合は空文字 `""` を保存します。**
  - `title` (`string`, 任意): バナーに表示するテキスト（未指定時は `/articles.json` から該当記事タイトルを自動補完）。
  - `updatedAt` (`string`): 最終更新日時（ISO8601）。

### セキュリティルール (`firestore.rules`)
- `settings/latestArticle` の **書き込み (`write`)** は `request.auth != null`（Firebase Authentication で Google ログイン済みのオペレーター）のみ許可。
- それ以外の全コレクション・ドキュメントは読み書きともに拒否 (`allow read, write: if false;`)。

---

## 3. 初回のみ必要なオーナー作業（コンソール・CLI設定）

以下の作業はプロジェクトオーナー権限が必要なため、初回デプロイ前に一度だけ実施してください。

### Step 1: Firebase Authentication で Google ログインを有効化
1. [Firebase Console > Authentication > Sign-in method](https://console.firebase.google.com/project/saidaijimachidukuri-lp-v2/authentication/providers) を開きます。
2. **「Google」** プロバイダを選択して **有効（Enable）** にし、サポートメールを選択して保存します。
3. **「Settings（設定） > 承認済みドメイン（Authorized domains）」** に、管理画面用のサブドメイン（例: `admin.saidaiji-machidukuri.com`）を追加します。

### Step 2: Cloud Firestore データベースの作成
まだプロジェクトに Firestore インスタンスが存在しないため、以下のコマンド（または Firebase Console）で作成します（東京リージョン `asia-northeast1` 推奨）：

```bash
firebase firestore:databases:create "(default)" --location="asia-northeast1"
firebase deploy --only firestore
```

### Step 3: 管理画面 (`web/.env`) の作成
Firebase Console の「プロジェクト設定 > 全般 > マイアプリ（ウェブアプリ）」から `apiKey` を確認し、`web/.env` を作成します：

```bash
cp web/.env.example web/.env
# web/.env 内の VITE_FIREBASE_API_KEY に実際の API Key を記入
```

### Step 4: 管理画面用 Hosting サイト＆サブドメインの紐付け
Firebase Hosting のマルチサイト機能で管理画面用サイトを作成し、サブドメイン（例: `admin.saidaiji-machidukuri.com`）を接続します：

```bash
# 1. Hosting サイトの作成（初回のみ）
firebase hosting:sites:create saidaijimachidukuri-admin

# 2. Firebase Console > Hosting > saidaijimachidukuri-admin からカスタムドメイン（サブドメイン）を追加
```

---

## 4. 開発・ビルド・デプロイ手順

すべてのコマンドは **リポジトリルート (`/`)** から実行できます。

### ローカル開発

| 用途 | コマンド | URL / 備考 |
| :--- | :--- | :--- |
| 公式HP (`hp`) 起動 | `npm run dev:hp` | `http://localhost:4321` |
| 管理画面 (`web`) 起動 | `npm run dev:web` | `http://localhost:5173` |
| API (`backend`) 起動 | `npm run dev:backend` | `http://localhost:8080` |
| 全体ビルド検証 | `npm run build` | `hp`, `web`, `backend` を一括検証 |

### 本番デプロイ

| 対象 | コマンド | 内容 |
| :--- | :--- | :--- |
| **Firestore ルール** | `npm run deploy:firestore` | `firestore.rules` を反映 |
| **Functions (`backend`)** | `npm run deploy:backend` | Go 関数 `backend-functions`（エントリーポイント `Handler`）を `asia-northeast1` にデプロイ |
| **管理画面 (`web`)** | `npm run deploy:web` | `web/dist` をビルドし `hosting:web` へデプロイ |
| **公式HP (`hp`)** | `npm run deploy:hp` | `hp/dist` をビルドし `hosting:hp` へデプロイ（または `git push` で App Hosting 自動デプロイ） |
