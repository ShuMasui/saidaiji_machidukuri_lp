---
name: hp-architecture
description: >-
  Enforces the architecture, Wa-Modern design system, and coding rules for the
  hp/ public website workspace (Astro v6 + Tailwind CSS v4). You MUST activate
  this skill whenever creating, modifying, refactoring, or reviewing any code
  inside hp/.
---

# HP Architecture Skill (`hp-architecture`)

`hp/` ディレクトリ配下の公式HPコード（Astro v6 + Tailwind CSS v4）を新規作成・変更・レビューする際は、**必ず最初に [`docs/engineering/codingrule.md`](../../../docs/engineering/codingrule.md) の「3. 公式HP (`hp/`)」セクションおよび [`docs/01-granddesign.md`](../../../docs/01-granddesign.md) を読み、そこに定められたルールを100%遵守してください。**

## 必須チェックリスト

1. **規範ドキュメントの参照（必須）**
   - 作業開始前に必ず `docs/engineering/codingrule.md` を閲覧し、ディレクトリ構造・デザインルールを確認すること。
2. **和モダンデザインとコンポーネント設計**
   - `Layout.astro` の `@theme` で定義されたカラーパレット（`bg-base`, `bg-main`, `bg-accent`, `bg-sub`, `bg-cream`）とフォント（`font-mincho`, `font-sans`）を厳守する。
   - 固定ヘッダー（`Header.astro`）内のバナー（`LatestArticleBanner.astro`）など、クライアントサイドで動的取得が必要な箇所は最小限の `<script>` で実装し、SSG の高速性を損なわないようにする。
   - 記事追加・編集時は `articles.json.ts` によって `/articles.json` が自動生成される仕組みを維持する。
3. **ビルド・Lint・テストの実行（必須）**
   - コード変更後は必ずリポジトリルートで以下を実行し、すべてパスすることを確認する：
     ```bash
     make hp-lint
     make hp-test
     make hp-build
     ```
