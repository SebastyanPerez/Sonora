import { Home, Library, LogIn, Search, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePlayerStore } from '../store/playerStore';
import { LoginModal } from './auth/LoginModal';

interface MobileNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export function MobileNav({ currentView, onNavigate }: MobileNavProps) {
  const hasActiveTrack = usePlayerStore((s) => Boolean(s.currentTrack));
  const { user } = useAuth();

  const navItems = [
    { id: 'home', icon: Home, label: 'Inicio' },
    { id: 'search', icon: Search, label: 'Buscar' },
    { id: 'library', icon: Library, label: 'Biblioteca' },
  ];

  return (
    <div
      className={`md:hidden fixed bottom-3 left-3 right-3 z-40 transition-transform duration-200 ease-[var(--ease-out)] ${
        hasActiveTrack ? '-translate-y-[68px]' : 'translate-y-0'
      }`}
    >
      <nav
        aria-label="Navegación móvil"
        className="surface-panel rounded-2xl flex justify-around items-center h-15 px-1.5 shadow-lg"
      >
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center flex-1 min-h-12 gap-1 rounded-xl pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isActive
                  ? 'bg-primary/15 text-primary font-semibold'
                  : 'text-muted-foreground'
              }`}
            >
              <Icon className="size-5" />
              <span className="text-xs leading-none">{item.label}</span>
            </button>
          );
        })}

        {user ? (
          <button
            type="button"
            aria-current={currentView === 'profile' ? 'page' : undefined}
            onClick={() => onNavigate('profile')}
            className={`flex flex-col items-center justify-center flex-1 min-h-12 gap-1 rounded-xl pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              currentView === 'profile'
                ? 'bg-primary/15 text-primary font-semibold'
                : 'text-muted-foreground'
            }`}
          >
            <User className="size-5" />
            <span className="text-xs leading-none">Perfil</span>
          </button>
        ) : (
          <LoginModal>
            <button
              type="button"
              className="flex flex-col items-center justify-center flex-1 min-h-12 gap-1 rounded-xl pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring text-muted-foreground"
            >
              <LogIn className="size-5" />
              <span className="text-xs leading-none">Entrar</span>
            </button>
          </LoginModal>
        )}
      </nav>
    </div>
  );
}
