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
                <Button variant="ghost" className="relative h-10 w-10 rounded-full group">
                    <div className="absolute inset-0 bg-purple-500/50 rounded-full blur group-hover:blur-md transition-all duration-300" />
                    <Avatar className="h-10 w-10 border-2 border-black relative z-10 transition-transform group-hover:scale-105">
                        <AvatarImage src={user.user_metadata?.avatar_url} alt="User" />
                        <AvatarFallback className="bg-purple-900/80 text-prowler-pink font-bold border border-purple-500/50">
                            {initial}
                        </AvatarFallback>
                    </Avatar>
                    {/* Status Dot */}
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-black rounded-full z-20 shadow-[0_0_5px_#22c55e]" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-64 glass-panel-prowler text-white border-0 shadow-[0_0_50px_rgba(0,0,0,0.8)] p-0 overflow-hidden mt-2"
                align="end"
                forceMount
            >
                {/* Decorative Top Line */}
                <div className="h-1 w-full bg-gradient-to-r from-purple-800 via-prowler-pink to-purple-800" />

                <DropdownMenuLabel className="font-normal bg-black/40 p-4">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-black italic uppercase tracking-wider text-white">{">>"} CURRENT_USER</p>
                        <p className="text-xs leading-none text-purple-300 font-mono">
                            {user.email}
                        </p>
                    </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className="bg-purple-500/20 m-0" />

                <div className="p-2 space-y-1">
                    <DropdownMenuItem
                        className="focus:bg-purple-600/20 focus:text-prowler-pink cursor-pointer group rounded-none border border-transparent hover:border-purple-500/30 transition-all font-mono text-xs uppercase tracking-wide py-3"
                        onClick={() => onNavigate?.('profile')}
                    >
                        <User className="mr-3 h-4 w-4 group-hover:animate-pulse" />
                        <span>// View_Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="focus:bg-purple-600/20 focus:text-prowler-pink cursor-pointer group rounded-none border border-transparent hover:border-purple-500/30 transition-all font-mono text-xs uppercase tracking-wide py-3"
                        onClick={() => onNavigate?.('preferences')}
                    >
                        <Settings className="mr-3 h-4 w-4 group-hover:animate-spin-slow" />
                        <span>// Sys_Config</span>
                    </DropdownMenuItem>
                </div>

                <DropdownMenuSeparator className="bg-purple-500/20 m-0" />

                <div className="p-2">
                    <DropdownMenuItem
                        className="focus:bg-red-900/20 focus:text-red-400 text-red-400/80 cursor-pointer group rounded-none border border-transparent hover:border-red-500/30 transition-all font-mono text-xs uppercase tracking-wide py-3"
                        onClick={() => signOut()}
                    >
                        <LogOut className="mr-3 h-4 w-4" />
                        <span>{">>"} TERMINATE_SESSION</span>
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
