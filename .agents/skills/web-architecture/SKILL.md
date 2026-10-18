---
name: web-architecture
description: >-
  Enforces the architecture and coding rules for the web/ admin SPA workspace
  (React + Vite + Tailwind CSS v4). You MUST activate this skill whenever
  creating, modifying, refactoring, or reviewing any code inside web/.
---

# Web Architecture Skill (`web-architecture`)

`web/` ディレクトリ配下の管理画面 SPA コード（React + Vite）を新規作成・変更・レビューする際は、**必ず最初に [`docs/engineering/codingrule.md`](../../../docs/engineering/codingrule.md) の「2. Web 管理画面 (`web/`)」セクションを読み、そこに定められたルールを100%遵守してください。**

## 必須チェックリスト

1. **規範ドキュメントの参照（必須）**
   - 作業開始前に必ず `docs/engineering/codingrule.md` を閲覧し、設計方針を確認すること。
2. **YAGNI / DRY & シンプルなSPA構成**
   - 認証は Firebase Authentication の **Google SSO (`GoogleAuthProvider`) のみ**とし、不要な権限管理や複雑な状態管理ライブラリを導入しない。
   - 公開記事一覧は HP 側の `/articles.json` から取得し、データの二重管理を行わない。
   - バナーの取り下げ（非表示）は Firestore の `settings/latestArticle` ドキュメントの `url` を空文字 `""` に更新することで行う。
3. **ビルド・Lint・テストの実行（必須）**
   - コード変更後は必ずリポジトリルートで以下を実行し、すべてパスすることを確認する：
     ```bash
     make web-lint
     make web-test
     make web-build
     ```
