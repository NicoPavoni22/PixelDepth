# PixelDepth

Digitalización de imágenes — Trabajo Práctico Integrador de **Comunicación de Datos** (UTN FRLP, 2026). Implementa la **Propuesta 2**: muestreo, cuantización de profundidad de bits, conversión de canal de color y compresión, comparando la imagen original con la digitalizada.

Arquitectura cliente-servidor desacoplada:

- **`backend/`** — API REST con FastAPI + Pillow/NumPy. Hace todo el procesamiento.
- **`frontend/`** — Interfaz React + Vite que consume la API y reproduce el diseño PixelDepth.

## Puesta en marcha

### Inicio rápido (recomendado)

Desde la raíz del proyecto, un solo comando levanta el backend y el frontend al mismo tiempo:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend / Swagger: http://localhost:8000/docs

### Primera vez (instalación desde cero)

```bash
# Instalar dependencias de Node (orquestador)
npm install

# Crear el entorno virtual de Python e instalar dependencias del backend
npm run setup:backend

# Instalar dependencias del frontend
npm run setup:frontend

# Levantar todo
npm run dev
```

O en un solo paso: `npm run setup && npm run dev`

### Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta backend + frontend juntos |
| `npm run dev:backend` | Solo el backend (puerto 8000) |
| `npm run dev:frontend` | Solo el frontend (puerto 5173) |
| `npm run setup` | Instala todas las dependencias |
| `npm run setup:backend` | Crea el venv e instala dependencias Python |
| `npm run setup:frontend` | Instala dependencias de Node del frontend |

## Tecnologías

| Capa       | Stack                                   |
|------------|-----------------------------------------|
| Frontend   | React + Vite                            |
| Backend    | Python 3 + FastAPI                      |
| Imágenes   | Pillow + NumPy                          |
| Comunicación | REST / JSON                           |

## Integrantes

Pavoni Nicolás · Bru Santiago · Besson Tomás · Espeche Axel
