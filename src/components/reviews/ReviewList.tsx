
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "./StarRating";
import { formatDistanceToNow } from "date-fns";

interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer: {
    name: string | null;
    avatar_url: string | null;
  };
}

interface ReviewListProps {
  editorId: string;
  refreshTrigger?: number;
}

export function ReviewList({ editorId, refreshTrigger }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select(`
          id,
          rating,
          comment,
          created_at,
          reviewer:profiles!reviewer_id (
            name,
            avatar_url
          )
        `)
        .eq("editor_id", editorId)
        .order("created_at", { ascending: false });

      if (!error && data) {
        // Transform the data to match the interface
        const transformedReviews = data.map((item: any) => ({
          id: item.id,
          rating: item.rating,
          comment: item.comment,
          created_at: item.created_at,
          reviewer: {
            name: item.reviewer?.name || "Anonymous",
            avatar_url: item.reviewer?.avatar_url
          }
        }));
        setReviews(transformedReviews);
      }
      setLoading(false);
    };

    fetchReviews();
  }, [editorId, refreshTrigger]);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading reviews...</div>;
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 glass rounded-xl border border-white/5">
        <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="glass-card p-6 rounded-xl border border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-start gap-4">
            <Avatar className="h-10 w-10 border border-white/10">
              <AvatarImage src={review.reviewer.avatar_url || ""} />
              <AvatarFallback className="bg-secondary text-white">
                {review.reviewer.name?.[0]?.toUpperCase() || "A"}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-white">{review.reviewer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                  </p>
                </div>
                <StarRating rating={review.rating} size={16} />
              </div>
              
              <p className="text-sm text-gray-300 leading-relaxed">
                {review.comment}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
