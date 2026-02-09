# MusicApp - Reproductor de Música Web

Este es un reproductor de música moderno construido con **React**, **Supabase** y **Python**. Ofrece una experiencia premium con un diseño oscuro, gestión de listas de reproducción, y recomendaciones personalizadas.

## ✨ Características Nuevas (v2.0)

- 🕷️ **Prowler UI**: Nueva estética "Spider-Verse" con efectos glitch, neón púrpura/cian y glassmorphism.
- 📱 **Mobile Tech Dock**: Navegación inferior optimizada para móviles, reemplazando el menú tradicional.
- 🏗️ **Arquitectura Modular**: Backend refactorizado con **Blueprints** (`routes/`) y **Servicios** (`services/`) para mayor escalabilidad.
- 🚀 **Performance**: Mejoras en la carga de vistas y transiciones animadas.

## Características Principales

- 🎵 **Reproducción de Música**: Control total de reproducción con visualizador.
- 👤 **Perfiles de Usuario**: Gestión de cuenta y avatares personalizados.
- ⚙️ **Preferencias**: Configuración de temas y notificaciones.
- 🔍 **Búsqueda Inteligente**: Encuentra canciones por género o estado de ánimo.
- 💾 **Biblioteca Personal**: Guarda tus canciones y playlists favoritas.
- 🔐 **Autenticación Segura**: Sistema de login/registro powered by Supabase.

## Tecnologías Utilizadas

### Frontend
- **React** (Vite)
- **TypeScript**
- **Tailwind CSS** (Estilos y diseño responsivo)
- **Radix UI / Shadcn** (Componentes de interfaz accesibles)
- **Lucide React** (Iconografía)

### Backend
- **Python** (Flask/FastAPI - Motor de recomendación)
- **Supabase** (Base de datos y Autenticación)

## Configuración del Proyecto

### Requisitos Previos
- Node.js (v18 o superior)
- Python (v3.8 o superior)
- Una cuenta en [Supabase](https://supabase.com/)

### 1. Clonar el Repositorio
```bash
git clone <url-del-repositorio>
cd musicapp
```

### 2. Configuración del Backend (Python)
Entra a la carpeta del backend e instala las dependencias:

```bash
cd backend
# (Opcional) Crear entorno virtual
python -m venv venv
# Windows
.\venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

Corre el servidor de Python:
```bash
python app.py
```

### 3. Configuración del Frontend
En la raíz del proyecto (carpeta `Musicappweb`), instala las dependencias de Node:

```bash
npm install
```

Crea un archivo `.env` en la raíz (si no existe) y agrega tus credenciales de Supabase:
```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
```

### 4. Ejecutar la Aplicación
Inicia el servidor de desarrollo:

```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:5173`.

## Uso

1.  **Registro**: Crea una cuenta nueva desde la modal de inicio.
2.  **Explorar**: Navega por la página de inicio para ver recomendaciones.
3.  **Perfil**: Haz clic en tu avatar para ver tu perfil o cerrar sesión.
4.  **Ajustes**: Configura tus preferencias desde el menú de usuario.

---
Desarrollado con ❤️ para la Universidad.