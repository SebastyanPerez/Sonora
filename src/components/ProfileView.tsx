import {
  Calendar,
  Disc3,
  Download,
  HardDrive,
  Heart,
  ImagePlus,
  ListMusic,
  Loader2,
  Mail,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useLocalTracksStore } from '../store/localTracksStore';
import {
  getCanonicalTrackId,
  Track,
  useMusic,
  usePlayerStore,
} from '../store/musicStore';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { EqualizerBars } from './ui/motion-primitives';

interface ProfileViewProps {
  onNavigate?: (view: string) => void;
}

const BANNER_PRESETS: { id: string; label: string; style: string }[] = [
  {
    id: 'preset:ember',
    label: 'Ember',
    style:
      'radial-gradient(circle at 20% 20%, rgba(255,90,31,0.52), transparent 55%), radial-gradient(circle at 82% 80%, rgba(255,140,80,0.28), transparent 50%), linear-gradient(135deg, #161110 0%, #0d0d0f 100%)',
  },
  {
    id: 'preset:midnight',
    label: 'Midnight',
    style:
      'radial-gradient(circle at 25% 25%, rgba(56,189,248,0.42), transparent 55%), radial-gradient(circle at 80% 75%, rgba(99,102,241,0.34), transparent 52%), linear-gradient(135deg, #0d1220 0%, #0b0b0e 100%)',
  },
  {
    id: 'preset:forest',
    label: 'Forest',
    style:
      'radial-gradient(circle at 22% 30%, rgba(16,185,129,0.42), transparent 55%), radial-gradient(circle at 78% 75%, rgba(20,184,166,0.28), transparent 52%), linear-gradient(135deg, #0b1714 0%, #0b0c0d 100%)',
  },
  {
    id: 'preset:obsidian',
    label: 'Obsidian',
    style:
      'radial-gradient(circle at 30% 20%, rgba(244,244,245,0.16), transparent 50%), linear-gradient(135deg, #1c1c20 0%, #0c0c0e 100%)',
  },
];

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('preset:') || trimmed.startsWith('/covers/') || trimmed.startsWith('/api/uploads/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function resolveBannerStyle(bannerValue: string): React.CSSProperties {
  const preset = BANNER_PRESETS.find((p) => p.id === bannerValue);
  if (preset) {
    return { background: preset.style };
  }
  if (!bannerValue) {
    return { background: BANNER_PRESETS[0].style };
  }
  return {};
}

function isBannerImageUrl(bannerValue: string): boolean {
  return Boolean(bannerValue && !bannerValue.startsWith('preset:'));
}

