# 🎵 MusicApp - Prowler Edition

![Prowler Aesthetic](https://raw.githubusercontent.com/username/repo/main/public/banner.png) <!-- Reemplazar con banner real si existe -->

Este es un reproductor de música de última generación construido con un ecosistema moderno: **React**, **Supabase** y **Python**. Ofrece una experiencia premium inspirada en la estética "Prowler" de *Spider-Man: Into the Spider-Verse*.

---

## 🎨 UX/UI Design System

El diseño de esta web no es solo estético, sino técnico. Hemos implementado un sistema visual de alto impacto que utiliza las siguientes herramientas y patrones:

### 🛠️ Herramientas de Interfaz
- **Tailwind CSS**: Base del sistema de diseño atómico, permitiendo estilos dinámicos y responsivos con una paleta de colores personalizada (púrpura eléctrico, negros profundos).
- **Radix UI / Shadcn**: Componentes de alta accesibilidad (Modales, Tabs, Sliders) que garantizan que la experiencia sea fluida y funcional.
- **Lucide React**: Iconografía minimalista y tech que complementa la interfaz.

### 🕸️ Estética "Prowler" & Patterns
- **Glassmorphism**: Paneles con efectos de desenfoque y transparencias que crean profundidad.
- **Scanlines & Glitch**: Capas de líneas de escaneo (0.1/0.2 de opacidad) y animaciones de glitch para una sensación ciberpunk/tech.
- **Glowing Auras**: Uso de degradados radiales y `blur` para simular fuentes de luz de neón que "escapan" de los bordes.

---

## 🔒 Login & Dashboard: Detalles Técnicos

### 🔑 Identity Verification (Login)
El portal de acceso es la primera impresión del usuario. Implementa:
- **SVG Glitch Mask**: Una máscara personalizada del Prowler animada con `animate-glitch-intense`.
- **Clipped Corners**: Botones y paneles con esquinas cortadas mediante CSS para un look agresivo y tech.
- **Reality Breach**: Al iniciar sesión con éxito, se dispara una transición global basada en un video de Miguel O'Hara filtrado con **Luma Key** vía Canvas 2D (haciendo transparentes los negros en tiempo real).

### 🚀 Neural Dashboard
La interfaz principal (Home) actúa como un centro de mando:
- **Prowler Micro-Animations**: Los cards de canciones (`TrackCard`) usan escalas sutiles y sombras púrpuras reactivas al hover.
- **Background Auras**: El fondo no es estático; utiliza dos contenedores fijos con desenfoque de 120px-150px que crean una atmósfera inmersiva.
- **Scrollbar-hide**: Limpieza visual absoluta ocultando las barras de scroll nativas para mantener la estética cinematográfica.

---

## ✨ Características v2.0

> [!IMPORTANT]
> **Prowler UI**: Nueva estética "Spider-Verse" con efectos glitch y neón.

- 📱 **Mobile Tech Dock**: Navegación tipo "dock" inferior optimizada para pulgares.
- 🏗️ **Arquitectura Modular**: Backend estructurado en capas de Servicios y Blueprints.
- 🧠 **Neural Engine**: Recomendaciones basadas en preferencias y géneros favoritos.

---

## 🚀 Tecnologías

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React (Vite), TypeScript, Tailwind, Radix |
| **Backend** | Python (Flask/FastAPI), Motor de Recomendación |
| **Data & Auth** | Supabase (PostgreSQL), JWT |

---

## 🛠️ Configuración Rápida

<details>
<summary><b>1. Clonar & Backend</b></summary>

```bash
git clone <url>
cd musicapp/backend
python -m venv venv
# Activar y luego:
pip install -r requirements.txt
python app.py
```
</details>

<details>
<summary><b>2. Frontend</b></summary>

```bash
cd Musicappweb
npm install
npm run dev
```
</details>

---

Desarrollado con ❤️ para la Universidad.
