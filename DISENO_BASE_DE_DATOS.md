# 🗄️ Diseño de Base de Datos: MusicApp + Supabase

Para no tener que resetear tablas cada vez, la clave es el **Relacionamiento**. Aquí tienes una estructura profesional que separa lo que es de Spotify de lo que es "tuyo" (del usuario).

---

## 🗺️ Diagrama de Relaciones (ERD)

```mermaid
erDiagram
    profiles ||--o{ liked_songs : "le gusta"
    profiles ||--o{ playlists : "crea"
    profiles ||--o{ listening_history : "escucha"
    playlists ||--|{ playlist_tracks : "contiene"
    
    profiles {
        uuid id PK "Relacionado con ID de Auth"
        string username
        string avatar_url
        jsonb preferences "Géneros, temas, etc."
    }

    liked_songs {
        id serial PK
        uuid user_id FK
        string spotify_id "ID de Spotify de la canción"
        timestamp created_at
    }

    playlists {
        uuid id PK
        uuid user_id FK
        string name
        string description
        boolean is_public
    }

    playlist_tracks {
        id serial PK
        uuid playlist_id FK
        string spotify_id
        integer position
    }
```

---

## 🗝️ El Secreto: "Spotify ID como Llave"

**No guardes toda la información de la canción** (nombre del álbum, artista, bytes de audio) en tu base de datos. Eso ya lo tiene Spotify. 

### ¿Qué guardar?
1.  **spotify_id**: Es la única pieza de información que necesitas para "volver" a Spotify y pedirle los detalles.
2.  **Metadata básica (Opcional pero recomendado)**: Guardar el `name` y `artist` brevemente ayuda a que tu app cargue la lista de "favoritos" al instante sin esperar a la API de Spotify.

---

## 📋 Tablas Recomendadas en Supabase

### 1. `profiles`
Extiende la tabla de autenticación nativa de Supabase.
- `id` (uuid, primary key, referencia a `auth.users`)
- `username` (text)
- `favorite_genres` (text[]) -- *Para las recomendaciones del Home*

### 2. `liked_songs` (Tus Favoritos)
- `id` (bigint, pk)
- `user_id` (uuid, fk -> profiles.id)
- `spotify_id` (text)
- `created_at` (timestamptz)

### 3. `listening_history` (Recientes)
Para alimentar el Dashboard que acabamos de documentar.
- `user_id` (uuid)
- `spotify_id` (text)
- `played_at` (timestamptz)

---

## 🚀 Consejos para no "romper" la BD

1.  **Foreing Keys (Llaves Foráneas)**: Asegúrate siempre de que `user_id` apunte a la tabla de usuarios. Si borras un usuario, sus likes deberían borrarse automáticamente (`ON DELETE CASCADE`).
2.  **RLS (Row Level Security)**: Actívalo en Supabase.
    - Regla de oro: `Usar auth.uid() = user_id`. 
    - Esto garantiza que un usuario no pueda ver los "likes" de otro a menos que tú lo permitas.
3.  **Índices**: Crea un índice en `spotify_id` si vas a tener miles de canciones favoritas. Esto hará que la búsqueda sea ultra rápida.

---
### 💡 ¿Cómo empezar ahora?
Crea primero la tabla de **`liked_songs`**. Es la más sencilla y te permitirá probar todo el flujo:
1.  **React**: Click en corazón.
2.  **Python**: Recibe `POST /api/like`.
3.  **Supabase**: Inserta en `liked_songs`.
4.  **React**: Muestra la canción en "Recientes".

---
*Con esta estructura, tu base de datos será sólida como una roca.* 💎⚡️
