#!/usr/bin/env python3
"""
PDF の 1 ページ目全体を高解像度スクリーンショット (PNG) として出力するスクリプト。
使用方法:
    python3 pdf_to_image.py <input_pdf> <output_png> [target_width]
"""

import sys
import os
from pathlib import Path

def convert_pdf_to_png(pdf_path: str, output_path: str, target_width: int = 1200):
    pdf_file = Path(pdf_path).resolve()
    if not pdf_file.exists():
        print(f"Error: Input PDF not found: {pdf_file}", file=sys.stderr)
        sys.exit(1)

    out_file = Path(output_path).resolve()
    out_file.parent.mkdir(parents=True, exist_ok=True)

    try:
        import pypdfium2 as pdfium
    except ImportError:
        print("Error: pypdfium2 is required. Please install it with: pip install pypdfium2 pillow", file=sys.stderr)
        sys.exit(1)

    try:
        pdf = pdfium.PdfDocument(str(pdf_file))
        if len(pdf) == 0:
            print("Error: PDF document has 0 pages", file=sys.stderr)
            sys.exit(1)

        page = pdf.get_page(0)
        orig_width, orig_height = page.get_size()
        scale = target_width / orig_width
        
        # レンダリングして PIL 画像に変換
        pil_image = page.render(scale=scale).to_pil()
        
        # PNG として最適化保存
        pil_image.save(str(out_file), format="PNG", optimize=True)
        print(f"SUCCESS: Rendered page 1 of {pdf_file.name} to {out_file} ({pil_image.width}x{pil_image.height})")
    except Exception as e:
        print(f"Error converting PDF to image: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python3 pdf_to_image.py <input_pdf> <output_png> [target_width]", file=sys.stderr)
        print("Example: python3 pdf_to_image.py flyer.pdf hero.png 1200", file=sys.stderr)
        sys.exit(1)

    pdf_in = sys.argv[1]
    png_out = sys.argv[2]
    width = int(sys.argv[3]) if len(sys.argv) >= 4 else 1200

    convert_pdf_to_png(pdf_in, png_out, width)
