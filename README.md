<p align="center">
  <img src="public/readme-hero.svg" alt="Sonora — Reproductor Web de Música" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Flask-3.1-111114?style=for-the-badge&logo=flask&logoColor=white" alt="Flask 3" />
  <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 18" />
  <img src="https://img.shields.io/badge/Lyrics-LRCLIB_Synced-FF5A1F?style=for-the-badge" alt="LRCLIB Synced Lyrics" />
  <img src="https://img.shields.io/badge/Tests-14_Passing-10B981?style=for-the-badge" alt="14 API Tests Passing" />
</p>

<p align="center">
  Reproductor web de música <b>full-stack local</b> con diseño editorial oscuro, catálogo en tiempo real vía <b>Deezer API</b>, letras sincronizadas con <b>LRCLIB</b>, reproducción de <b>archivos locales completos (BYOS)</b>, perfil personalizable con <b>avatares/banners GIF</b> y persistencia en <b>PostgreSQL 18</b>.
</p>

<p align="center">
  <img src="public/readme-wave.svg" alt="Onda sonora animada" width="100%" />
</p>

## 📸 Vista Previa Real (Escritorio & Móvil)

<table>
  <tr>
    <td align="center" width="74%">
      <img src="public/screenshots/sonora-desktop.jpg" alt="Sonora Desktop — Perfil, ADN Musical y Modo Poster" width="100%" /><br />
      <sub><b>Escritorio 3 Columnas</b> · Perfil con banner/GIF, ADN Musical, Top Artistas y panel derecho con skins (Editorial / Vinilo / Poster)</sub>
    </td>
    <td align="center" width="26%">
      <img src="public/screenshots/sonora-mobile.jpg" alt="Sonora Móvil — Dock inferior y mini-reproductor flotante" width="100%" /><br />
      <sub><b>Móvil Nativo</b> · Dock fijo en la base y mini-reproductor flotante encima</sub>
    </td>
  </tr>
</table>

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

## ✨ Características y Mejoras Clave

> [!NOTE]
> Sonora combina la estética editorial neutra con funcionalidades inspiradas en reproductores modernos open-source (**letras sincronizadas**, **skins de reproductor**, **archivos locales completos**, **perfil personalizable** y **seguridad AppSec verificada**).

| Área | Qué incluye |
| :--- | :--- |
| **🎨 Design System** | Paleta neutra oscura (`#0a0a0b` / `#141416`) con acento editorial `#ff5a1f` (**WCAG AA**), `Bricolage Grotesque` (display), `DM Sans` (UI) y `JetBrains Mono` (`tabular-nums`). |
| **💿 Skins de "Now Playing"** | Selector instantáneo entre **Editorial**, **Vinilo** (disco giratorio 100% GPU pausable) y **Poster** inmersivo, disponible en escritorio y en el *sheet* móvil. |
| **🎤 Letras Sincronizadas** | Integración con **LRCLIB** (sin API key, caché TTL de 30 min), resaltado en vivo según `currentTime`, ajuste de *offset* (`±0.25s`) y descarga de **Tarjeta de Letra PNG (`1080×1080`)**. |
| **💾 Archivos Locales (BYOS)** | Pestaña **Locales** con *drag-and-drop* para `.mp3`, `.flac`, `.wav`, `.ogg`, `.m4a` sin límite de 30s, usable incluso sin cuenta y con liberación automática de `ObjectURL`. |
| **👤 Perfil & ADN Musical** | Cabecera tipo Discord/Mochy con **subida real de avatar/banner (PNG, JPG, WEBP o GIF animado)**, bio corta, **Top Artistas** calculado en vivo, **Recién guardadas** reproducibles y **Tarjeta de Perfil PNG**. |
| **🔀 Playlists Avanzadas** | Edición inline, borrado diferido con **Undo** (`keepalive` en `pagehide`), borrado preciso por `row_id` y **reordenamiento** (*drag-and-drop* en desktop + botones `↑/↓` en móvil) persistido en PostgreSQL. |
| **🔁 Auto-refresco de Previews** | `GET /api/tracks/<id>/preview` renueva automáticamente las URLs firmadas caducadas (`hdnea`) de Deezer para que tus canciones guardadas en Biblioteca suenen siempre. |
| **📱 Móvil Nativo & `Ctrl+K`** | Dock de navegación fijo abajo + mini-reproductor flotante encima + *bottom sheet* deslizable (`vaul`), búsqueda rápida `0ms` (`cmdk`) y `<AudioVisualizer>` en Canvas. |
| **🛡️ Seguridad & QA** | Hardening de JWT, CORS por whitelist, *rate limiting* anti fuerza bruta, protección contra enumeración (`bcrypt 5.1`), validación por *magic bytes* en subida de medios y **14 pruebas automatizadas (`unittest`)**. |

---

## 🏗️ Arquitectura de Datos

