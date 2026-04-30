#!/usr/bin/env python3
"""Micro-serveur d'upload d'images pour iOS Banana (video generation)."""

import os
import uuid
import json
import time
import threading
from http.server import HTTPServer, BaseHTTPRequestHandler

UPLOAD_DIR = "/var/www/ios-banana/uploads"
PUBLIC_BASE = os.environ.get("PUBLIC_BASE", "https://72-62-64-115.nip.io/banana/uploads")
PORT = 8445
MAX_SIZE = 10 * 1024 * 1024  # 10 MB
os.makedirs(UPLOAD_DIR, exist_ok=True)


class UploadHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self):
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length > MAX_SIZE:
            self.send_json(413, {"error": "File too large"})
            return

        body = self.rfile.read(content_length)

        try:
            data = json.loads(body)
            # Expect {"image": "data:image/...;base64,..."}
            data_url = data.get("image", "")
            if not data_url.startswith("data:image/"):
                self.send_json(400, {"error": "Invalid image data"})
                return

            # Parse data URL
            header, b64 = data_url.split(",", 1)
            import base64
            image_bytes = base64.b64decode(b64)

            # Determine extension
            if "png" in header:
                ext = "png"
            elif "webp" in header:
                ext = "webp"
            else:
                ext = "jpg"

            filename = f"{uuid.uuid4().hex}.{ext}"
            filepath = os.path.join(UPLOAD_DIR, filename)

            with open(filepath, "wb") as f:
                f.write(image_bytes)

            url = f"{PUBLIC_BASE}/{filename}"
            self.send_json(200, {"url": url, "filename": filename})

        except Exception as e:
            self.send_json(500, {"error": str(e)})

    def send_json(self, code, data):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def log_message(self, format, *args):
        pass  # Silence logs


if __name__ == "__main__":
    print(f"Upload server running on port {PORT}")
    server = HTTPServer(("127.0.0.1", PORT), UploadHandler)
    server.serve_forever()
