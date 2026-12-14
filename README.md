# 🎧 Sonora — Reproductor Web de Música

![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=flat-square&logo=flask&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Deezer API](https://img.shields.io/badge/Audio-Deezer_Previews-FF5A1F?style=flat-square)

Reproductor web de música con arquitectura **full-stack local** (**React + TypeScript + Flask + PostgreSQL 18**) y catálogo en tiempo real vía **Deezer API** (sin necesidad de claves pagas ni suscripciones cloud). Diseñado bajo un sistema editorial oscuro de alto contraste, aprovechamiento real del espacio y micro-interacciones aceleradas por GPU.

---

## 🧭 Flujo de Pantallas y Navegación

El enrutamiento sincroniza el historial del navegador (`#hash`) y coordina las vistas centrales con paneles contextuales y atajos instantáneos:

```mermaid
flowchart LR
    Entry["Inicio de App (AppShell)"] --> Home["HomeView (Bento Editorial)"]
    Entry --> Auth["AuthModal / OnboardingModal"]
    Auth -->|"Login / Registro JWT"| Breach["Transicion RealityBreach"]
    Breach --> Home

    subgraph Shell["Layout 3 Columnas (Desktop) / Dock (Movil)"]
        direction TB
        Sidebar["Sidebar Izquierdo"]
        Home
        Search["SearchView (Catalogo Deezer)"]
        Library["LibraryView (Playlists y Favoritos)"]
        Playlist["PlaylistView (Edicion Inline + Undo)"]
        Profile["ProfileView (Requiere sesion)"]
        Prefs["PreferencesView (Generos y Ajustes)"]
        NowPlaying["NowPlayingPanel (Ambient Tint + Visualizer + Cola)"]
    end

    Sidebar --> Home
    Sidebar --> Search
    Sidebar --> Library
    Sidebar --> Playlist
    Home -->|"Play / Seleccionar"| NowPlaying
    Search -->|"Reproducir / Agregar"| Playlist
    Library --> Playlist
    Profile <--> Prefs

    subgraph Overlays["Capas Globales Instantaneas"]
        QS["QuickSearchCommand (Ctrl+K o /)"]
        Player["MusicPlayer Dock (Barra GPU scaleX)"]
        Sheet["Now Playing Sheet Movil (vaul)"]
        Toast["Notificaciones y Undo (Sonner)"]
    end

    QS -->|"Salto 0ms"| Search
    QS -->|"Salto 0ms"| Playlist
    Player <--> NowPlaying
    Player -->|"Tap en movil"| Sheet
    Playlist -->|"Quitar track / Borrar"| Toast
```

---

## 🏗️ Arquitectura y Flujo de Datos

```mermaid
flowchart TD
    UI["Componentes React 18 + Tailwind v4"] --> Zustand["Zustand Store (playerStore: audio, cola, volumen)"]
    UI --> Query["TanStack React Query (cache, deduplicacion, mutations)"]
    Query -->|"REST JSON + Bearer JWT"| Flask["Backend Flask 3 (Blueprints: auth, music, playlists)"]
    Flask --> Cache["TTLCache en memoria (cachetools: 304ms -> 0.36ms)"]
    Flask --> ORM["SQLAlchemy 2.0 + psycopg3"]
    ORM --> PG["PostgreSQL 18 Local (usuarios, playlists, preferencias)"]
    Cache --> Deezer["Deezer Public API (busqueda, charts y previews MP3)"]
```

---

## ✨ Mejoras Clave y Sistema de Diseño

> [!NOTE]
> El proyecto evolucionó desde un prototipo con estética neón/Supabase hacia una arquitectura **100% local**, sin dependencias muertas y con un sistema visual editorial limpio.

### 🎨 Identidad Visual y Layout
- **Paleta Editorial Neutra**: fondo `#0a0a0b`, superficies elevadas `#141416`, bordes sutiles de alto contraste y acento naranja editorial `#ff5a1f` cumpliendo **WCAG AA**.
- **Tipografía Jerárquica**: `Bricolage Grotesque` (títulos display), `DM Sans` (interfaz y lectura) y `JetBrains Mono` (`tabular-nums` para tiempos, contadores y atajos).
- **Layout Desktop de 3 Columnas**: `Sidebar` de navegación + vista central **Bento** (sin grids monótonos ni espacio muerto) + `NowPlayingPanel` contextual a la derecha.
- **Portadas Editoriales Locales**: 4 colecciones con arte local en `public/covers/` (`electronica`, `chill-vibes`, `workout-mix`, `indie-rock`).

### ⚡ Experiencia de Usuario y Rendimiento
- **Búsqueda Instantánea (`cmdk`)**: comando global `Ctrl+K` / `/` con apertura en `0ms` para saltar a canciones, vistas o playlists.
- **Audio Visualizer & Ambient Tint**: canvas reactivo en tiempo real (`<AudioVisualizer>`) y tinte ambiental dinámico extraído de la portada activa (`useAmbientColor`).
- **Experiencia Móvil Nativa (`vaul`)**: bottom sheet deslizable con gestos 1:1 para el reproductor en pantalla completa y targets táctiles `>= 44×44px`.
- **Edición Inline y Red de Seguridad**: renombrar playlists directamente en vista y deshacer borrados de canciones o playlists mediante toasts **Undo** (`sonner`).
- **Animaciones Composite-Only**: solo `transform`, `opacity` y `clip-path` (barra de progreso con `scaleX`, feedback táctil `:active` `scale(0.97)`, `@media (hover: hover) and (pointer: fine)` y soporte completo para `prefers-reduced-motion`).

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

Asegúrate de tener **PostgreSQL 18** ejecutándose en local (`localhost:5432`).
Al iniciar el backend, `init_db()` crea automáticamente las tablas necesarias en la base de datos configurada en `backend/.env`.

Copia la plantilla de entorno y ajusta tus credenciales:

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

Verifica que la API y PostgreSQL estén activos visitando `http://localhost:5000/api/health`.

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
│   └── covers/              # Portadas editoriales locales
├── src/
│   ├── components/
│   │   ├── HomeView.tsx     # Dashboard Bento editorial
│   │   ├── SearchView.tsx   # Buscador catálogo Deezer
│   │   ├── LibraryView.tsx  # Biblioteca y colecciones
│   │   ├── PlaylistView.tsx # Vista de playlist con edición inline
│   │   ├── NowPlayingPanel.tsx # Panel derecho (Visualizer + Cola)
│   │   ├── QuickSearchCommand.tsx # Paleta Ctrl+K (cmdk)
│   │   ├── MusicPlayer.tsx  # Reproductor inferior + Vaul sheet móvil
│   │   └── AudioVisualizer.tsx # Canvas reactivo al audio
│   ├── hooks/               # useAmbientColor, queries y preferencias
│   ├── store/               # Zustand playerStore + React Query
│   └── index.css            # Tokens editoriales, tipografía y motion GPU
└── backend/
    ├── app.py               # Entrypoint Flask + /api/health
    ├── routes/              # auth, music y playlists blueprints
    └── services/            # db_service (PostgreSQL) y music_service (Deezer + TTL)
```

**Endpoints principales (`/api`):**
- `GET /api/health` — Estado del servidor y conexión a PostgreSQL.
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` — Autenticación JWT + `bcrypt`.
- `GET /api/music/search?q=...` · `GET /api/music/recommendations` — Catálogo y previews MP3 vía Deezer con caché TTL.
- `GET/POST/PATCH/DELETE /api/playlists` — CRUD completo de playlists y pistas persistidas en PostgreSQL.

</details>

---

Desarrollado con dedicación como proyecto full-stack de ingeniería y diseño de producto.
