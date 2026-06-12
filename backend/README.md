# PixelDepth — Backend

Backend de **digitalización de imágenes** para el TP Integrador de Comunicación de Datos (UTN FRLP, 2026). Implementa la **Propuesta 2**: muestreo, cuantización de profundidad de bits, conversión de canal de color y compresión, expuesto como API REST con FastAPI + Pillow/NumPy.

Esta es la **Etapa A** del desarrollo. El frontend React (Etapa B) consume esta API.

## Requisitos

- Python 3.10+
- pip / venv

## Instalación y ejecución

```bash
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

- API: `http://localhost:8000`
- Documentación interactiva (Swagger): `http://localhost:8000/docs`
- Esquema OpenAPI: `http://localhost:8000/openapi.json`

## Tests

```bash
pytest -q
```

## Endpoints

### `GET /api/health`
Estado del servicio.

### `POST /api/process`
Digitaliza una imagen. Recibe `multipart/form-data`:

| Campo         | Tipo  | Default | Descripción                                  |
|---------------|-------|---------|----------------------------------------------|
| `file`        | file  | —       | Imagen (PNG/JPG/WebP/BMP, máx. 20 MB)        |
| `resolution`  | int   | `0`     | Lado mayor del muestreo; `0` = original      |
| `bits`        | int   | `8`     | Bits por canal (1–8)                         |
| `channel`     | str   | `rgb`   | `rgb` \| `gray` \| `bw`                       |
| `compression` | str   | `none`  | `none` \| `jpeg` \| `png` \| `webp`           |
| `quality`     | int   | `85`    | Calidad para JPEG/WebP (1–100)               |

Respuesta (JSON): datos de la imagen original y digitalizada (incluyendo
`preview` como data URL PNG) y métricas (colores disponibles, píxeles totales,
peso del resultado y reducción de tamaño).

Ejemplo con `curl`:

```bash
curl -X POST http://localhost:8000/api/process \
  -F "file=@foto.jpg" \
  -F "resolution=500" -F "bits=4" -F "channel=gray" -F "compression=jpeg"
```

## Estructura

```
pixeldepth-backend/
├── app/
│   ├── main.py              # App FastAPI + CORS
│   ├── api/routes.py        # Endpoints
│   ├── core/config.py       # Configuración (CORS, límites)
│   ├── schemas/image.py     # Modelos Pydantic (Swagger)
│   └── services/processing.py  # Pipeline de digitalización (Pillow + NumPy)
├── tests/test_processing.py
├── requirements.txt
└── README.md
```

## Pipeline de digitalización

1. **Carga** — decodifica a RGB y acota la resolución de trabajo (máx. 1600 px).
2. **Muestreo** — reescala al lado mayor pedido conservando relación de aspecto.
3. **Canal de color** — RGB, escala de grises (luminancia 0.299R+0.587G+0.114B) o B/N (umbral).
4. **Cuantización** — reduce cada canal a `2^bits` niveles equiespaciados.
5. **Compresión** — codifica (JPEG/PNG/WebP) o calcula el tamaño teórico sin comprimir.

## Notas

- El stack sigue la Etapa 1: Python 3 + FastAPI, procesamiento con Pillow/NumPy.
  Si se prefiere OpenCV para alguna operación puntual, se puede sustituir dentro
  de `services/processing.py` sin tocar la capa REST.
- `bits` se interpreta como **bits por canal** (8 b/canal en RGB = 24 bits = color real).
