import { useEffect, useState } from 'react';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { MobileNav } from './components/MobileNav';
import { MusicPlayer } from './components/MusicPlayer';
import { PlaylistView } from './components/PlaylistView';
import { PreferencesView } from './components/PreferencesView';
import { ProfileView } from './components/ProfileView';
import { SearchView } from './components/SearchView';
import { Sidebar } from './components/Sidebar';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { UserMenu } from './components/auth/UserMenu';
import { RealityBreach } from './components/effects/RealityBreach';
import { Toaster } from './components/ui/sonner';
import { useAuth } from './contexts/AuthContext';
import { MusicProvider } from './store/musicStore';

export default function App() {
  const { user, isBreaching, triggerBreach } = useAuth();
  const [currentView, setCurrentView] = useState('home');

  useEffect(() => {
    if (!user && (currentView === 'profile' || currentView === 'preferences')) {
      setCurrentView('home');
    }
  }, [user, currentView]);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
  };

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
    if (currentView === 'profile') {
      return <ProfileView />;
    }
    if (currentView === 'preferences') {
      return <PreferencesView />;
    }
    if (currentView.startsWith('playlist:')) {
      const playlistName = currentView.replace('playlist:', '');
      return <PlaylistView playlistName={playlistName} />;
    }
    return <HomeView onNavigate={handleNavigate} />;
  };

  return (
    <MusicProvider>
      <div className="flex h-screen bg-background text-foreground relative overflow-hidden">
        <OnboardingModal />

        {/* Sidebar de escritorio */}
        <div className="hidden md:block h-full">
          <Sidebar currentView={currentView} onNavigate={handleNavigate} />
        </div>

        {/* Columna principal con cabecera fija discreta para evitar solapamientos */}
        <div className="flex-1 flex flex-col min-w-0 h-full">
          <header className="flex items-center justify-end px-4 md:px-8 h-14 border-b border-border/60 bg-background/85 backdrop-blur-md shrink-0 z-20">
            <UserMenu onNavigate={handleNavigate} />
          </header>

          <main className="flex-1 overflow-y-auto pb-40 md:pb-28 scrollbar-thin">
            {renderView()}
          </main>
        </div>

        <MobileNav currentView={currentView} onNavigate={handleNavigate} />
        <MusicPlayer />
        <Toaster position="bottom-right" />

        {isBreaching && <RealityBreach onComplete={() => triggerBreach(false)} />}
      </div>
    </MusicProvider>
  );
}
