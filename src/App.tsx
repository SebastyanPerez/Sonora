import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MusicPlayer } from './components/MusicPlayer';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { LibraryView } from './components/LibraryView';
import { PlaylistView } from './components/PlaylistView';
import { Menu } from 'lucide-react';
import { Button } from './components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/sheet';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  const renderView = () => {
    if (currentView === 'home') {
      return <HomeView />;
    } else if (currentView === 'search') {
      return <SearchView />;
    } else if (currentView === 'library') {
      return <LibraryView />;
    } else if (currentView.startsWith('playlist:')) {
      const playlistName = currentView.replace('playlist:', '');
      return <PlaylistView playlistName={playlistName} />;
    }
    return <HomeView />;
  };

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar currentView={currentView} onNavigate={handleNavigate} />
      </div>

      {/* Mobile Menu Button */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="fixed top-4 left-4 z-50 md:hidden bg-card/80 backdrop-blur"
          >
            <Menu className="w-6 h-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64 bg-black border-primary/20">
          <Sidebar currentView={currentView} onNavigate={handleNavigate} />
        </SheetContent>
      </Sheet>
      
      <main className="flex-1 overflow-y-auto pb-28 md:pb-24">
        {renderView()}
      </main>

      <MusicPlayer />
    </div>
  );
}
