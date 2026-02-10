# 🔌 Conexión Full-Stack: De la Idea a la Realidad

Para dejar de "tirar cosas al azar" y empezar a construir con estructura, sigue este mapa de 4 pasos cada vez que quieras añadir una funcionalidad nueva.

---

## Paso 1: Definir Requerimientos (El "Qué")
Antes de tocar el código, escribe esto en un papel o un archivo `.md`:
- **Trigger**: ¿Qué acción del usuario inicia esto? (Ej: Click en 'Play').
- **Datos de Entrada**: ¿Qué información necesito? (Ej: ID de la canción, ID del usuario).
- **Resultado Esperado**: ¿Qué debe pasar en la base de datos y en la pantalla? (Ej: Se guarda en el historial y aparece en la lista de 'Recientes').

---

## Paso 2: Backend (La Estructura)
Sigue este orden para construir la "tubería" de datos:

1.  **Definir la Ruta (Blueprint)**: En `backend/routes/`, crea el endpoint.
    ```python
    @playlists_bp.route('/history', methods=['POST'])
    def add_to_history():
        # 1. Recibir datos
        # 2. Llamar al servicio
        # 3. Responder
    ```
2.  **Crear la Lógica (Service)**: En `backend/services/`, haz el trabajo sucio.
    - Aquí es donde hablas con Supabase o Spotify.
3.  **Probar con Postman/Thunder Client**: Antes de ir al frontend, asegúrate de que el backend responde bien.

---

## Paso 3: Frontend (La Comunicación)
Ahora que el backend funciona, crea el "puente":

1.  **Actualizar `src/api/client.ts`**:
    ```javascript
    async addToHistory(token, songId) {
        const res = await fetch(`${API_URL}/history`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ song_id: songId })
        });
        return res.json();
    }
    ```

---

## Paso 4: UI (La Integración)
Finalmente, conecta el botón con la API:

1.  **Llamar a la función**:
    ```javascript
    const handlePlay = async (track) => {
        setCurrentTrack(track);
        // Llamada Estructurada
        await musicApi.addToHistory(session.access_token, track.id);
    };
    ```

---

## 🛠️ Ejemplo Práctico: ¿Cómo empezar una idea?

Si quieres hacer un sistema de **"Comentarios en Canciones"**, tu estructura sería:

1.  **DB**: Necesito una tabla `comments` en Supabase (`id`, `user_id`, `song_id`, `text`).
2.  **Backend**: Una ruta `POST /api/comments`.
3.  **Service**: Una función que inserte el comentario en Supabase.
4.  **Frontend API**: Una función `postComment(token, songId, text)`.
5.  **Componente**: Un campo de texto y un botón que llame a `postComment`.

### 💡 Consejo Pro:
**Estructura > Lógica**. Si la estructura de carpetas y la comunicación (API) están claras, la lógica de adentro es fácil de arreglar. Si todo está mezclado, hasta el cambio más simple romperá la app.

---
*Usa este archivo como check-list para cada nueva funcionalidad que inventes.* 🚀⚡️
