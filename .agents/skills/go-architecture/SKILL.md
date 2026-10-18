---
name: go-architecture
description: >-
  Enforces the DDD / Hexagonal Go architecture and coding rules for the backend/
  workspace (Cloud Functions Gen2). You MUST activate this skill whenever
  creating, modifying, refactoring, or reviewing any Go code inside backend/.
---

# Go Architecture Skill (`go-architecture`)

`backend/` ディレクトリ配下の Go コード（Cloud Functions / `backend-functions`）を新規作成・変更・レビューする際は、**必ず最初に [`docs/engineering/codingrule.md`](../../../docs/engineering/codingrule.md) の「1. Backend (`backend/`)」セクションを読み、そこに定められたルールを100%遵守してください。**

## 必須チェックリスト

1. **規範ドキュメントの参照（必須）**
   - 作業開始前に必ず `docs/engineering/codingrule.md` を閲覧し、ディレクトリ構造と依存方向を確認すること。
2. **レイヤー分割と依存方向の厳守 (`domain` → `repo` → `app` → `function.go`)**
   - `internal/domain/<feature>`: 純粋なドメインモデルのみを定義する（外部パッケージや JSON タグを持たせない）。
   - `internal/repo/<feature>`: `domain/<feature>` に依存し、Firestore 等の外部データ取得・変換を実装する。
   - `internal/app/<feature>/port/port.go`: **必ず `app/<feature>/` の配下にのみ `port` ディレクトリを作成する。** `app` と `repo` を接合する `Repository` インターフェース、および HTTP レスポンス用 DTO（`FromDomain` 変換関数）をここに定義する。
   - `internal/app/<feature>/app.go`: `port.Repository` インターフェース経由でデータを取得し、`port` の DTO を JSON で返す処理に専念する（CORS 等のヘッダー処理や HTTP メソッド分岐をハンドラ内に書かない）。
3. **横断的関心事とルーティング**
   - CORS 等のミドルウェアは `internal/authz` に実装する。
   - エントリーポイントは `backend/function.go` の `Handler` とし、`http.NewServeMux()` に `"GET /api/..."` 形式でエンドポイントをぶら下げ、`authz.CORS(mux)` でラップする。
4. **ビルド・Lint・テストの実行（必須）**
   - コード変更後は必ずリポジトリルートで以下を実行し、すべてパスすることを確認する：
     ```bash
     make backend-lint
     make backend-test
     make backend-build
     ```
