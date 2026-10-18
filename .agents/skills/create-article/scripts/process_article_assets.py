#!/usr/bin/env python3
"""
記事作成における関連 PDF の処理を一括実行する Python スクリプト。
1. PDF から 1 ページ目全体スクショ (PNG) を生成し、src/assets/blog/<slug>/hero.png に配置
2. PDF を Firebase Storage (gs://saidaijimachidukuri-lp-v2.firebasestorage.app/blog/<slug>/<slug>.pdf) にアップロード
3. ダウンロードトークン付きの公開 URL を発行
4. Markdown フロントマター・本文用のスニペットを出力

使用方法:
    python3 process_article_assets.py <local_pdf_path> <slug> [image_width]
"""

import sys
import os
from pathlib import Path

# 同一ディレクトリのモジュールをインポート
SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

from pdf_to_image import convert_pdf_to_png
from upload_pdf import upload_pdf

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 process_article_assets.py <local_pdf_path> <slug> [image_width]", file=sys.stderr)
        print("Example: python3 process_article_assets.py flyer.pdf 2026-09-06-fureaimatsuri-promotion 1200", file=sys.stderr)
        sys.exit(1)

    local_pdf = sys.argv[1]
    slug = sys.argv[2]
    width = int(sys.argv[3]) if len(sys.argv) >= 4 else 1200

    # プロジェクトルート: .agents/skills/create-article/scripts の 4 階層上
    project_root = SCRIPT_DIR.parent.parent.parent.parent
    dest_image = project_root / "hp" / "src" / "assets" / "blog" / slug / "hero.png"
    rel_image_path = f"../../assets/blog/{slug}/hero.png"

    print("==================================================")
    print(" [Step 1/2] PDFから全体スクリーンショット(PNG)を生成")
    print("==================================================")
    convert_pdf_to_png(local_pdf, str(dest_image), width)
    print(f"-> 画像保存完了: {dest_image}")

    print("\n==================================================")
    print(" [Step 2/2] Firebase Storageへアップロード")
    print("==================================================")
    download_url = upload_pdf(local_pdf, slug)
    print("-> アップロード完了！")

    print("\n==================================================")
    print(" 記事作成用メタデータ＆リンク情報")
    print("==================================================")
    print("【フロントマターの画像指定】")
    print(f'image: "{rel_image_path}"\n')
    print("【本文のダウンロードリンク指定】")
    print(f"[詳細ポスター(PDF)はこちら]({download_url})\n")
    print("【発行されたダウンロードURL】")
    print(download_url)
    print("==================================================")

if __name__ == "__main__":
    main()
