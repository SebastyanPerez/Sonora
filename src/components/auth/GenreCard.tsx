import { cn } from '../ui/utils';
import { Check } from 'lucide-react';

interface GenreCardProps {
    id: string;
    name: string;
    color: string;
    selected: boolean;
    onClick: () => void;
}

export function GenreCard({ name, color, selected, onClick }: GenreCardProps) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "relative h-24 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 group",
                "hover:scale-105 active:scale-95",
                selected ? "ring-2 ring-white ring-offset-2 ring-offset-black scale-105" : "opacity-80 hover:opacity-100"
            )}
        >
            <div className={cn("absolute inset-0 bg-gradient-to-br", color)}></div>
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>

            <div className="absolute inset-0 flex items-center justify-center p-2 text-center">
                <span className="text-white font-bold text-lg drop-shadow-md">{name}</span>
            </div>

            {selected && (
                <div className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-lg">
                    <Check className="w-3 h-3 text-purple-600" strokeWidth={4} />
                </div>
            )}
        </div>
    );
}
