#!/usr/bin/env python3
"""
関連 PDF を Firebase Storage にアップロードし、ダウンロード URL を発行するスクリプト。
アップロード先:
    gs://saidaijimachidukuri-lp-v2.firebasestorage.app/blog/<slug>/<slug>.pdf

使用方法:
    python3 upload_pdf.py <local_pdf_path> <slug>
"""

import sys
import os
import uuid
import shutil
import subprocess
from pathlib import Path
from urllib.parse import quote

BUCKET_NAME = "saidaijimachidukuri-lp-v2.firebasestorage.app"

def upload_pdf(local_pdf_path: str, slug: str) -> str:
    pdf_path = Path(local_pdf_path).resolve()
    if not pdf_path.exists():
        print(f"Error: PDF file not found at '{pdf_path}'", file=sys.stderr)
        sys.exit(1)

    remote_object_name = f"blog/{slug}/{slug}.pdf"
    token = str(uuid.uuid4())
    gcs_uri = f"gs://{BUCKET_NAME}/{remote_object_name}"

    print(f"Firebase Storageへアップロード中: {gcs_uri}")

    # gsutil が利用可能な場合は gsutil を優先使用
    gsutil_bin = shutil.which("gsutil")
    if gsutil_bin:
        cmd = [
            gsutil_bin,
            "-h", "Content-Type:application/pdf",
            "-h", f"x-goog-meta-firebaseStorageDownloadTokens:{token}",
            "cp", str(pdf_path), gcs_uri
        ]
        result = subprocess.run(cmd, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"gsutil error: {result.stderr}", file=sys.stderr)
            sys.exit(result.returncode)
    else:
        # フォールバック: google-cloud-storage ライブラリ
        try:
            from google.cloud import storage
            client = storage.Client()
            bucket = client.bucket(BUCKET_NAME)
            blob = bucket.blob(remote_object_name)
            blob.metadata = {"firebaseStorageDownloadTokens": token}
            blob.upload_from_filename(str(pdf_path), content_type="application/pdf")
        except Exception as e:
            print(f"Upload error via google-cloud-storage: {e}", file=sys.stderr)
            sys.exit(1)

    # Firebase Storage のダウンロード URL を構築
    encoded_path = quote(remote_object_name, safe="")
    download_url = f"https://firebasestorage.googleapis.com/v0/b/{BUCKET_NAME}/o/{encoded_path}?alt=media&token={token}"

    print("アップロード完了！")
    print(f"ダウンロードURL: {download_url}")
    return download_url

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python3 upload_pdf.py <local_pdf_path> <slug>", file=sys.stderr)
        print("Example: python3 upload_pdf.py flyer.pdf 2026-09-06-fureaimatsuri-promotion", file=sys.stderr)
        sys.exit(1)

    pdf_in = sys.argv[1]
    slug = sys.argv[2]
    upload_pdf(pdf_in, slug)
