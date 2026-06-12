"""Configuración de la aplicación."""
from __future__ import annotations

# Orígenes permitidos para CORS (dev de Vite y CRA).
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB
APP_NAME = "PixelDepth API"
APP_VERSION = "1.0.0"
