import { Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { MobileNav } from './components/MobileNav';
import { MusicPlayer } from './components/MusicPlayer';
import { NowPlayingPanel } from './components/NowPlayingPanel';
import { PlaylistView } from './components/PlaylistView';
import { PreferencesView } from './components/PreferencesView';
import { ProfileView } from './components/ProfileView';
import { QuickSearchCommand } from './components/QuickSearchCommand';
import { SearchView } from './components/SearchView';
import { Sidebar } from './components/Sidebar';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { UserMenu } from './components/auth/UserMenu';
import { RealityBreach } from './components/effects/RealityBreach';
import { Toaster } from './components/ui/sonner';
import { useAuth } from './contexts/AuthContext';
import { MusicProvider, usePlayerStore } from './store/musicStore';

function readViewFromHash(): string {
  if (typeof window === 'undefined') return 'home';
  const raw = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();
  return raw || 'home';
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

function AppShell() {
  const { user, isLoading: authLoading, isBreaching, triggerBreach } = useAuth();
  const hasActiveTrack = usePlayerStore((s) => Boolean(s.currentTrack));
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleMute = usePlayerStore((s) => s.toggleMute);

  const [currentView, setCurrentView] = useState<string>(readViewFromHash);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const handleNavigate = useCallback((view: string) => {
    setCurrentView(view);
    const nextHash = `#${encodeURIComponent(view)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentView(readViewFromHash());
      if (mainRef.current) {
        mainRef.current.scrollTop = 0;
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (
      !authLoading &&
      !user &&
      (currentView === 'profile' || currentView === 'preferences')
    ) {
      handleNavigate('home');
    }
  }, [authLoading, user, currentView, handleNavigate]);

  // Atajos globales de teclado (Ctrl+K, /, Espacio, M) — 0ms sin animación de apertura
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((prev) => !prev);
        return;
      }

      if (isEditableElement(e.target)) return;

      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setQuickSearchOpen(true);
        return;
      }

      if (
        e.code === 'Space' &&
        hasActiveTrack &&
        !(e.target instanceof HTMLButtonElement) &&
        !(e.target instanceof HTMLAnchorElement)
      ) {
        e.preventDefault();
        togglePlay();
        return;
      }

      if (
        (e.key === 'm' || e.key === 'M') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        hasActiveTrack
      ) {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasActiveTrack, togglePlay, toggleMute]);

  const renderView = () => {
    if (currentView === 'home') {
      return <HomeView onNavigate={handleNavigate} />;
    }
    if (currentView === 'search') {
      return <SearchView />;
    }
    if (currentView === 'library') {
      return <LibraryView onNavigate={handleNavigate} />;
    }
    if (currentView === 'library:create') {
      return <LibraryView onNavigate={handleNavigate} initialCreating />;
    }
    if (currentView === 'profile') {
      return <ProfileView onNavigate={handleNavigate} />;
    }
    if (currentView === 'preferences') {
      return <PreferencesView />;
    }
    if (currentView.startsWith('playlist-id:')) {
      const playlistId = currentView.replace('playlist-id:', '');
      return (
        <PlaylistView playlistId={playlistId} onNavigate={handleNavigate} />
      );
    }
    if (currentView.startsWith('playlist:')) {
      const playlistName = currentView.replace('playlist:', '');
      return (
        <PlaylistView playlistName={playlistName} onNavigate={handleNavigate} />
      );
    }
    return <HomeView onNavigate={handleNavigate} />;
  };

  return (
    <div className="flex h-screen bg-background text-foreground relative overflow-hidden">
      <OnboardingModal />
      <QuickSearchCommand
        open={quickSearchOpen}
        onOpenChange={setQuickSearchOpen}
        onNavigate={handleNavigate}
      />

      {/* Sidebar de escritorio */}
      <div className="hidden md:block h-full">
        <Sidebar currentView={currentView} onNavigate={handleNavigate} />
      </div>

      {/* Columna principal con buscador rápido en cabecera */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <header className="flex items-center justify-between gap-3 px-4 md:px-8 h-14 border-b border-border/60 bg-background/85 backdrop-blur-md shrink-0 z-20">
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            aria-label="Abrir búsqueda rápida (Ctrl+K)"
            className="inline-flex items-center justify-between gap-3 h-9 px-3 rounded-lg border border-border bg-card/80 text-xs text-muted-foreground w-full max-w-xs pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" />
              <span className="truncate">Buscar canciones o saltar...</span>
            </span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground shrink-0">
              Ctrl K
            </kbd>
          </button>

          <UserMenu onNavigate={handleNavigate} />
        </header>

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto pb-44 md:pb-28 scrollbar-thin"
        >
          {renderView()}
        </main>
      </div>

      {/* Panel derecho de reproducción y cola en pantallas anchas */}
      <NowPlayingPanel onNavigate={handleNavigate} />

      <MobileNav currentView={currentView} onNavigate={handleNavigate} />
      <MusicPlayer />
      {/* top-center evita tapar el reproductor inferior y MobileNav en pantallas de 390px */}
      <Toaster position="top-center" />

      {isBreaching && (
        <RealityBreach onComplete={() => triggerBreach(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <AppShell />
    </MusicProvider>
  );
}
