import { useParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, CheckCircle, MessageSquare, Calendar, DollarSign, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ReviewList } from "@/components/reviews/ReviewList";
import { useState } from "react";

export default function EditorProfile() {
  const { id } = useParams<{ id: string }>();
  const { user, profile: currentUserProfile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reviewRefreshTrigger, setReviewRefreshTrigger] = useState(0);

  const { data: editor, isLoading } = useQuery({
    queryKey: ["editor", id],
    queryFn: async () => {
      // Get editor data
      const { data: editorData, error: editorError } = await supabase
        .from("editors")
        .select(`
          id,
          profile_id,
          skills,
          software,
          rating,
          review_count,
          starting_price,
          featured
        `)
        .eq("profile_id", id)
        .maybeSingle();

      if (editorError) throw editorError;

      // Get profile data
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select(`
          id,
          name,
          username,
          avatar_url,
          cover_url,
          verified,
          bio,
          created_at
        `)
        .eq("id", id)
        .maybeSingle();

      if (profileError) throw profileError;

      // Get portfolio
      const { data: portfolioData } = await supabase
        .from("portfolios")
        .select("*")
        .eq("editor_id", id);

      return {
        ...editorData,
        profile: profileData,
        portfolio: portfolioData || [],
      };
    },
    enabled: !!id,
  });

  const approachMutation = useMutation({
    mutationFn: async () => {
      if (!user || !id) throw new Error("Not authenticated");

      const { error } = await supabase.from("notifications").insert({
        receiver_id: id,
        sender_id: user.id,
        type: "approach",
        read: false,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Request sent!",
        description: "The editor has been notified of your interest.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApproach = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to contact editors.",
        variant: "destructive",
      });
      return;
    }
    approachMutation.mutate();
  };

  const handleReviewSubmitted = () => {
    setReviewRefreshTrigger(prev => prev + 1);
    queryClient.invalidateQueries({ queryKey: ["editor", id] });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
      </div>
    );
  }

  if (!editor || !editor.profile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-6 text-center">
            <h1 className="text-2xl font-bold mb-2">Editor not found</h1>
            <p className="text-muted-foreground">
              This editor profile doesn't exist or has been removed.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const skills = editor.skills?.split(",") || [];
  const software = editor.software || []; // Assuming software is an array from the DB or we parse it if text

  return (
    <div className="min-h-screen bg-background perspective-1000 overflow-x-hidden">
      <Header />
      
      {/* Cover Image */}
      <div className="h-64 w-full relative overflow-hidden">
        {editor.profile.cover_url ? (
          <img 
            src={editor.profile.cover_url} 
            alt="Cover" 
            className="w-full h-full object-cover animate-in fade-in duration-700"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-secondary/50 to-background" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      <main className="pt-0 pb-16 transform-style-3d -mt-20 relative z-10">
        <div className="container mx-auto px-6">
          {/* Profile Header */}
          <div className="glass-glow rounded-2xl p-8 mb-8 transform-style-3d hover:rotate-x-1 transition-transform duration-500 animate-in slide-in-from-bottom-10 fade-in duration-700">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Avatar */}
              <div className="relative transform-style-3d group" style={{ transform: 'translateZ(20px)' }}>
                <div className="h-32 w-32 rounded-2xl bg-secondary overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)] border-2 border-white/10 group-hover:border-white/30 transition-all">
                  {editor.profile.avatar_url ? (
                    <img
                      src={editor.profile.avatar_url}
                      alt={editor.profile.name || "Editor"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-4xl font-semibold text-muted-foreground">
                      {editor.profile.name?.[0] || "E"}
                    </div>
                  )}
                </div>
                {editor.profile.verified && (
                  <div className="absolute -bottom-1 -right-1 rounded-full bg-blue-500 p-1.5 shadow-[0_0_15px_rgba(59,130,246,0.6)] animate-pulse" style={{ transform: 'translateZ(30px)' }}>
                    <div className="bg-white rounded-full p-0.5">
                       <CheckCircle className="h-4 w-4 text-blue-600 fill-blue-100" />
                    </div>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                      {editor.profile.name}
                      {editor.featured && (
                        <Badge variant="secondary">Featured</Badge>
                      )}
                    </h1>
                    <p className="text-muted-foreground">
                      @{editor.profile.username}
                    </p>
                  </div>

                  <Button
                    variant="hero"
                    size="lg"
                    onClick={handleApproach}
                    disabled={approachMutation.isPending || user?.id === id}
                  >
                    {approachMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <MessageSquare className="h-4 w-4 mr-2" />
                    )}
                    Contact Editor
                  </Button>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 mt-6">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{editor.rating?.toFixed(1) || "New"}</span>
                    <span className="text-muted-foreground">({editor.review_count || 0} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                    <span className="font-semibold">${editor.starting_price || 50}</span>
                    <span className="text-muted-foreground">starting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      Member since {new Date(editor.profile.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>

                {/* Bio */}
                {editor.profile.bio && (
                  <p className="mt-6 text-secondary-foreground">{editor.profile.bio}</p>
                )}

                {/* Skills & Software */}
                <div className="flex flex-col gap-4 mt-6">
                  {/* Skills */}
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, i) => (
                        <Badge key={i} variant="outline" className="text-sm bg-white/5 hover:bg-white/10 transition-colors">
                          {skill.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Software */}
                  {software.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Software</h3>
                      <div className="flex flex-wrap gap-2">
                        {software.map((sw: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-200 text-sm hover:scale-105 transition-transform">
                            {/* Simple generic icon for software, could be dynamic based on name */}
                            <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_5px_rgba(96,165,250,0.8)]" />
                            {sw.trim()}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Portfolio */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Portfolio</h2>
            {editor.portfolio.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {editor.portfolio.map((item: { id: string; title: string; media_url: string | null; description: string | null }) => (
                  <div key={item.id} className="glass rounded-xl overflow-hidden group">
                    <div className="aspect-video bg-secondary">
                      {item.media_url && (
                        <img
                          src={item.media_url}
                          alt={item.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 glass rounded-xl">
                <p className="text-muted-foreground">No portfolio items yet</p>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Reviews & Ratings</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Review List */}
              <div className="lg:col-span-2">
                <ReviewList editorId={editor.id} refreshTrigger={reviewRefreshTrigger} />
              </div>
              
              {/* Review Form - Only if logged in and not self */}
              <div>
                {user && user.id !== id && (
                  <div className="sticky top-24">
                    <ReviewForm editorId={editor.id} onReviewSubmitted={handleReviewSubmitted} />
                  </div>
                )}
                {!user && (
                   <div className="glass p-6 rounded-xl border border-white/10 text-center">
                     <p className="text-muted-foreground mb-4">Sign in to leave a review</p>
                     <Button variant="outline" onClick={() => window.location.href = '/login'}>
                       Sign In
                     </Button>
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
