"""Endpoints REST de PixelDepth."""
from __future__ import annotations

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.core.config import MAX_UPLOAD_BYTES
from app.schemas.image import (
    DigitizedInfo,
    HealthResponse,
    Metrics,
    OriginalInfo,
    ProcessResponse,
)
from app.services import processing as svc

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["meta"])
def health() -> HealthResponse:
    """Chequeo de estado del servicio."""
    return HealthResponse()


@router.post("/process", response_model=ProcessResponse, tags=["digitalización"])
async def process_image(
    file: UploadFile = File(..., description="Imagen a digitalizar"),
    resolution: int = Form(0, ge=0, description="Lado mayor del muestreo; 0 = original"),
    bits: int = Form(8, ge=1, le=8, description="Bits por canal (1–8)"),
    channel: str = Form("rgb", description="Canal: rgb | gray | bw"),
    compression: str = Form("none", description="Compresión: none | jpeg | png | webp"),
    quality: int = Form(85, ge=1, le=100, description="Calidad para JPEG/WebP"),
) -> ProcessResponse:
    """Digitaliza una imagen: muestreo, profundidad de bits, canal y compresión.

    Devuelve previsualizaciones (data URL) de la original y la digitalizada,
    junto con las métricas de la conversión.
    """
    if channel not in svc.CHANNELS:
        raise HTTPException(422, f"channel inválido; usar uno de {svc.CHANNELS}")
    if compression not in ("none", *svc.FORMAT_MAP):
        raise HTTPException(422, "compression inválida; usar none|jpeg|png|webp")

    raw = await file.read()
    if not raw:
        raise HTTPException(400, "archivo vacío")
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "el archivo supera el máximo de 20 MB")

    try:
        result = svc.digitize(raw, resolution, bits, channel, compression, quality)
    except UnidentifiedImageError:
        raise HTTPException(415, "el archivo no es una imagen válida")

    baseline = len(raw)
    reduction = round((1 - result.result_size_bytes / baseline) * 100, 1) if baseline else 0.0

    return ProcessResponse(
        original=OriginalInfo(
            width=result.original_preview.width,
            height=result.original_preview.height,
            file_size_bytes=baseline,
            preview=svc.to_data_url(result.original_preview),
        ),
        digitized=DigitizedInfo(
            width=result.width,
            height=result.height,
            bits_per_channel=result.bits_per_channel,
            bits_per_pixel=result.bits_per_pixel,
            compression=result.compression,
            size_bytes=result.result_size_bytes,
            preview=svc.to_data_url(result.processed),
        ),
        metrics=Metrics(
            colors_available=result.colors_available,
            total_pixels=result.total_pixels,
            result_size_bytes=result.result_size_bytes,
            size_reduction_pct=reduction,
        ),
    )
