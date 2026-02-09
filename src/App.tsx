import { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Sidebar } from './components/Sidebar';
import { MusicPlayer } from './components/MusicPlayer';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { LibraryView } from './components/LibraryView';
import { PlaylistView } from './components/PlaylistView';
import { MobileNav } from './components/MobileNav'; // Import New Component

import { MusicProvider } from './store/musicStore';

import { UserMenu } from './components/auth/UserMenu';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { ProfileView } from './components/ProfileView';
import { PreferencesView } from './components/PreferencesView';

import { RealityBreach } from './components/effects/RealityBreach';

export default function App() {
  const { user, isBreaching, triggerBreach } = useAuth();
  const [currentView, setCurrentView] = useState('home');
  // Removed mobileMenuOpen state as it is no longer needed

  // Redirect to home if logged out while on protected view
  useEffect(() => {
    if (!user && (currentView === 'profile' || currentView === 'preferences' || currentView === 'library')) {
      setCurrentView('home');
    }
  }, [user, currentView]);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
  };

  const renderView = () => {
    if (currentView === 'home') {
      return <HomeView />;
    } else if (currentView === 'search') {
      return <SearchView />;
    } else if (currentView === 'library') {
      return <LibraryView />;
    } else if (currentView === 'profile') {
      return <ProfileView />;
    } else if (currentView === 'preferences') {
      return <PreferencesView />;
    } else if (currentView.startsWith('playlist:')) {
      const playlistName = currentView.replace('playlist:', '');
      return <PlaylistView playlistName={playlistName} />;
    }
    return <HomeView />;
  };

  return (
    <MusicProvider>
      <div className="flex h-screen bg-background text-foreground relative overflow-hidden">
        <OnboardingModal />

        {/* Desktop Sidebar - Hidden on Mobile */}
        <div className="hidden md:block h-full">
          <Sidebar currentView={currentView} onNavigate={handleNavigate} />
        </div>

        {/* User Menu - Absolute positioning */}
        <div className="absolute top-4 right-4 z-50">
          <UserMenu onNavigate={handleNavigate} />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto pb-40 md:pb-24 scrollbar-hide">
          {renderView()}
        </main>

        {/* Mobile Navigation Dock */}
        <MobileNav currentView={currentView} onNavigate={handleNavigate} />

        {/* Music Player (Fixed Bottom) */}
        <MusicPlayer />

        {/* Effects */}
        {isBreaching && <RealityBreach onComplete={() => triggerBreach(false)} />}
      </div>
    </MusicProvider>
  );
}
