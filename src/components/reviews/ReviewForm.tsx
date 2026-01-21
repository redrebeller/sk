
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { StarRating } from "./StarRating";
import { Loader2 } from "lucide-react";

interface ReviewFormProps {
  editorId: string;
  onReviewSubmitted: () => void;
}

export function ReviewForm({ editorId, onReviewSubmitted }: ReviewFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please login to leave a review.",
        variant: "destructive",
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a star rating.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("reviews")
        .insert({
          reviewer_id: user.id,
          editor_id: editorId,
          rating,
          comment,
        });

      if (error) {
        if (error.code === '23505') { // Unique violation
          throw new Error("You have already reviewed this editor.");
        }
        throw error;
      }

      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
      
      setRating(0);
      setComment("");
      onReviewSubmitted();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 glass rounded-xl border border-white/10">
      <h3 className="text-xl font-bold">Write a Review</h3>
      
      <div className="space-y-2">
        <label className="text-sm text-muted-foreground">Rating</label>
        <StarRating 
          rating={rating} 
          onRatingChange={setRating} 
          interactive 
          size={32} 
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm text-muted-foreground">Comment</label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience working with this editor..."
          className="bg-secondary/50 border-white/10 min-h-[100px]"
          required
        />
      </div>

      <Button type="submit" disabled={loading} className="bg-white text-black hover:bg-white/90">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Submit Review
      </Button>
    </form>
  );
}
