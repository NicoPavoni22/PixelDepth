# PixelDepth

Digitalización de imágenes — Trabajo Práctico Integrador de **Comunicación de Datos** (UTN FRLP, 2026). Implementa la **Propuesta 2**: muestreo, cuantización de profundidad de bits, conversión de canal de color y compresión, comparando la imagen original con la digitalizada.

Arquitectura cliente-servidor desacoplada:

- **`backend/`** — API REST con FastAPI + Pillow/NumPy. Hace todo el procesamiento.
- **`frontend/`** — Interfaz React + Vite que consume la API y reproduce el diseño PixelDepth.

## Puesta en marcha

### Backend (puerto 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Documentación interactiva (Swagger): http://localhost:8000/docs

### Frontend (puerto 5173)

```bash
cd frontend
npm install
npm run dev
```

Abrí http://localhost:5173 con el backend ya corriendo.

## Tecnologías

| Capa       | Stack                                   |
|------------|-----------------------------------------|
| Frontend   | React + Vite                            |
| Backend    | Python 3 + FastAPI                      |
| Imágenes   | Pillow + NumPy                          |
| Comunicación | REST / JSON                           |

## Integrantes

Pavoni Nicolás · Bru Santiago · Besson Tomás · Espeche Axel

## Estado

- [x] Etapa A — Backend FastAPI (procesamiento + API + tests)
- [x] Etapa B — Frontend React (UI + consumo de API)
- [ ] Etapa C — Docker, despliegue, descarga full-res y más tests
