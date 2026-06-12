"""Punto de entrada de la API PixelDepth (FastAPI)."""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from app.api.routes import router
from app.core.config import APP_NAME, APP_VERSION, CORS_ORIGINS

app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="Backend de digitalización de imágenes — TP Comunicación de Datos, UTN FRLP.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


@app.get("/", include_in_schema=False)
def root() -> RedirectResponse:
    """Redirige a la documentación Swagger."""
    return RedirectResponse(url="/docs")