function downloadProfileCard(params: {
  name: string;
  bio: string;
  likedCount: number;
  playlistsCount: number;
  artistCount: number;
  topArtists: { name: string; count: number }[];
  genres: string[];
}) {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0a0a0b';
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size * 0.2, size * 0.15, 30, size * 0.45, size * 0.35, size * 0.85);
  grad.addColorStop(0, 'rgba(255, 90, 31, 0.36)');
  grad.addColorStop(0.55, 'rgba(255, 90, 31, 0.08)');
  grad.addColorStop(1, 'rgba(10, 10, 11, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(48, 48, size - 96, size - 96, 36);
  ctx.stroke();

  ctx.fillStyle = '#ff5a1f';
  ctx.beginPath();
  ctx.arc(104, 116, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('SONORA · ADN MUSICAL', 128, 124);

  ctx.fillStyle = '#fafafa';
  ctx.font = '800 68px system-ui, -apple-system, sans-serif';
  ctx.fillText(params.name.slice(0, 22), 104, 240);

  if (params.bio) {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '400 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(params.bio.slice(0, 56), 104, 294);
  }

  // Stats
  const stats = [
    { label: 'FAVORITAS', val: String(params.likedCount) },
    { label: 'PLAYLISTS', val: String(params.playlistsCount) },
    { label: 'ARTISTAS', val: String(params.artistCount) },
  ];
  stats.forEach((st, idx) => {
    const x = 104 + idx * 290;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.roundRect(x, 350, 260, 130, 20);
    ctx.fill();

    ctx.fillStyle = '#fafafa';
    ctx.font = '800 50px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.val, x + 28, 422);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 18px ui-monospace, monospace';
    ctx.fillText(st.label, x + 28, 458);
  });

  // Top Artistas
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 20px ui-monospace, monospace';
  ctx.fillText('TOP ARTISTAS', 104, 558);

  const artistsToDraw = params.topArtists.slice(0, 4);
  if (artistsToDraw.length > 0) {
    artistsToDraw.forEach((art, idx) => {
      const y = 616 + idx * 66;
      ctx.fillStyle = '#ff5a1f';
      ctx.font = '700 30px ui-monospace, monospace';
      ctx.fillText(`0${idx + 1}`, 104, y);

      ctx.fillStyle = '#fafafa';
      ctx.font = '700 34px system-ui, -apple-system, sans-serif';
      ctx.fillText(art.name.slice(0, 28), 174, y);

      ctx.fillStyle = '#a1a1aa';
      ctx.font = '500 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `${art.count} ${art.count === 1 ? 'pista' : 'pistas'}`,
        size - 240,
        y
      );
    });
  } else {
    ctx.fillStyle = '#71717a';
    ctx.font = '500 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('Guarda tus canciones favoritas para ver tu Top', 104, 622);
  }

  // Géneros al pie
  if (params.genres.length > 0) {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Géneros: ${params.genres.slice(0, 5).join(' · ')}`, 104, size - 100);
  }

  const link = document.createElement('a');
  const slug = params.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 24) || 'sonora-perfil';
  link.download = `${slug}-adn.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function ProfileView({ onNavigate }: ProfileViewProps) {
  const { user, preferences, updateUserProfile, uploadUserMedia, refreshUserStats } = useAuth();
  const { likedTracks, playlists } = useMusic();
  const localTracks = useLocalTracksStore((s) => s.localTracks);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingField, setUploadingField] = useState<'avatar' | 'banner' | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.full_name || user?.user_metadata?.name || ''
  );
  const [bio, setBio] = useState(user?.user_metadata?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || '');
  const [bannerUrl, setBannerUrl] = useState(
    user?.user_metadata?.banner_url || 'preset:ember'
  );

  const avatarFileRef = useRef<HTMLInputElement>(null);
  const bannerFileRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const bioId = useId();
  const avatarId = useId();

  useEffect(() => {
    refreshUserStats();
  }, []);

  // ADN Musical real calculado desde likedTracks
  const topArtists = useMemo(() => {
    const map = new Map<string, { name: string; count: number; cover: string; tracks: Track[] }>();
    for (const track of likedTracks) {
      const name =
        track.artists?.[0]?.name ||
        track.artist ||
        '';
      if (!name) continue;
      const key = name.toLowerCase();
      const cover = track.image_url || track.album?.images?.[0]?.url || '';
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        existing.tracks.push(track);
        if (!existing.cover && cover) existing.cover = cover;
      } else {
        map.set(key, { name, count: 1, cover, tracks: [track] });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [likedTracks]);

  if (!user) return null;

  const currentName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email.split('@')[0];
  const currentBio = user.user_metadata?.bio || '';
  const currentAvatar = user.user_metadata?.avatar_url || '';
  const currentBanner = user.user_metadata?.banner_url || 'preset:ember';
  const initial = currentName ? currentName[0].toUpperCase() : 'U';

  const joinDate = new Date(user.created_at || Date.now()).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const activeBannerValue = isEditing ? bannerUrl : currentBanner;
  const hasChanges =
    displayName.trim() !== currentName ||
    bio.trim() !== currentBio ||
    avatarUrl.trim() !== currentAvatar ||
    bannerUrl.trim() !== currentBanner;

  const handleMediaUpload = async (field: 'avatar' | 'banner', file: File | null) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error('El archivo supera el límite de 4 MB.');
      return;
    }

    setUploadingField(field);
    try {
      const uploadedUrl = await uploadUserMedia(field, file);
      if (uploadedUrl) {
        if (field === 'avatar') setAvatarUrl(uploadedUrl);
        else setBannerUrl(uploadedUrl);
        toast.success(
          field === 'avatar'
            ? 'Avatar actualizado correctamente.'
            : 'Banner actualizado correctamente.'
        );
      }
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo subir la imagen.');
    } finally {
      setUploadingField(null);
      if (avatarFileRef.current) avatarFileRef.current.value = '';
      if (bannerFileRef.current) bannerFileRef.current.value = '';
    }
  };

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
        bio: bio.trim(),
        avatar_url: avatarUrl.trim(),
        banner_url: bannerUrl.trim(),
      });
      setIsEditing(false);
      toast.success('Perfil actualizado correctamente.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo actualizar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayTrack = (track: Track, queueList: Track[]) => {
    const id = getCanonicalTrackId(track);
    if (currentTrack && getCanonicalTrackId(currentTrack) === id) {
      togglePlay();
    } else {
      playTrack(track, queueList);
    }
  };

  const favoriteGenres = preferences?.favorite_genres || [];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
      <input
        ref={avatarFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleMediaUpload('avatar', e.target.files?.[0] || null)}
      />
      <input
        ref={bannerFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleMediaUpload('banner', e.target.files?.[0] || null)}
      />

      {/* Cabecera estilo Discord / Mochy con Banner personalizable */}
      <section className="card-surface overflow-hidden">
        <div
          className="relative h-32 sm:h-40 w-full border-b border-border overflow-hidden"
          style={resolveBannerStyle(activeBannerValue)}
        >
          {isBannerImageUrl(activeBannerValue) && (
            <img
              src={activeBannerValue}
              alt="Banner de perfil"
              className="w-full h-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
          />

          <div className="absolute top-3 right-3 flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                downloadProfileCard({
                  name: currentName,
                  bio: currentBio,
                  likedCount: likedTracks.length,
                  playlistsCount: playlists.length,
                  artistCount: topArtists.length,
                  topArtists: topArtists.map((a) => ({ name: a.name, count: a.count })),
                  genres: favoriteGenres,
                });
                toast.success('Tarjeta de perfil descargada en PNG.');
              }}
              className="h-8 px-3 rounded-full bg-black/55 hover:bg-black/75 text-white border border-white/15 backdrop-blur-sm"
            >
              <Download className="size-3.5" />
              <span className="hidden sm:inline">Tarjeta</span>
            </Button>

            {!isEditing && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDisplayName(currentName);
                  setBio(currentBio);
                  setAvatarUrl(currentAvatar);
                  setBannerUrl(currentBanner);
                  setUrlError(null);
                  setIsEditing(true);
                }}
                className="h-8 px-3 rounded-full bg-black/55 hover:bg-black/75 text-white border border-white/15 backdrop-blur-sm"
              >
                <Pencil className="size-3.5" />
                Editar perfil
              </Button>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-7 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-14 relative z-10">
            <div className="relative self-start">
              <Avatar className="size-24 sm:size-28 border-4 border-card shadow-lg bg-card">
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
              <button
                type="button"
                aria-label="Subir foto o GIF de avatar"
                title="Subir foto o GIF (máx. 4 MB)"
                disabled={uploadingField === 'avatar'}
                onClick={() => avatarFileRef.current?.click()}
                className="absolute bottom-0 right-0 size-8 rounded-full bg-primary text-primary-foreground border-2 border-card flex items-center justify-center shadow-md pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {uploadingField === 'avatar' ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="size-3.5" />
                )}
              </button>
            </div>

            <div className="flex-1 min-w-0 space-y-1 sm:pb-1">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground truncate">
                {currentName}
              </h1>
              {currentBio ? (
                <p className="text-sm text-foreground/85 max-w-2xl leading-snug">
                  {currentBio}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Añade una bio corta o sube un avatar/banner animado en “Editar perfil”.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Mail className="size-3.5 shrink-0" />
                  {user.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 shrink-0" />
                  Miembro desde {joinDate}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Panel de edición inline (nombre, bio, banner presets/GIF y avatar foto/GIF) */}
      {isEditing && (
        <form
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !loading) {
              setIsEditing(false);
            }
          }}
          className="card-surface p-5 sm:p-6 space-y-5"
          noValidate
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-foreground">
              Personalizar perfil
            </h2>
            <span className="text-[11px] text-muted-foreground">
              PNG, JPG, WEBP o GIF animado (máx. 4 MB)
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={nameId} className="text-xs font-semibold text-foreground block">
                Nombre visible
              </label>
              <Input
                id={nameId}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Tu nombre o alias"
                maxLength={120}
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor={bioId} className="text-xs font-semibold text-foreground">
                  Bio corta
                </label>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {bio.length}/160
                </span>
              </div>
              <Input
                id={bioId}
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 160))}
                placeholder="Ej. Indie nocturno, vinilos y synthwave"
                maxLength={160}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor={avatarId} className="text-xs font-semibold text-foreground block">
                Avatar (subir foto/GIF o URL)
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingField === 'avatar'}
                  onClick={() => avatarFileRef.current?.click()}
                  className="shrink-0"
                >
                  {uploadingField === 'avatar' ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  Subir
                </Button>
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
                  title="Avatar aleatorio"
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
              {urlError && <p className="text-xs text-destructive">{urlError}</p>}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-foreground block">
                Banner (presets o subir imagen/GIF)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {BANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Banner ${preset.label}`}
                    title={preset.label}
                    onClick={() => setBannerUrl(preset.id)}
                    style={{ background: preset.style }}
                    className={`h-9 w-12 rounded-lg border transition-transform cursor-pointer pressable ${
                      bannerUrl === preset.id
                        ? 'border-brand ring-2 ring-brand/40'
                        : 'border-border'
                    }`}
                  />
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingField === 'banner'}
                  onClick={() => bannerFileRef.current?.click()}
                >
                  {uploadingField === 'banner' ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  Subir banner
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading || !displayName.trim() || !hasChanges}
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Guardar cambios
            </Button>
          </div>
        </form>
      )}

      {/* Tira compacta de 4 métricas reales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate?.('playlist:favorites')}
          className="card-surface p-4 text-left space-y-1 pressable cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/50 transition-colors"
        >
          <Heart className="size-4 text-brand mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {likedTracks.length}
          </div>
          <div className="text-xs text-muted-foreground">Favoritas</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('library')}
          className="card-surface p-4 text-left space-y-1 pressable cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/50 transition-colors"
        >
          <ListMusic className="size-4 text-primary mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {playlists.length}
          </div>
          <div className="text-xs text-muted-foreground">Playlists</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('library')}
          className="card-surface p-4 text-left space-y-1 pressable cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/50 transition-colors"
        >
          <HardDrive className="size-4 text-primary mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {localTracks.length}
          </div>
          <div className="text-xs text-muted-foreground">Locales</div>
        </button>

        <div className="card-surface p-4 space-y-1">
          <Users className="size-4 text-primary mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {topArtists.length}
          </div>
          <div className="text-xs text-muted-foreground">Artistas distintos</div>
        </div>
      </div>

      {/* ADN Musical: Top Artistas + Géneros Favoritos */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">
              Tus Top Artistas
            </h2>
            <span className="text-xs text-muted-foreground">
              Según tus favoritas
            </span>
          </div>

          {topArtists.length > 0 ? (
            <div className="space-y-2">
              {topArtists.slice(0, 5).map((artist, idx) => {
                const leadTrack = artist.tracks[0];
                const isArtistPlaying =
                  !!currentTrack &&
                  getCanonicalTrackId(currentTrack) === getCanonicalTrackId(leadTrack);

                return (
                  <button
                    key={artist.name}
                    type="button"
                    onClick={() => handlePlayTrack(leadTrack, artist.tracks)}
                    className="w-full flex items-center gap-3 p-2 rounded-xl border border-border/70 bg-secondary/35 text-left pressable cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60 transition-colors"
                  >
                    <span className="text-xs font-mono text-muted-foreground w-5 text-center tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="size-10 rounded-full overflow-hidden bg-muted border border-border shrink-0 flex items-center justify-center">
                      {artist.cover ? (
                        <img
                          src={artist.cover}
                          alt={artist.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Disc3 className="size-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {artist.name}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {artist.count} {artist.count === 1 ? 'canción guardada' : 'canciones guardadas'}
                      </p>
                    </div>
                    <span className="size-8 rounded-full bg-card border border-border flex items-center justify-center text-foreground shrink-0">
                      {isArtistPlaying && isPlaying ? (
                        <Pause className="size-3.5 fill-current" />
                      ) : (
                        <Play className="size-3.5 fill-current ml-0.5" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground py-4">
              Marca canciones con corazón para construir tu ranking personal de artistas.
            </p>
          )}
        </section>

        <section className="card-surface p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-foreground inline-flex items-center gap-2">
                <Sparkles className="size-4 text-brand" />
                Géneros favoritos
              </h2>
              {onNavigate && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('preferences')}
                  className="h-7 px-2.5 text-xs text-muted-foreground"
                >
                  <SlidersHorizontal className="size-3.5" />
                  Ajustar
                </Button>
              )}
            </div>

            {favoriteGenres.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {favoriteGenres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-secondary border border-border text-foreground"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Aún no has seleccionado géneros preferidos.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-secondary/40 border border-border/70 p-3.5 text-xs text-muted-foreground">
            Tus recomendaciones del inicio se adaptan automáticamente a estos géneros y a tu biblioteca.
          </div>
        </section>
      </div>

      {/* Actividad interactiva: Recién guardadas con Play directo */}
      {likedTracks.length > 0 && (
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">
              Recién guardadas
            </h2>
            {onNavigate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('playlist:favorites')}
                className="h-7 text-xs text-muted-foreground"
              >
                Ver todas ({likedTracks.length})
              </Button>
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {likedTracks.slice(0, 6).map((track) => {
              const id = getCanonicalTrackId(track);
              const isCurrent = !!currentTrack && getCanonicalTrackId(currentTrack) === id;
              const cover = track.image_url || track.album?.images?.[0]?.url || '';
              const artistLabel =
                track.artist ||
                track.artists?.map((a) => a.name).join(', ') ||
                'Artista';

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePlayTrack(track, likedTracks)}
                  className={`group flex items-center gap-3 p-2.5 rounded-xl border text-left pressable cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-primary/10 border-primary/40'
                      : 'bg-secondary/30 border-border/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                  }`}
                >
                  <div className="relative size-11 rounded-lg overflow-hidden bg-muted shrink-0">
                    {cover ? (
                      <img src={cover} alt={track.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Disc3 className="size-4 text-muted-foreground" />
                      </div>
                    )}
                    <span className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity">
                      {isCurrent && isPlaying ? (
                        <Pause className="size-3.5 fill-white text-white" />
                      ) : (
                        <Play className="size-3.5 fill-white text-white ml-0.5" />
                      )}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isCurrent && <EqualizerBars playing={isPlaying} />}
                      <p
                        className={`text-sm font-semibold truncate ${
                          isCurrent ? 'text-brand' : 'text-foreground'
                        }`}
                      >
                        {track.name}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{artistLabel}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
