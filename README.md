<p align="center">
  <img src="public/readme-hero.svg" alt="Sonora — Reproductor Web de Música" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Flask-3.0-111114?style=for-the-badge&logo=flask&logoColor=white" alt="Flask 3" />
  <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 18" />
  <img src="https://img.shields.io/badge/Deezer-Previews_MP3-FF5A1F?style=for-the-badge" alt="Deezer API" />
</p>

<p align="center">
  Reproductor web de música <b>full-stack local</b> con diseño editorial oscuro, catálogo en tiempo real vía <b>Deezer API</b> (sin claves pagas), persistencia en <b>PostgreSQL 18</b> y micro-interacciones aceleradas por GPU.
</p>

<p align="center">
  <img src="public/readme-wave.svg" alt="Onda sonora animada" width="100%" />
</p>

## 🎨 Colecciones Editoriales Integradas

El home utiliza una grilla **Bento** asimétrica con portadas editoriales locales y extracción automática de color ambiental (`useAmbientColor`) para teñir el panel de reproducción:

<table>
  <tr>
    <td align="center" width="25%">
      <img src="public/covers/electronica.jpg" alt="Electrónica" width="180" /><br />
      <sub><b>Electrónica</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/covers/chill-vibes.jpg" alt="Chill Vibes" width="180" /><br />
      <sub><b>Chill Vibes</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/covers/workout-mix.jpg" alt="Workout Mix" width="180" /><br />
      <sub><b>Workout Mix</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/covers/indie-rock.jpg" alt="Indie Rock" width="180" /><br />
      <sub><b>Indie Rock</b></sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="public/readme-wave.svg" alt="Onda sonora animada" width="100%" />
</p>

## ✨ Mejoras Clave y Sistema de Diseño

> [!NOTE]
> El proyecto evolucionó desde un prototipo neón con dependencia cloud hacia una arquitectura **100% local**, sin librerías muertas y con un sistema visual editorial de alto contraste.

| Área | Qué incluye |
| :--- | :--- |
| **🎨 Design System** | Paleta neutra oscura (`#0a0a0b` / `#141416`) con acento editorial `#ff5a1f` (**WCAG AA**), `Bricolage Grotesque` (display), `DM Sans` (UI) y `JetBrains Mono` (`tabular-nums`). |
| **📐 Layout 3 Columnas** | `Sidebar` izquierdo + viewport central **Bento** sin espacio desperdiciado + `NowPlayingPanel` contextual a la derecha con cola y visualizador en vivo. |
| **⚡ Búsqueda `0ms`** | Paleta de comandos global (`cmdk`) con `Ctrl+K` o `/` para saltar al instante entre pistas, vistas y playlists. |
| **🔊 Audio & Ambient** | `<AudioVisualizer>` en Canvas reactivo al audio real + tinte ambiental dinámico basado en la portada activa. |
| **📱 Móvil Nativo** | Bottom sheet deslizable (`vaul`) con gestos 1:1 para el reproductor completo y targets táctiles `>= 44×44px`. |
| **🛡️ UX sin Fricción** | Edición inline de playlists y toasts con botón **Undo** (`sonner`) al quitar canciones o borrar colecciones. |
| **🚀 Motion GPU** | Propiedades *composite-only* (`transform`, `opacity`, `clip-path`), barra de progreso `scaleX`, feedback táctil `:active` (`scale(0.97)`) y soporte a `prefers-reduced-motion`. |

---

## 🏗️ Arquitectura de Datos

```mermaid
flowchart TD
    UI["React 18 + Tailwind v4"] --> Zustand["Zustand (playerStore: audio, cola, volumen)"]
    UI --> Query["TanStack React Query (cache, deduplicacion, mutations)"]
    Query -->|"REST JSON + Bearer JWT"| Flask["Flask 3 (Blueprints: auth, music, playlists)"]
    Flask --> Cache["TTLCache en memoria (304ms -> 0.36ms)"]
    Flask --> ORM["SQLAlchemy 2.0 + psycopg3"]
    ORM --> PG["PostgreSQL 18 Local"]
    Cache --> Deezer["Deezer Public API (busqueda, charts y previews MP3)"]
```

---

## ⌨️ Atajos de Teclado

