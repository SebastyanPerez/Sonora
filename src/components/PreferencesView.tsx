import { Bell, LogOut, Moon, Sun, Volume2 } from 'lucide-react';
import { useId } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLocalPreferences } from '../hooks/useLocalPreferences';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';

export function PreferencesView() {
  const { preferences, updatePreference, updateNotification } =
    useLocalPreferences();
  const { signOut } = useAuth();

  const lightModeId = useId();
  const reducedMotionId = useId();
  const newReleasesId = useId();
  const weeklyDigestId = useId();
  const hiResAudioId = useId();

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Preferencias
        </h1>
        <p className="text-sm text-muted-foreground">
          Ajusta apariencia, accesibilidad, notificaciones y reproducción.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Apariencia y Accesibilidad */}
        <section className="card-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border">
            {preferences.lightMode ? (
              <Sun className="size-5 text-primary" />
            ) : (
              <Moon className="size-5 text-primary" />
            )}
            <h2 className="font-display text-lg font-bold text-foreground">
              Apariencia y movimiento
            </h2>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label
                  htmlFor={lightModeId}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Modo claro
                </Label>
                <p className="text-xs text-muted-foreground">
                  Cambia la interfaz al esquema claro de alto contraste.
                </p>
              </div>
              <Switch
                id={lightModeId}
                checked={preferences.lightMode}
                onCheckedChange={(v: boolean) => updatePreference('lightMode', v)}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label
                  htmlFor={reducedMotionId}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Reducir movimiento
                </Label>
                <p className="text-xs text-muted-foreground">
                  Desactiva efectos cinemáticos y minimiza las animaciones de interfaz.
                </p>
              </div>
              <Switch
                id={reducedMotionId}
                checked={preferences.reducedMotion}
                onCheckedChange={(v: boolean) =>
                  updatePreference('reducedMotion', v)
                }
              />
            </div>
          </div>
        </section>

        {/* Notificaciones */}
        <section className="card-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border">
            <Bell className="size-5 text-primary" />
            <h2 className="font-display text-lg font-bold text-foreground">
              Notificaciones
            </h2>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label
                  htmlFor={newReleasesId}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Nuevos lanzamientos
                </Label>
                <p className="text-xs text-muted-foreground">
                  Avisos cuando artistas de tus géneros favoritos publiquen música.
                </p>
              </div>
              <Switch
                id={newReleasesId}
                checked={preferences.notifications.newReleases}
                onCheckedChange={(v: boolean) =>
                  updateNotification('newReleases', v)
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label
                  htmlFor={weeklyDigestId}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Resumen semanal
                </Label>
                <p className="text-xs text-muted-foreground">
                  Recibe sugerencias semanales basadas en tu actividad.
                </p>
              </div>
              <Switch
                id={weeklyDigestId}
                checked={preferences.notifications.weeklyDigest}
                onCheckedChange={(v: boolean) =>
                  updateNotification('weeklyDigest', v)
                }
              />
            </div>
          </div>
        </section>

        {/* Audio */}
        <section className="card-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border">
            <Volume2 className="size-5 text-primary" />
            <h2 className="font-display text-lg font-bold text-foreground">
              Calidad de audio
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label
                htmlFor={hiResAudioId}
                className="text-sm font-medium text-foreground cursor-pointer"
              >
                Reproducción en alta calidad
              </Label>
              <p className="text-xs text-muted-foreground">
                Prioriza la mayor tasa de bits disponible en vistas previas.
              </p>
            </div>
            <Switch
              id={hiResAudioId}
              checked={preferences.highQualityAudio}
              onCheckedChange={(v: boolean) =>
                updatePreference('highQualityAudio', v)
              }
            />
          </div>
        </section>

        {/* Sesión */}
        <section className="card-surface p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Sesión activa
            </h2>
            <p className="text-xs text-muted-foreground">
              Cierra tu sesión actual en este navegador. Tus playlists y favoritos seguirán guardados en PostgreSQL.
            </p>
          </div>

          <Button
            variant="destructive"
            onClick={() => signOut()}
            className="w-full sm:w-auto self-start font-semibold"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </section>
      </div>
    </div>
  );
}
