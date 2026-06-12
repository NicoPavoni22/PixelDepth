"""Modelos Pydantic para las respuestas de la API (documentan Swagger)."""
from __future__ import annotations

from pydantic import BaseModel, Field


class OriginalInfo(BaseModel):
    width: int = Field(..., description="Ancho original (px)")
    height: int = Field(..., description="Alto original (px)")
    file_size_bytes: int = Field(..., description="Peso del archivo subido (bytes)")
    preview: str = Field(..., description="Data URL PNG para previsualización")


class DigitizedInfo(BaseModel):
    width: int = Field(..., description="Ancho tras el muestreo (px)")
    height: int = Field(..., description="Alto tras el muestreo (px)")
    bits_per_channel: int
    bits_per_pixel: int
    compression: str
    size_bytes: int = Field(..., description="Peso del resultado (bytes)")
    preview: str = Field(..., description="Data URL PNG de la imagen digitalizada")


class Metrics(BaseModel):
    colors_available: int = Field(..., description="Colores representables")
    total_pixels: int
    result_size_bytes: int
    size_reduction_pct: float = Field(..., description="Reducción vs. original (%)")


class ProcessResponse(BaseModel):
    original: OriginalInfo
    digitized: DigitizedInfo
    metrics: Metrics


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "pixeldepth-backend"
    version: str = "1.0.0"
