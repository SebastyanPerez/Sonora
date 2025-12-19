# Documentación Técnica del Proyecto - MusicApp

Este documento proporciona una explicación detallada de la arquitectura del proyecto, cómo se comunican las diferentes partes y cómo funciona cada módulo internamente. Fue creado para facilitar la comprensión del sistema completo.

## 1. Arquitectura General
El proyecto sigue una arquitectura **Cliente-Servidor** moderna, donde el Frontend (Cliente) y el Backend (Servidor) están desacoplados y se comunican vía HTTP API.

- **Frontend**: Single Page Application (SPA) construida con React.
- **Backend API**: Servidor RESTful construido con Python (Flask).
- **Base de Datos & Auth**: Supabase (PostgreSQL + Auth Service).
- **Música**: Integración con Spotify API (via backend python) para búsquedas y recomendaciones.

---

## 2. El Frontend (React)
Ubicación: `/Musicappweb`

El frontend es la cara visible de la aplicación. Utiliza **React** para la interfaz y **Vite** como empaquetador (bundler) para un desarrollo rápido.

### Estructura Clave
- `src/App.tsx`: Es el "enrutador" principal. Decide qué componente mostrar (`HomeView`, `ProfileView`, etc.) basándose en el estado `currentView`.
- `src/contexts/AuthContext.tsx`: El corazón de la seguridad.
    - Envuelve toda la aplicación (`AuthProvider`).
    - Escucha cambios en la sesión de Supabase (login/logout).
    - Provee el objeto `user` y funciones como `signIn`, `signOut` a cualquier componente que lo necesite (`useAuth`).
- `src/components/`: Piezas reutilizables de la UI (Botones, Tarjetas, Modales).
- `src/api/client.ts`: Contiene las funciones que hacen los llamados `fetch` hacia nuestro backend de Python.

### Flujo de Datos (Frontend)
1.  El usuario interactúa (ej. busca una canción).
2.  El componente llama a una función en `api/client.ts`.
3.  Esa función envía el request al Backend (Python).

---

## 3. El Backend (Python)
Ubicación: `/Musicappweb/backend`

El backend actúa como un "intermediario" inteligente. No solo consulta la base de datos, sino que también orquesta servicios externos como Spotify.

### Archivos Principales
- `app.py`: El punto de entrada. Define las rutas de la API (endpoints).
    - `/api/search`: Busca canciones usando `spotify_client`.
    - `/api/recommendations`: Pide recomendaciones a Spotify basadas en géneros.
    - `/api/playlists` & `/api/tracks/like`: Rutas protegidas que interactúan con Supabase.
- `spotify_client.py`: Módulo auxiliar que maneja las credenciales y la comunicación con la API de Spotify.
- `supabase_client.py`: Configuración inicial del cliente de Supabase para Python.

### Seguridad y Autenticación
El backend verifica la identidad del usuario reenviando el token de acceso (JWT) que recibe del frontend hacia Supabase.
1.  Frontend envía header: `Authorization: Bearer <token_del_usuario>`
2.  Backend recibe el request.
3.  Backend crea un cliente de Supabase temporal *usando ese token*.
4.  Esto activa las **Row Level Security (RLS)** de Supabase, asegurando que el usuario solo pueda leer/escribir sus propios datos.

---

## 4. La Conexión con Supabase
Supabase es nuestra plataforma "Backend-as-a-Service".

### Funciones:
1.  **Autenticación**: Maneja usuarios, correos, contraseñas y logins sociales. Nos da el token JWT.
2.  **Base de Datos (PostgreSQL)**:
    - Tabla `user_preferences`: Guarda géneros favoritos.
    - Tabla `liked_songs`: Guarda las canciones que el usuario marca con "Me Gusta".
    - Tabla `playlists`: Guarda las listas creadas por el usuario.

### Flujo de Login
1.  Usuario ingresa credenciales en el Frontend.
2.  `supabase.auth.signInWithPassword()` se comunica directo con Supabase.
3.  Supabase devuelve una sesión válida.
4.  `AuthContext` detecta la sesión y actualiza la UI.

---

## Resumen del Flujo de una Petición (Ejemplo: "Dar Like")

1.  **UI**: Usuario hace clic en el corazón de una canción.
2.  **React**: Llama a `musicApi.likeTrack(trackData)`.
3.  **HTTP**: Se envía solicitud `POST /api/tracks/like` a Python, incluyendo el Token de identificación.
4.  **Python**: Recibe la solicitud. Conecta con Supabase usando el Token.
5.  **Supabase**: Verifica el token. Inserta la fila en la tabla `liked_songs` asignándola al ID del usuario dueño del token.
6.  **Respuesta**: Supabase confirma -> Python confirma -> React actualiza el icono a "Rojo".
