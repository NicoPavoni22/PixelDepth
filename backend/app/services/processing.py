"""
Núcleo de digitalización de imágenes.

Replica, del lado del servidor, el pipeline clásico de digitalización:
muestreo (resolución) -> conversión de canal de color -> cuantización de
profundidad de bits -> (opcional) compresión. Todo con Pillow + NumPy.

Cada función es pura y testeable de forma aislada (ver tests/).
"""
from __future__ import annotations

import base64
import io
import math
from dataclasses import dataclass

import numpy as np
from PIL import Image

# Formatos de compresión soportados -> (formato Pillow, mime)
FORMAT_MAP: dict[str, tuple[str, str]] = {
    "jpeg": ("JPEG", "image/jpeg"),
    "png": ("PNG", "image/png"),
    "webp": ("WEBP", "image/webp"),
}
CHANNELS = ("rgb", "gray", "bw")

# Tamaños máximos de trabajo / preview (px sobre el lado mayor)
WORK_CAP = 1600
PREVIEW_CAP = 480


@dataclass
class Result:
    """Resultado del pipeline, listo para serializar en la respuesta REST."""
    processed: Image.Image          # imagen digitalizada (RGB)
    original_preview: Image.Image   # original reescalada para vista
    width: int                      # ancho muestreado
    height: int                     # alto muestreado
    bits_per_channel: int
    bits_per_pixel: int
    colors_available: int
    total_pixels: int
    result_size_bytes: int
    compression: str


def load_image(raw: bytes) -> Image.Image:
    """Decodifica bytes a una imagen RGB, acotando la resolución de trabajo."""
    img = Image.open(io.BytesIO(raw)).convert("RGB")
    if max(img.size) > WORK_CAP:
        k = WORK_CAP / max(img.size)
        img = img.resize(
            (max(1, round(img.width * k)), max(1, round(img.height * k))),
            Image.LANCZOS,
        )
    return img


def sample(img: Image.Image, resolution: int) -> Image.Image:
    """Muestreo: reescala al lado mayor = `resolution`, conservando aspecto.

    resolution == 0 -> resolución original (sin muestreo).
    """
    if resolution and max(img.size) > resolution:
        k = resolution / max(img.size)
        new_size = (max(1, round(img.width * k)), max(1, round(img.height * k)))
        return img.resize(new_size, Image.LANCZOS)
    return img.copy()


def _quantize(arr: np.ndarray, levels: int) -> np.ndarray:
    """Cuantiza valores 0..255 a `levels` niveles equiespaciados."""
    if levels >= 256:
        return arr.astype(np.uint8)
    step = 255.0 / (levels - 1)
    return np.clip(np.round(np.round(arr / step) * step), 0, 255).astype(np.uint8)


def apply_pipeline(img: Image.Image, bits: int, channel: str) -> tuple[Image.Image, int, int]:
    """Aplica canal de color + cuantización de bits.

    Devuelve (imagen_RGB, bits_por_pixel, colores_disponibles).
    """
    arr = np.asarray(img, dtype=np.uint8)
    levels = 2 ** bits

    if channel == "rgb":
        out = _quantize(arr, levels)
        bpp = bits * 3
        colors = levels ** 3
    else:
        lum = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]
        if channel == "bw":
            v = np.where(lum >= 128, 255, 0).astype(np.uint8)  # umbral 1 bit
            bpp, colors = 1, 2
        else:  # gray
            v = _quantize(lum, levels)
            bpp, colors = bits, levels
        out = np.stack([v, v, v], axis=-1)

    return Image.fromarray(out, mode="RGB"), bpp, colors


def encode(img: Image.Image, compression: str, quality: int) -> bytes:
    """Codifica la imagen al formato pedido y devuelve los bytes resultantes."""
    pil_fmt, _ = FORMAT_MAP[compression]
    buf = io.BytesIO()
    if pil_fmt == "PNG":
        img.save(buf, "PNG", optimize=True)
    else:
        img.save(buf, pil_fmt, quality=quality)
    return buf.getvalue()


def to_data_url(img: Image.Image, cap: int = PREVIEW_CAP) -> str:
    """Genera un data URL PNG (preview) acotado para mostrar en el frontend."""
    preview = img
    if max(img.size) > cap:
        k = cap / max(img.size)
        preview = img.resize(
            (max(1, round(img.width * k)), max(1, round(img.height * k))),
            Image.NEAREST,  # nearest -> deja ver la pixelación del muestreo
        )
    buf = io.BytesIO()
    preview.save(buf, "PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def digitize(
    raw: bytes,
    resolution: int = 0,
    bits: int = 8,
    channel: str = "rgb",
    compression: str = "none",
    quality: int = 85,
) -> Result:
    """Pipeline completo de digitalización."""
    original = load_image(raw)
    sampled = sample(original, resolution)
    processed, bpp, colors = apply_pipeline(sampled, bits, channel)

    total_px = processed.width * processed.height
    if compression == "none":
        # Tamaño teórico de la imagen sin comprimir, según su profundidad de bits.
        size_bytes = math.ceil(total_px * bpp / 8)
    else:
        size_bytes = len(encode(processed, compression, quality))

    return Result(
        processed=processed,
        original_preview=original,
        width=processed.width,
        height=processed.height,
        bits_per_channel=bits,
        bits_per_pixel=bpp,
        colors_available=colors,
        total_pixels=total_px,
        result_size_bytes=size_bytes,
        compression=compression,
    )
