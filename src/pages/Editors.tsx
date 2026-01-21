import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Star, CheckCircle, ArrowRight, Filter } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

interface Editor {
  id: string;
  profile_id: string;
  skills: string | null;
  rating: number | null;
  starting_price: number | null;
  featured: boolean;
  profiles: {
    name: string | null;
    username: string | null;
    avatar_url: string | null;
    verified: boolean;
    bio: string | null;
  } | null;
}

export default function Editors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [priceFilter, setPriceFilter] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");

  const { data: editors, isLoading } = useQuery({
    queryKey: ["editors", searchQuery, priceFilter, ratingFilter],
    queryFn: async () => {
      let query = supabase
        .from("editors")
        .select(`
          id,
          profile_id,
          skills,
          rating,
          starting_price,
          featured,
          profiles (
            name,
            username,
            avatar_url,
            verified,
            bio
          )
        `)
        .order("featured", { ascending: false })
        .order("rating", { ascending: false });

      // Apply price filter
      if (priceFilter === "under50") {
        query = query.lt("starting_price", 50);
      } else if (priceFilter === "50to100") {
        query = query.gte("starting_price", 50).lte("starting_price", 100);
      } else if (priceFilter === "over100") {
        query = query.gt("starting_price", 100);
      }

      // Apply rating filter
      if (ratingFilter === "4plus") {
        query = query.gte("rating", 4);
      } else if (ratingFilter === "4.5plus") {
        query = query.gte("rating", 4.5);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Client-side search filter
      let results = data as Editor[];
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        results = results.filter(
          (editor) =>
            editor.profiles?.name?.toLowerCase().includes(search) ||
            editor.skills?.toLowerCase().includes(search) ||
            editor.profiles?.bio?.toLowerCase().includes(search)
        );
      }

      return results;
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(searchQuery ? { search: searchQuery } : {});
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Find Editors</h1>
            <p className="text-muted-foreground">
              Browse our marketplace of talented creative professionals
            </p>
          </div>

          {/* Search & Filters */}
          <div className="glass rounded-xl p-4 mb-8">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by name, skill, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex gap-3">
                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="under50">Under $50</SelectItem>
                    <SelectItem value="50to100">$50 - $100</SelectItem>
                    <SelectItem value="over100">$100+</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="4plus">4+ Stars</SelectItem>
                    <SelectItem value="4.5plus">4.5+ Stars</SelectItem>
                  </SelectContent>
                </Select>

                <Button type="submit" variant="hero">
                  <Filter className="h-4 w-4 mr-2" />
                  Apply
                </Button>
              </div>
            </form>
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="glass rounded-xl p-6 animate-pulse">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-16 rounded-full bg-secondary" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-secondary rounded w-3/4" />
                      <div className="h-3 bg-secondary rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : editors && editors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {editors.map((editor) => {
                const skills = editor.skills?.split(",").slice(0, 3) || [];
                return (
                  <div key={editor.id} className="glass-glow rounded-xl p-6 tilt-card group">
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        <div className="h-16 w-16 rounded-full bg-secondary overflow-hidden">
                          {editor.profiles?.avatar_url ? (
                            <img
                              src={editor.profiles.avatar_url}
                              alt={editor.profiles.name || "Editor"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-xl font-semibold text-muted-foreground">
                              {editor.profiles?.name?.[0] || "E"}
                            </div>
                          )}
                        </div>
                        {editor.profiles?.verified && (
                          <div className="absolute -bottom-1 -right-1 verified-badge rounded-full bg-accent p-1">
                            <CheckCircle className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold truncate">
                            {editor.profiles?.name || "Editor"}
                          </h3>
                          {editor.featured && (
                            <Badge variant="secondary" className="text-xs">Featured</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          @{editor.profiles?.username || "username"}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-medium">
                            {editor.rating?.toFixed(1) || "5.0"}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Starting at</p>
                        <p className="font-semibold">${editor.starting_price || 50}</p>
                      </div>
                    </div>

                    {editor.profiles?.bio && (
                      <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                        {editor.profiles.bio}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 mt-4">
                      {skills.map((skill, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {skill.trim()}
                        </Badge>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-border/50">
                      <Link
                        to={`/editor/${editor.profile_id}`}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group-hover:gap-2"
                      >
                        View Profile
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 glass rounded-xl">
              <p className="text-xl font-medium mb-2">No editors found</p>
              <p className="text-muted-foreground">
                Try adjusting your search or filters
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
