import {
  Calendar,
  Heart,
  ListMusic,
  Loader2,
  Mail,
  Pencil,
  RefreshCw,
  Save,
} from 'lucide-react';
import React, { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useMusic } from '../store/musicStore';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Input } from './ui/input';

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ProfileView() {
  const { user, updateUserProfile, refreshUserStats } = useAuth();
  const { likedTracks, playlists } = useMusic();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.full_name || user?.user_metadata?.name || ''
  );
  const [avatarUrl, setAvatarUrl] = useState(
    user?.user_metadata?.avatar_url || ''
  );

  const nameId = useId();
  const avatarId = useId();

  useEffect(() => {
    refreshUserStats();
  }, []);

  if (!user) return null;

  const currentName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email.split('@')[0];
  const currentAvatar = user.user_metadata?.avatar_url || '';
  const initial = currentName ? currentName[0].toUpperCase() : 'U';

  const joinDate = new Date(user.created_at || Date.now()).toLocaleDateString(
    'es-ES',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
  );

  const hasChanges =
    displayName.trim() !== currentName || avatarUrl.trim() !== currentAvatar;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error('El nombre visible no puede quedar vacío.');
      return;
    }
    if (!isValidOptionalUrl(avatarUrl)) {
      setUrlError('Ingresa una URL válida que empiece con https:// o déjala vacía.');
      return;
    }

    setUrlError(null);
    setLoading(true);
    try {
      await updateUserProfile({
        full_name: displayName.trim(),
        avatar_url: avatarUrl.trim(),
      });
      setIsEditing(false);
      toast.success('Perfil actualizado correctamente.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo actualizar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
      {/* Cabecera de identidad (sin exponer UUID técnicos) */}
      <section className="card-surface p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <Avatar className="size-24 sm:size-28 border-2 border-border shrink-0">
          <AvatarImage
            src={
              isEditing && isValidOptionalUrl(avatarUrl)
                ? avatarUrl
                : currentAvatar
            }
            alt={currentName}
            className="object-cover"
          />
          <AvatarFallback className="text-3xl bg-primary text-primary-foreground font-bold">
            {initial}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground truncate">
            {currentName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Miembro desde {joinDate}
          </p>
        </div>

        {!isEditing && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setDisplayName(currentName);
              setAvatarUrl(currentAvatar);
              setUrlError(null);
              setIsEditing(true);
            }}
          >
            <Pencil className="size-4" />
            Editar perfil
          </Button>
        )}
      </section>

      {/* Formulario real con soporte Enter para guardar y Escape para cancelar */}
      {isEditing && (
        <form
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !loading) {
              setIsEditing(false);
            }
          }}
          className="card-surface p-6 space-y-4"
          noValidate
        >
          <h2 className="font-display text-lg font-bold text-foreground">
            Editar información pública
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor={nameId}
                className="text-sm font-medium text-foreground block"
              >
                Nombre visible
              </label>
              <Input
                id={nameId}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Tu nombre o alias"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={avatarId}
                className="text-sm font-medium text-foreground block"
              >
                URL del avatar
              </label>
              <div className="flex gap-2">
                <Input
                  id={avatarId}
                  type="url"
                  aria-invalid={!!urlError}
                  value={avatarUrl}
                  onChange={(e) => {
                    setAvatarUrl(e.target.value);
                    if (urlError) setUrlError(null);
                  }}
                  placeholder="https://..."
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Generar avatar aleatorio"
                  title="Generar avatar aleatorio"
                  onClick={() => {
                    setUrlError(null);
                    setAvatarUrl(
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()
                        .toString(36)
                        .slice(2, 9)}`
                    );
                  }}
                >
                  <RefreshCw className="size-4" />
                </Button>
              </div>
              {urlError && (
                <p className="text-xs text-destructive">{urlError}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsEditing(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || !displayName.trim() || !hasChanges}
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Guardar cambios
            </Button>
          </div>
        </form>
      )}

      {/* Datos y métricas sincronizadas en vivo */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="card-surface p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-foreground">
            Datos de la cuenta
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Mail className="size-4" />
                Correo
              </span>
              <span className="font-medium text-foreground truncate">
                {user.email}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Calendar className="size-4" />
                Registro
              </span>
              <span className="font-medium text-foreground">{joinDate}</span>
            </div>
          </div>
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-foreground">
            Resumen de biblioteca
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-secondary/50 border border-border p-4 flex flex-col gap-1">
              <Heart className="size-5 text-primary mb-1" />
              <span className="text-2xl font-bold text-foreground tabular-nums">
                {likedTracks.length}
              </span>
              <span className="text-xs text-muted-foreground">
                Canciones favoritas
              </span>
            </div>
            <div className="rounded-xl bg-secondary/50 border border-border p-4 flex flex-col gap-1">
              <ListMusic className="size-5 text-primary mb-1" />
              <span className="text-2xl font-bold text-foreground tabular-nums">
                {playlists.length}
              </span>
              <span className="text-xs text-muted-foreground">
                Playlists creadas
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
