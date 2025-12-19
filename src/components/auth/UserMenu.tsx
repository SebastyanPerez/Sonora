import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { LogOut, User, Settings } from 'lucide-react';
import { LoginModal } from './LoginModal';

export function UserMenu({ onNavigate }: { onNavigate?: (view: string) => void }) {
    const { user, signOut } = useAuth();

    if (!user) {
        return (
            <LoginModal>
                <Button variant="ghost" className="text-white hover:text-purple-400">
                    Iniciar Sesión
                </Button>
            </LoginModal>
        );
    }

    // Get first letter of email
    const initial = user.email ? user.email[0].toUpperCase() : 'U';

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8 border border-white/10">
                        <AvatarImage src={user.user_metadata?.avatar_url} alt="User" />
                        <AvatarFallback className="bg-purple-600 text-white font-medium">
                            {initial}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-card border-primary/20 text-white" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Mi Cuenta</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {user.email}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem
                    className="focus:bg-white/10 focus:text-white cursor-pointer group"
                    onClick={() => onNavigate?.('profile')}
                >
                    <User className="mr-2 h-4 w-4 group-hover:text-purple-400 transition-colors" />
                    <span>Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                    className="focus:bg-white/10 focus:text-white cursor-pointer group"
                    onClick={() => onNavigate?.('preferences')}
                >
                    <Settings className="mr-2 h-4 w-4 group-hover:text-purple-400 transition-colors" />
                    <span>Preferencias</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem
                    className="focus:bg-white/10 focus:text-red-400 text-red-300 cursor-pointer"
                    onClick={() => signOut()}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Cerrar Sesión</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
