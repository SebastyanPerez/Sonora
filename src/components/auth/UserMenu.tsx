import { LogOut, Settings, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { LoginModal } from './LoginModal';

export function UserMenu({ onNavigate }: { onNavigate?: (view: string) => void }) {
  const { user, signOut } = useAuth();

  if (!user) {
    return (
      <LoginModal>
        <Button size="sm" className="font-semibold">
          Iniciar sesión
        </Button>
      </LoginModal>
    );
  }

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email.split('@')[0];
  const initial = displayName ? displayName[0].toUpperCase() : 'U';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menú de cuenta"
          className="inline-flex items-center gap-2.5 rounded-full p-1 pr-3 bg-secondary/70 border border-border pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary"
        >
          <Avatar className="size-8 border border-border">
            <AvatarImage src={user.user_metadata?.avatar_url} alt={displayName} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
              {initial}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-foreground max-w-[130px] truncate hidden sm:inline">
            {displayName}
          </span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-60 bg-popover text-popover-foreground border border-border rounded-xl shadow-lg p-1.5"
        align="end"
      >
        <DropdownMenuLabel className="px-2.5 py-2">
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="rounded-lg px-2.5 py-2 text-sm cursor-pointer gap-2.5"
          onClick={() => onNavigate?.('profile')}
        >
          <User className="size-4" />
          <span>Mi perfil</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="rounded-lg px-2.5 py-2 text-sm cursor-pointer gap-2.5"
          onClick={() => onNavigate?.('preferences')}
        >
          <Settings className="size-4" />
          <span>Preferencias</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          className="rounded-lg px-2.5 py-2 text-sm cursor-pointer gap-2.5"
          onClick={() => signOut()}
        >
          <LogOut className="size-4" />
          <span>Cerrar sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
