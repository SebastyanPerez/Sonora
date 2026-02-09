import { Home, Search, Library, User } from 'lucide-react';
import { Button } from './ui/button';

interface MobileNavProps {
    currentView: string;
    onNavigate: (view: string) => void;
}

export function MobileNav({ currentView, onNavigate }: MobileNavProps) {
    const navItems = [
        { id: 'home', icon: Home, label: 'Inicio' },
        { id: 'search', icon: Search, label: 'Buscar' },
        { id: 'library', icon: Library, label: 'Biblio' },
        { id: 'profile', icon: User, label: 'Perfil' },
    ];

    return (
        <div className="md:hidden fixed bottom-20 left-4 right-4 z-50">
            <nav className="glass-panel-prowler rounded-2xl flex justify-around items-center h-16 px-2 border border-purple-500/30 shadow-[0_5px_20px_rgba(0,0,0,0.5)] relative overflow-hidden backdrop-blur-xl bg-black/80">
                {/* Neon line at bottom */}
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-prowler-pink to-transparent opacity-50" />

                {navItems.map((item) => {
                    const isActive = currentView === item.id;
                    const Icon = item.icon;
                    return (
                        <Button
                            key={item.id}
                            variant="ghost"
                            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 rounded-xl transition-all duration-300 relative group overflow-hidden ${isActive ? 'text-prowler-pink' : 'text-zinc-400 hover:text-white'
                                }`}
                            onClick={() => onNavigate(item.id)}
                        >
                            <div className={`relative p-1 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                                <Icon className={`w-5 h-5 ${isActive ? 'drop-shadow-[0_0_8px_rgba(217,70,239,0.8)]' : ''}`} />
                                {isActive && (
                                    <div className="absolute inset-0 bg-prowler-pink/20 blur-xl rounded-full" />
                                )}
                            </div>

                            <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-white' : ''}`}>
                                {item.label}
                            </span>

                            {isActive && (
                                <div className="absolute top-0 w-8 h-[2px] bg-prowler-pink shadow-[0_0_10px_#d946ef]" />
                            )}
                        </Button>
                    );
                })}
            </nav>
        </div>
    );
}
