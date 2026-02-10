# 🏗️ Patrones y Arquitectura Backend: MusicApp

¡Bienvenido al mundo del backend! Para evitar que tu código se vuelva "espagueti" y redundante, te recomiendo seguir estos patrones que usan los desarrolladores senior.

---

## 1. Arquitectura de 3 Capas (Layered Architecture)

Dividir el código por responsabilidad es la clave para evitar redundancia.

### 📁 Capa 1: Routes (Los Mensajeros)
**Responsabilidad**: Solo reciben la petición del usuario, validan que los datos básicos existan y envían la respuesta. **No contienen lógica de negocio.**
- *Ejemplo*: `routes/playlists.py`

### 📁 Capa 2: Services (El Cerebro)
**Responsabilidad**: Aquí va toda la lógica. Si para crear una playlist hay que verificar si el usuario es premium o si el nombre es válido, se hace aquí.
- *Ejemplo*: `services/music_service.py`

### 📁 Capa 3: Models / Clients (Los Datos)
**Responsabilidad**: Hablar con la base de datos (Supabase) o APIs externas (Spotify).
- *Ejemplo*: `services/supabase_service.py`

---

## 2. Patrón DTO (Data Transfer Objects) con Pydantic

En Python es común usar diccionarios `{"id": 1}`, pero eso causa errores porque no sabes qué llaves tiene el diccionario. Usa **Pydantic** para definir estructuras de datos fijas.

```python
from pydantic import BaseModel

class TrackDTO(BaseModel):
    id: str
    name: str
    artist: str
    image_url: str

# Al usar esto, Python te avisará si falta un campo 
# y autocompletará los nombres en tu editor.
```

---

## 3. Manejo Global de Errores (Evita try-except repetitivos)

En lugar de poner un `try-except` en cada ruta, crea un manejador global en `app.py`.

```python
@app.errorhandler(Exception)
def handle_exception(e):
    # Log del error
    return {"error": "System Failure", "message": str(e)}, 500
```
*Así, si algo falla en cualquier parte, el backend siempre responderá con un JSON bonito en lugar de un error de HTML feo.*

---

## 4. Patrón Singleton (Instancia Única)

No crees un cliente de Supabase cada vez que alguien hace click en algo. Crea uno solo y reutilízalo.

```python
# services/supabase_service.py
_supabase_client = None

def get_supabase():
    global _supabase_client
    if _supabase_client is None:
        _supabase_client = create_client(URL, KEY)
    return _supabase_client
```

---

## 5. Principio DRY (Don't Repeat Yourself)

Si ves que estás escribiendo el mismo código de "obtener token de cabecera" en todas las rutas, crea un **Decorador** o una **Función de Utilidad**.

```python
def get_auth_token():
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise Exception("Token missing")
    return auth_header.split(" ")[1]
```

---

## 🚀 Próximos Pasos Recomendados

1.  **Instala Pydantic**: `pip install pydantic`. Te cambiará la vida al manejar datos.
2.  **Centraliza las respuestas**: Crea una función `send_response(data, status)` para que todos tus JSON tengan el mismo formato.
3.  **Usa Type Hints**: En tus funciones de Python, especifica el tipo: `def play(song_id: str) -> bool:`. Ayuda muchísimo a evitar bugs.

---
*Este documento es tu mapa para construir un backend robusto y escalable.* 🐍🔥
