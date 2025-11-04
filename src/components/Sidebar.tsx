import { Home, Search, Library, Plus, Heart, Music2 } from 'lucide-react';
import { Button } from './ui/button';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const playlists = [
    'Mis favoritas',
    'Electrónica',
    'Chill Vibes',
    'Workout Mix',
    'Indie Rock'
  ];

  return (
    <div className="w-64 bg-black border-r border-primary/20 h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 flex items-center gap-2">
        <Music2 className="w-8 h-8 text-primary" />
        <span className="text-white">MusicApp</span>
      </div>

      {/* Main Navigation */}
      <nav className="px-3 space-y-1">
        <Button 
          variant="ghost" 
          className={`w-full justify-start gap-3 ${
            currentView === 'home' 
              ? 'text-white bg-primary/20' 
              : 'text-muted-foreground hover:text-white hover:bg-primary/20'
          }`}
          onClick={() => onNavigate('home')}
        >
          <Home className="w-5 h-5" />
          Inicio
        </Button>
        <Button 
          variant="ghost" 
          className={`w-full justify-start gap-3 ${
            currentView === 'search' 
              ? 'text-white bg-primary/20' 
              : 'text-muted-foreground hover:text-white hover:bg-primary/20'
          }`}
          onClick={() => onNavigate('search')}
        >
          <Search className="w-5 h-5" />
          Buscar
        </Button>
        <Button 
          variant="ghost" 
          className={`w-full justify-start gap-3 ${
            currentView === 'library' 
              ? 'text-white bg-primary/20' 
              : 'text-muted-foreground hover:text-white hover:bg-primary/20'
          }`}
          onClick={() => onNavigate('library')}
        >
          <Library className="w-5 h-5" />
          Tu biblioteca
        </Button>
      </nav>

      <div className="h-px bg-primary/20 mx-3 my-4" />

      {/* Playlists */}
      <div className="flex-1 px-3 overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <Button variant="ghost" className="text-muted-foreground hover:text-white px-0">
            <Plus className="w-5 h-5 mr-2" />
            Crear playlist
          </Button>
        </div>
        <Button 
          variant="ghost" 
          className={`w-full justify-start gap-3 mb-2 ${
            currentView === 'playlist:Canciones que te gustan' 
              ? 'text-white bg-primary/20' 
              : 'text-muted-foreground hover:text-white hover:bg-primary/20'
          }`}
          onClick={() => onNavigate('playlist:Canciones que te gustan')}
        >
          <Heart className="w-5 h-5 text-primary fill-primary" />
          Canciones que te gustan
        </Button>
        {playlists.map((playlist, index) => (
          <Button 
            key={index} 
            variant="ghost" 
            className={`w-full justify-start ${
              currentView === `playlist:${playlist}` 
                ? 'text-white bg-primary/20' 
                : 'text-muted-foreground hover:text-white hover:bg-primary/20'
            }`}
            onClick={() => onNavigate(`playlist:${playlist}`)}
          >
            {playlist}
          </Button>
        ))}
      </div>
    </div>
  );
}