| Atajo | Acción |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Abrir o cerrar el buscador rápido (`QuickSearchCommand`) |
| `/` | Abrir el buscador rápido (fuera de inputs) |
| `Espacio` | Reproducir / pausar la pista activa |
| `M` | Silenciar / activar sonido |
| `Esc` | Cerrar modales, buscador rápido o edición inline |

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6 (SWC), Tailwind CSS v4, `tw-animate-css` |
| **Estado y Datos** | Zustand 5 (`playerStore`), TanStack React Query v5 |
| **UI & Interacción** | Radix UI, Lucide React, `cmdk`, `vaul`, `sonner` |
| **Backend** | Python 3, Flask 3, Flask-CORS, `cachetools` (TTL Cache) |
| **Base de Datos y Auth** | PostgreSQL 18, SQLAlchemy 2.0, `psycopg[binary]`, `bcrypt`, `PyJWT` |
| **Catálogo de Audio** | Deezer Public API (previews MP3 gratuitos sin API key) |

---

## 🚀 Instalación y Arranque Local

<details>
<summary><b>1. Base de Datos (PostgreSQL 18)</b></summary>

Asegúrate de tener **PostgreSQL 18** corriendo en local (`localhost:5432`).
Al iniciar el backend, `init_db()` crea automáticamente las tablas en la base de datos configurada en `backend/.env`.

```bash
cd backend
cp .env.example .env
```

Variables principales en `backend/.env`:
```env
DATABASE_URL=postgresql+psycopg://musicapp_user:tu_password@localhost:5432/musicapp
JWT_SECRET_KEY=tu-clave-secreta-local
MUSIC_PROVIDER=deezer
```

</details>

<details>
<summary><b>2. Backend (Entorno Virtual Python + Flask en puerto 5000)</b></summary>

```bash
cd backend
python -m venv venv
```

Activa el entorno virtual e instala las dependencias:

```powershell
# Windows (PowerShell)
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

```bash
# macOS / Linux
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Verifica que la API y PostgreSQL respondan en `http://localhost:5000/api/health`.

</details>

<details>
<summary><b>3. Frontend (Vite + React en puerto 3000)</b></summary>

En otra terminal, desde la raíz de `Musicappweb`:

```bash
npm install
npm run dev
```

La aplicación abrirá automáticamente en `http://localhost:3000`.

</details>

<details>
<summary><b>4. Estructura del Proyecto y Endpoints Principales</b></summary>

```text
Musicappweb/
├── public/
│   ├── covers/                 # Portadas editoriales locales
│   ├── readme-hero.svg         # Hero SVG animado del README
│   └── readme-wave.svg         # Separador de onda animada
├── src/
│   ├── components/
│   │   ├── HomeView.tsx        # Dashboard Bento editorial
│   │   ├── SearchView.tsx      # Buscador catálogo Deezer
│   │   ├── LibraryView.tsx     # Biblioteca y colecciones
│   │   ├── PlaylistView.tsx    # Vista de playlist con edición inline
│   │   ├── NowPlayingPanel.tsx # Panel derecho (Visualizer + Cola)
│   │   ├── QuickSearchCommand.tsx # Paleta Ctrl+K (cmdk)
│   │   ├── MusicPlayer.tsx     # Reproductor inferior + Vaul sheet móvil
│   │   └── AudioVisualizer.tsx # Canvas reactivo al audio
│   ├── hooks/                  # useAmbientColor, queries y preferencias
│   ├── store/                  # Zustand playerStore + React Query
│   └── index.css               # Tokens editoriales, tipografía y motion GPU
└── backend/
    ├── app.py                  # Entrypoint Flask + /api/health
    ├── routes/                 # auth, music y playlists blueprints
    └── services/               # db_service (PostgreSQL) y music_service (Deezer + TTL)
```

**Endpoints principales (`/api`):**
- `GET /api/health` — Estado del servidor y conexión a PostgreSQL.
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` — Autenticación JWT + `bcrypt`.
- `GET /api/music/search?q=...` · `GET /api/music/recommendations` — Catálogo y previews MP3 vía Deezer con caché TTL.
- `GET/POST/PATCH/DELETE /api/playlists` — CRUD completo de playlists y pistas persistidas en PostgreSQL.

</details>

<p align="center">
  <img src="public/readme-wave.svg" alt="Onda sonora animada" width="100%" />
</p>

<p align="center">
  <sub>Desarrollado como proyecto full-stack de ingeniería y diseño de producto.</sub>
</p>
