import { Check } from 'lucide-react';
import { cn } from '../ui/utils';

interface GenreCardProps {
  id: string;
  name: string;
  accentClass: string;
  selected: boolean;
  onClick: () => void;
}

export function GenreCard({ name, accentClass, selected, onClick }: GenreCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'relative flex h-20 w-full items-center justify-between rounded-xl border px-4 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected
          ? 'border-primary bg-primary/12 text-foreground shadow-xs'
          : 'border-border bg-secondary/50 text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className={cn('size-2.5 rounded-full shrink-0', accentClass)} />
        <span className="font-semibold text-sm truncate">{name}</span>
      </div>

      <span
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
          selected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-background/60 text-transparent'
        )}
      >
        <Check className="size-3" strokeWidth={3} />
      </span>
    </button>
  );
}
