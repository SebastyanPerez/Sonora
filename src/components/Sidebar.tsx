import { Disc3, Heart, Home, Library, Plus, Search } from 'lucide-react';
import { Button } from './ui/button';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const CURATED_COLLECTIONS = [
  'Mis favoritas',
  'Electrónica',
  'Chill Vibes',
  'Workout Mix',
  'Indie Rock',
];

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const navItems = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'search', label: 'Buscar', icon: Search },
    { id: 'library', label: 'Tu biblioteca', icon: Library },
  ];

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
          const isActive = currentView === item.id;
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

      <div className="h-px bg-sidebar-border mx-4 my-5" />

      {/* Colecciones y Playlists */}
      <div className="flex-1 px-3 overflow-y-auto scrollbar-thin pb-6">
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-xs font-semibold text-muted-foreground">
            Colecciones
          </span>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            aria-label="Crear nueva playlist en Tu biblioteca"
            title="Ir a Tu biblioteca para crear playlist"
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground pressable [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-ring outline-none cursor-pointer"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          variant="ghost"
          aria-current={currentView === 'playlist:Mis favoritas' ? 'page' : undefined}
          className={`w-full justify-start gap-3 h-11 px-3 mb-2 rounded-lg text-sm ${
            currentView === 'playlist:Mis favoritas'
              ? 'bg-sidebar-accent text-sidebar-foreground font-semibold'
              : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/60'
          }`}
          onClick={() => onNavigate('playlist:Mis favoritas')}
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/15 text-primary">
            <Heart className="size-3.5 fill-current" />
          </span>
          <span className="truncate">Tus me gusta</span>
        </Button>

        <div className="space-y-0.5 mt-3">
          {CURATED_COLLECTIONS.map((playlist) => {
            const viewId = `playlist:${playlist}`;
            const isActive = currentView === viewId;
            return (
              <Button
                key={playlist}
                variant="ghost"
                aria-current={isActive ? 'page' : undefined}
                className={`w-full justify-start h-9 px-3 rounded-lg text-sm ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-foreground font-semibold'
                    : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-sidebar-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-sidebar-accent/60'
                }`}
                onClick={() => onNavigate(viewId)}
              >
                <span className="truncate">{playlist}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