```mermaid
flowchart TD
    UI["React 18 + Tailwind v4"] --> Zustand["Zustand (playerStore + localTracksStore)"]
    UI --> Query["TanStack React Query (cache, optimistic updates)"]
    Query -->|"REST JSON + Bearer JWT"| Flask["Flask 3.1 (auth, music, playlists)"]
    Flask --> Cache["TTLCache en memoria (catalogo, previews, letras)"]
    Flask --> ORM["SQLAlchemy 2.0 + psycopg3"]
    ORM --> PG["PostgreSQL 18 Local"]
    Cache --> Deezer["Deezer Public API (busqueda, charts y previews MP3)"]
    Cache --> LRCLIB["LRCLIB Public API (letras sincronizadas LRC)"]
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
| **Estado y Datos** | Zustand 5 (`playerStore`, `localTracksStore`), TanStack React Query v5 |
| **UI & Interacción** | Radix UI, Lucide React, `cmdk`, `vaul`, `sonner` |
| **Backend** | Python 3, Flask 3.1, Flask-CORS, `cachetools` (TTL Cache), `unittest` |
| **Base de Datos y Auth** | PostgreSQL 18, SQLAlchemy 2.0, `psycopg[binary]`, `bcrypt 5.1`, `PyJWT` |
| **APIs Públicas (Sin Key)** | Deezer Public API (catálogo y previews MP3) · LRCLIB (letras sincronizadas) |

---

## 🚀 Instalación, Pruebas y Arranque Local

<details>
<summary><b>1. Base de Datos (PostgreSQL 18)</b></summary>

Asegúrate de tener **PostgreSQL 18** corriendo en local (`localhost:5432`).
Al iniciar el backend, `init_db()` crea y migra automáticamente las tablas (`users`, `user_preferences`, `playlists`, `playlist_tracks`, `liked_songs`).

```bash
cd backend
cp .env.example .env
```

Genera una clave JWT segura y configura `backend/.env`:
```env
DATABASE_URL=postgresql+psycopg://musicapp_user:tu_password@localhost:5432/musicapp
JWT_SECRET_KEY=<clave_aleatoria_de_64_caracteres_hex>
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
FLASK_DEBUG=0
MUSIC_PROVIDER=deezer
```

</details>

<details>
<summary><b>2. Backend y Pruebas Automatizadas (Puerto 5000)</b></summary>

```powershell
# Windows (PowerShell)
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt

# Ejecutar la suite completa de pruebas QA/AppSec (14 tests)
.\venv\Scripts\python.exe -m unittest discover -s tests -v

# Levantar el servidor Flask
.\venv\Scripts\python.exe app.py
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
│   ├── covers/                     # Portadas editoriales locales
│   ├── screenshots/                # Capturas desktop y móvil para el README
│   ├── favicon.svg                 # Ícono SVG de Sonora
│   ├── readme-hero.svg             # Hero SVG animado del README
│   └── readme-wave.svg             # Separador de onda animada
├── src/
│   ├── components/
│   │   ├── HomeView.tsx            # Dashboard Bento editorial
│   │   ├── SearchView.tsx          # Buscador catálogo Deezer
│   │   ├── LibraryView.tsx         # Favoritos, Playlists, Mezclas y Archivos Locales
│   │   ├── PlaylistView.tsx        # Vista de playlist (edición inline + reorder)
│   │   ├── ProfileView.tsx         # Perfil con banner/GIF, ADN musical y tarjeta PNG
│   │   ├── NowPlayingPanel.tsx     # Panel derecho (Skins + Cola + Letras)
│   │   ├── NowPlayingSkin.tsx      # Modos Editorial, Vinilo GPU y Poster
│   │   ├── LyricsPanel.tsx         # Letras sincronizadas + offset + tarjeta PNG
│   │   ├── QuickSearchCommand.tsx  # Paleta Ctrl+K (cmdk)
│   │   ├── MusicPlayer.tsx         # Reproductor + auto-refresco + Vaul sheet móvil
│   │   └── AudioVisualizer.tsx     # Canvas reactivo al audio
│   ├── hooks/                      # useAmbientColor, preferencias locales
│   ├── store/                      # playerStore, localTracksStore y musicStore
│   └── index.css                   # Tokens editoriales, tipografía y motion GPU
└── backend/
    ├── app.py                      # Entrypoint Flask + CORS whitelist + /api/health
    ├── models.py                   # Modelos SQLAlchemy 2.0 (PostgreSQL)
    ├── routes/                     # auth (JWT + media upload), music, playlists
    ├── services/                   # db_service, spotify_service, lyrics_service, validation
    └── tests/                      # 14 pruebas unittest (lyrics, reorder, preview, media)
```

**Endpoints principales (`/api`):**
- `GET /api/health` — Estado del servidor y conexión a PostgreSQL.
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` — Autenticación JWT + `bcrypt` + *rate limiting*.
- `PUT /api/auth/profile` · `POST /api/auth/media` · `GET /api/uploads/<file>` — Bio, banner y subida validada de avatar/banner (imágenes y GIFs).
- `GET /api/search?q=...` · `GET /api/recommendations` · `GET /api/tracks/<id>/preview` — Catálogo Deezer y auto-refresco de previews.
- `GET /api/lyrics?track=...&artist=...` — Letras sincronizadas vía LRCLIB con caché TTL.
- `GET/POST/PATCH/DELETE /api/playlists` · `PATCH /api/playlists/<id>/reorder` — CRUD completo y reordenamiento transaccional de playlists.

</details>

<p align="center">
  <img src="public/readme-wave.svg" alt="Onda sonora animada" width="100%" />
</p>

<p align="center">
  <sub>Desarrollado como proyecto full-stack de ingeniería, seguridad y diseño de producto.</sub>
</p>
