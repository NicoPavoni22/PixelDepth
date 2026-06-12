"""Tests del pipeline de digitalización y del endpoint /process."""
from __future__ import annotations

import io

import numpy as np
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app
from app.services import processing as svc

client = TestClient(app)


def _sample_png(w: int = 120, h: int = 80) -> bytes:
    """Genera una imagen de prueba con un degradado de color."""
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[..., 0] = np.linspace(0, 255, w, dtype=np.uint8)[None, :]
    arr[..., 1] = np.linspace(0, 255, h, dtype=np.uint8)[:, None]
    arr[..., 2] = 128
    buf = io.BytesIO()
    Image.fromarray(arr, "RGB").save(buf, "PNG")
    return buf.getvalue()


# ---------- servicio ----------

def test_sampling_keeps_aspect_ratio():
    img = svc.load_image(_sample_png(200, 100))
    out = svc.sample(img, 50)
    assert max(out.size) == 50
    assert out.size == (50, 25)


def test_sampling_original_when_zero():
    img = svc.load_image(_sample_png(120, 80))
    assert svc.sample(img, 0).size == (120, 80)


def test_quantize_reduces_unique_levels():
    arr = np.arange(256, dtype=np.uint8).reshape(1, 256)
    q = svc._quantize(arr, levels=2)
    assert set(np.unique(q)).issubset({0, 255})


def test_bw_is_two_colors():
    img = svc.load_image(_sample_png())
    _, bpp, colors = svc.apply_pipeline(img, bits=8, channel="bw")
    assert bpp == 1 and colors == 2


def test_rgb_color_count():
    img = svc.load_image(_sample_png())
    _, bpp, colors = svc.apply_pipeline(img, bits=8, channel="rgb")
    assert bpp == 24 and colors == 256 ** 3


def test_compression_smaller_than_raw():
    raw = _sample_png(300, 300)
    none = svc.digitize(raw, compression="none")
    jpeg = svc.digitize(raw, compression="jpeg", quality=70)
    assert jpeg.result_size_bytes < none.result_size_bytes


# ---------- API ----------

def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_process_endpoint():
    raw = _sample_png()
    r = client.post(
        "/api/process",
        files={"file": ("t.png", raw, "image/png")},
        data={"resolution": 50, "bits": 4, "channel": "gray", "compression": "png"},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["digitized"]["bits_per_channel"] == 4
    assert body["metrics"]["colors_available"] == 16  # 2**4 en escala de grises
    assert body["digitized"]["preview"].startswith("data:image/png;base64,")


def test_process_rejects_bad_channel():
    r = client.post(
        "/api/process",
        files={"file": ("t.png", _sample_png(), "image/png")},
        data={"channel": "cmyk"},
    )
    assert r.status_code == 422
