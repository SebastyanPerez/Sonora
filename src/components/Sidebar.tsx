import { Disc3, Heart, Home, Library, ListMusic, Plus, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMusic } from '../store/musicStore';
import { Button } from './ui/button';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const CURATED_COLLECTIONS = [
  'Electrónica',
  'Chill Vibes',
  'Workout Mix',
  'Indie Rock',
];

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { session } = useAuth();
  const { playlists, likedTracks } = useMusic();

  const navItems = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'search', label: 'Buscar', icon: Search },
    { id: 'library', label: 'Tu biblioteca', icon: Library },
  ];

  const isLibraryActive =
    currentView === 'library' || currentView === 'library:create';
  const isFavoritesActive =
    currentView === 'playlist:favorites' ||
    currentView === 'playlist:Mis favoritas';

  return (
    <aside
      aria-label="Navegación principal"
      className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border h-screen flex flex-col z-30 select-none"
    >
      {/* Marca */}
      <div className="px-6 pt-6 pb-5 flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Disc3 className="size-5" />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-lg leading-none tracking-tight text-sidebar-foreground">
            Prowler
          </span>
          <span className="text-xs text-muted-foreground">Reproductor</span>
        </div>
      </div>

      {/* Navegación primaria */}
      <nav aria-label="Secciones" className="px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'library' ? isLibraryActive : currentView === item.id;
          return (
            <Button
              key={item.id}
              variant="ghost"
              aria-current={isActive ? 'page' : undefined}
              className={`w-full justify-start gap-3 h-10 px-3 rounded-lg text-sm ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-foreground font-semibold'
                  : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/60'
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon className={`size-4 ${isActive ? 'text-primary' : ''}`} />
              <span>{item.label}</span>
            </Button>
          );
        })}
      </nav>

      <div className="h-px bg-sidebar-border mx-4 my-4" />

      {/* Favoritos, Mis playlists reales y Colecciones editoriales */}
      <div className="flex-1 px-3 overflow-y-auto scrollbar-thin pb-6 space-y-5">
        <div>
          <Button
            variant="ghost"
            aria-current={isFavoritesActive ? 'page' : undefined}
            className={`w-full justify-between gap-2 h-11 px-3 rounded-lg text-sm ${
              isFavoritesActive
                ? 'bg-sidebar-accent text-sidebar-foreground font-semibold'
                : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/60'
            }`}
            onClick={() => onNavigate('playlist:favorites')}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="flex size-7 items-center justify-center rounded-md bg-primary/15 text-primary shrink-0">
                <Heart className="size-3.5 fill-current" />
              </span>
              <span className="truncate">Tus me gusta</span>
            </span>
            {session && likedTracks.length > 0 && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {likedTracks.length}
              </span>
            )}
          </Button>
        </div>

        {/* Mis playlists reales */}
        <div>
          <div className="flex items-center justify-between px-3 mb-1.5">
            <span className="text-xs font-semibold text-muted-foreground">
              Mis playlists
            </span>
            <button
              type="button"
              onClick={() => onNavigate('library:create')}
              aria-label="Nueva playlist"
              title="Crear nueva playlist"
              className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground pressable [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-ring outline-none cursor-pointer"
            >
              <Plus className="size-4" />
            </button>
          </div>

          {session && playlists.length > 0 ? (
            <div className="space-y-0.5">
              {playlists.map((pl) => {
                const viewId = `playlist-id:${pl.id}`;
                const isActive = currentView === viewId;
                return (
                  <Button
                    key={pl.id}
                    variant="ghost"
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full justify-between gap-2 h-9 px-3 rounded-lg text-sm ${
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-foreground font-semibold'
                        : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/60'
                    }`}
                    onClick={() => onNavigate(viewId)}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <ListMusic className="size-3.5 shrink-0" />
                      <span className="truncate">{pl.name}</span>
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                      {pl.track_count ?? 0}
                    </span>
                  </Button>
                );
              })}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('library:create')}
              className="w-full text-left px-3 py-2 rounded-lg text-xs text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              + Crear nueva playlist
            </button>
          )}
        </div>

        {/* Colecciones editoriales (sin duplicar favoritos) */}
        <div>
          <span className="px-3 mb-1.5 block text-xs font-semibold text-muted-foreground">
            Explorar mezclas
          </span>
          <div className="space-y-0.5">
            {CURATED_COLLECTIONS.map((collection) => {
              const viewId = `playlist:${collection}`;
              const isActive = currentView === viewId;
              return (
                <Button
                  key={collection}
                  variant="ghost"
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full justify-start h-9 px-3 rounded-lg text-sm ${
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-foreground font-semibold'
                      : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/60'
                  }`}
                  onClick={() => onNavigate(viewId)}
                >
                  <span className="truncate">{collection}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
