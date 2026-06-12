# PixelDepth — Frontend

Interfaz React + Vite para el TP de Comunicación de Datos (UTN FRLP, 2026), **Propuesta 2 – Digitalización de Imágenes**. Reproduce el mockup PixelDepth y consume la API del backend FastAPI (Etapa A).

Esta es la **Etapa B** del desarrollo.

## Requisitos

- Node.js 18+
- El backend (Etapa A) corriendo, por defecto en `http://localhost:8000`

## Instalación y ejecución

```bash
npm install
npm run dev          # servidor de desarrollo en http://localhost:5173
```

Para producción:

```bash
npm run build        # genera /dist
npm run preview      # sirve el build localmente
```

## Configuración del backend

La URL del backend se toma de la variable `VITE_API_URL`. Para cambiarla,
copiá `.env.example` a `.env` y editá el valor:

```bash
cp .env.example .env
# VITE_API_URL=http://localhost:8000
```

El backend ya incluye `localhost:5173` en sus orígenes CORS permitidos.

## Cómo funciona

1. Al abrir, genera una **imagen de muestra** para que la app funcione sin subir nada.
2. Cada cambio de parámetro (resolución, bits, canal, compresión) o nueva imagen
   dispara — con *debounce* de ~220 ms — una llamada `POST /api/process` al backend.
3. El backend procesa la imagen y devuelve previsualizaciones (data URL) y métricas,
   que se muestran en la vista comparativa y las tarjetas de estadísticas.

> El procesamiento ocurre **en el backend** (Pillow/NumPy). El frontend solo envía
> la imagen y los parámetros, y muestra el resultado: respeta la arquitectura
> cliente-servidor desacoplada definida en la Etapa 1.

## Estructura

```
pixeldepth-frontend/
├── index.html
├── vite.config.js
├── .env.example
└── src/
    ├── main.jsx
    ├── App.jsx              # estado + llamadas (debounced) a la API
    ├── api.js               # cliente REST + helpers
    ├── styles.css           # tema PixelDepth
    └── components/
        ├── Header.jsx
        ├── Tabs.jsx
        ├── Dropzone.jsx     # carga drag & drop
        ├── Controls.jsx     # resolución / bits / compresión / canal
        ├── Compare.jsx      # original vs digitalizada
        └── Stats.jsx        # métricas + descarga
```

## Notas

- La descarga usa la previsualización devuelta por la API (PNG, acotada a 480 px).
  Un endpoint de descarga a resolución completa queda como mejora para la Etapa C.
- Reenviar la imagen en cada cambio mantiene el backend *stateless*; si se procesan
  imágenes grandes con frecuencia, una optimización posible (Etapa C) es subir una
  vez y procesar por `id`.
