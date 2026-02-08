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
    <div className="w-64 glass-panel-prowler border-r border-purple-500/30 h-screen flex flex-col z-40 relative overflow-hidden">
      {/* Background Aura */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 blur-[100px] pointer-events-none" />

      {/* Logo */}
      <div className="p-8 flex items-center gap-3 relative z-10">
        <div className="relative group">
          <Music2 className="w-9 h-9 text-purple-500 group-hover:animate-glitch-subtle transition-prowler group-hover:scale-110 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
        </div>
        <span className="text-white font-black text-xl tracking-tighter glow-text-prowler uppercase italic">MusicApp</span>
      </div>

      {/* Main Navigation */}
      <nav className="px-4 space-y-3 relative z-10">
        <Button
          variant="ghost"
          className={`w-full justify-start gap-4 transition-prowler h-12 relative overflow-hidden group ${currentView === 'home'
              ? 'text-white bg-purple-600/20 border-l-2 border-purple-500 glow-prowler'
              : 'text-zinc-500 hover:text-white hover:bg-white/5'
            }`}
          onClick={() => onNavigate('home')}
        >
          <Home className={`w-5 h-5 ${currentView === 'home' ? 'text-purple-400' : ''}`} />
          <span className="font-bold tracking-tight uppercase text-xs">Inicio</span>
          {currentView === 'home' && <div className="absolute right-0 w-1 h-full bg-purple-500 blur-[2px]" />}
        </Button>
        <Button
          variant="ghost"
          className={`w-full justify-start gap-4 transition-prowler h-12 relative overflow-hidden group ${currentView === 'search'
              ? 'text-white bg-purple-600/20 border-l-2 border-purple-500 glow-prowler'
              : 'text-zinc-500 hover:text-white hover:bg-white/5'
            }`}
          onClick={() => onNavigate('search')}
        >
          <Search className={`w-5 h-5 ${currentView === 'search' ? 'text-purple-400' : ''}`} />
          <span className="font-bold tracking-tight uppercase text-xs">Buscar</span>
          {currentView === 'search' && <div className="absolute right-0 w-1 h-full bg-purple-500 blur-[2px]" />}
        </Button>
        <Button
          variant="ghost"
          className={`w-full justify-start gap-4 transition-prowler h-12 relative overflow-hidden group ${currentView === 'library'
              ? 'text-white bg-purple-600/20 border-l-2 border-purple-500 glow-prowler'
              : 'text-zinc-500 hover:text-white hover:bg-white/5'
            }`}
          onClick={() => onNavigate('library')}
        >
          <Library className={`w-5 h-5 ${currentView === 'library' ? 'text-purple-400' : ''}`} />
          <span className="font-bold tracking-tight uppercase text-xs">Tu biblioteca</span>
          {currentView === 'library' && <div className="absolute right-0 w-1 h-full bg-purple-500 blur-[2px]" />}
        </Button>
      </nav>

      <div className="h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent mx-6 my-8" />

      {/* Playlists */}
      <div className="flex-1 px-4 overflow-y-auto scrollbar-hide relative z-10">
        <div className="flex items-center justify-between mb-6 px-2">
          <Button variant="ghost" className="text-zinc-500 hover:text-purple-400 px-0 gap-3 transition-prowler group">
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">New Archive</span>
          </Button>
        </div>

        <Button
          variant="ghost"
          className={`w-full justify-start gap-4 mb-4 transition-prowler h-14 group ${currentView === 'playlist:Canciones que te gustan'
              ? 'text-white bg-purple-900/30'
              : 'text-zinc-500 hover:text-white hover:bg-white/5'
            }`}
          onClick={() => onNavigate('playlist:Canciones que te gustan')}
        >
          <div className="bg-gradient-to-br from-purple-800 to-black p-2 rounded-lg border border-purple-500/30 glow-prowler group-hover:scale-110 transition-prowler">
            <Heart className="w-5 h-5 text-purple-500 fill-current" />
          </div>
          <span className="font-bold text-xs uppercase tracking-tight">Vibes Collection</span>
        </Button>

        <div className="space-y-1 mt-6">
          <span className="text-[9px] font-black text-purple-500/50 uppercase tracking-[0.3em] px-3 mb-4 block">Playlists</span>
          {playlists.map((playlist, index) => (
            <Button
              key={index}
              variant="ghost"
              className={`w-full justify-start px-3 py-3 text-[11px] font-bold uppercase tracking-wide transition-prowler border-l-2 border-transparent ${currentView === `playlist:${playlist}`
                  ? 'text-purple-400 bg-purple-500/10 border-purple-500'
                  : 'text-zinc-500 hover:text-white hover:bg-white/5'
                }`}
              onClick={() => onNavigate(`playlist:${playlist}`)}
            >
              {playlist}
            </Button>
          ))}
        </div>
      </div>

      {/* Bottom Glow */}
      <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-purple-600/5 blur-[60px] pointer-events-none" />
    </div>
  );
}
