import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Star, CheckCircle, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// --- Types ---

interface FeaturedEditor {
  id: string;
  profile_id: string;
  skills: string | null;
  rating: number | null;
  starting_price: number | null;
  profiles: {
    name: string | null;
    username: string | null;
    avatar_url: string | null;
    cover_url: string | null;
    verified: boolean;
  } | null;
}

// --- Components ---

function EditorCard({ editor }: { editor: FeaturedEditor }) {
  const profile = editor.profiles;
  const skills = editor.skills?.split(",").slice(0, 3) || [];
  
  // Fallback values
  const displayName = profile?.name || "Unknown Editor";
  const displayUsername = profile?.username || "user";
  const avatarUrl = profile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}`;
  
  return (
    <div className="glass-card group relative h-full overflow-hidden rounded-xl border border-white/10 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl perspective-1000">
      <div className="relative flex h-full flex-col transform-style-3d transition-transform duration-500 group-hover:rotate-x-2">
        
        {/* Cover Image & Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {profile?.cover_url ? (
            <img 
              src={profile.cover_url} 
              alt="Cover" 
              className="h-full w-full object-cover opacity-20 transition-all duration-700 group-hover:scale-110 group-hover:opacity-30"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-secondary/30 to-background" />
          )}
          {/* Gradient Overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
        </div>

        {/* Card Content */}
        <div className="relative z-10 flex h-full flex-col p-6">
          
          {/* Profile Header */}
          <div className="mb-4 flex items-start gap-4 transform-style-3d">
            {/* Avatar */}
            <div className="relative transform-style-3d" style={{ transform: 'translateZ(20px)' }}>
              <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-white/20 shadow-lg transition-colors group-hover:border-white/50">
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              </div>
              
              {/* Verified Badge */}
              {profile?.verified && (
                <div 
                  className="absolute -bottom-1 -right-1 rounded-full bg-blue-500 p-1 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"
                  title="Verified Editor"
                >
                  <CheckCircle className="h-3 w-3 text-white" />
                </div>
              )}
            </div>

            {/* Name & Rating */}
            <div className="flex-1 min-w-0 transform-style-3d pt-1" style={{ transform: 'translateZ(10px)' }}>
              <h3 className="truncate text-lg font-semibold text-white transition-all group-hover:text-glow">
                {displayName}
              </h3>
              <p className="mb-1 truncate text-sm text-white/60">
                @{displayUsername}
              </p>
              
              <div className="flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-medium text-white">
                  {editor.rating?.toFixed(1) || "5.0"}
                </span>
                <span className="text-xs text-white/40">
                  (24 reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Skills Tags */}
          <div className="mb-4 flex flex-wrap gap-2 transform-style-3d" style={{ transform: 'translateZ(15px)' }}>
            {skills.map((skill) => (
              <Badge 
                key={skill} 
                variant="secondary" 
                className="border-white/10 bg-white/5 text-white/80 transition-all hover:bg-white/10 hover:scale-105"
              >
                {skill.trim()}
              </Badge>
            ))}
          </div>

          {/* Footer: Price & Action */}
          <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-4 transform-style-3d" style={{ transform: 'translateZ(10px)' }}>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
                Starting at
              </p>
              <p className="text-lg font-bold text-white">
                ${editor.starting_price || 50}
              </p>
            </div>
            
            <Button 
              size="sm" 
              asChild 
              className="bg-white text-black shadow-lg transition-all hover:scale-105 hover:bg-white/90 hover:shadow-white/20"
            >
              <Link to={`/editor/${editor.profile_id}`}>
                View Profile
              </Link>
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}

function FeaturedEditorsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="glass rounded-xl p-6 animate-pulse">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-full bg-secondary" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-secondary" />
              <div className="h-3 w-1/2 rounded bg-secondary" />
            </div>
          </div>
          <div className="mt-6 flex gap-2">
            <div className="h-6 w-16 rounded-full bg-secondary" />
            <div className="h-6 w-16 rounded-full bg-secondary" />
          </div>
        </div>
      ))}
    </div>
  );
}

// --- Main Component ---

export function FeaturedEditors() {
  const { data: editors, isLoading } = useQuery({
    queryKey: ["featured-editors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("editors")
        .select(`
          id,
          profile_id,
          skills,
          rating,
          starting_price,
          profiles:profile_id (
            name,
            username,
            avatar_url,
            cover_url,
            verified
          )
        `)
        .eq("featured", true)
        .limit(6);

      if (error) throw error;
      return data as FeaturedEditor[];
    },
  });

  return (
    <section className="relative py-24">
      <div className="container mx-auto px-6">
        
        {/* Section Header */}
        <div className="mb-12 flex items-end justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold md:text-4xl animate-in slide-in-from-left-4 fade-in duration-500">
              Featured Editors
            </h2>
            <p className="max-w-md text-muted-foreground animate-in slide-in-from-left-4 fade-in duration-700 delay-100">
              Handpicked professionals delivering exceptional work for your creative projects.
            </p>
          </div>
          
          <Button variant="ghost" asChild className="hidden gap-2 md:flex group">
            <Link to="/editors">
              View All
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {/* Content Grid */}
        {isLoading ? (
          <FeaturedEditorsSkeleton />
        ) : editors && editors.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {editors.map((editor, idx) => (
              <div 
                key={editor.id} 
                className="animate-in fade-in slide-in-from-bottom-4 duration-700"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <EditorCard editor={editor} />
              </div>
            ))}
          </div>
        ) : (
          <div className="glass flex flex-col items-center justify-center rounded-xl py-16 text-center">
            <p className="text-lg text-muted-foreground">
              No featured editors found at the moment.
            </p>
            <Button variant="link" asChild className="mt-2">
              <Link to="/editors">Browse all editors</Link>
            </Button>
          </div>
        )}

        {/* Mobile View All Button */}
        <div className="mt-8 text-center md:hidden">
          <Button variant="glass" asChild className="w-full sm:w-auto">
            <Link to="/editors">
              View All Editors
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

      </div>
    </section>
  );
}
