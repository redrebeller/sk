
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: number;
  className?: string;
  onRatingChange?: (rating: number) => void;
  interactive?: boolean;
}

export function StarRating({
  rating,
  maxRating = 5,
  size = 20,
  className,
  onRatingChange,
  interactive = false,
}: StarRatingProps) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: maxRating }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={cn(
            "transition-all duration-200",
            i < rating
              ? "fill-white text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
              : "fill-transparent text-white/20",
            interactive && "cursor-pointer hover:scale-110 hover:text-white"
          )}
          onClick={() => interactive && onRatingChange?.(i + 1)}
        />
      ))}
    </div>
  );
}
