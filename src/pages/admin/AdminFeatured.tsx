import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Star, Loader2 } from "lucide-react";

interface EditorWithProfile {
  id: string;
  profile_id: string;
  skills: string | null;
  rating: number | null;
  starting_price: number | null;
  featured: boolean;
  profiles: {
    name: string | null;
    username: string | null;
    verified: boolean;
  } | null;
}

export default function AdminFeatured() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: editors, isLoading } = useQuery({
    queryKey: ["admin-editors"],
    queryFn: async () => {
      const { data, error } = await supabase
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
            verified
          )
        `)
        .order("featured", { ascending: false })
        .order("rating", { ascending: false });

      if (error) throw error;
      return data as EditorWithProfile[];
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ editorId, featured }: { editorId: string; featured: boolean }) => {
      const { error } = await supabase
        .from("editors")
        .update({ featured })
        .eq("id", editorId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-editors"] });
      queryClient.invalidateQueries({ queryKey: ["featured-editors"] });
      toast({
        title: "Editor updated",
        description: "Featured status has been changed.",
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

  const featuredCount = editors?.filter((e) => e.featured).length || 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Featured Editors</h1>
          <p className="text-muted-foreground">
            {featuredCount} editor{featuredCount !== 1 ? "s" : ""} currently featured
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Editor</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : editors && editors.length > 0 ? (
              editors.map((editor) => (
                <TableRow key={editor.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{editor.profiles?.name || "No name"}</p>
                      <p className="text-sm text-muted-foreground">
                        @{editor.profiles?.username || "no-username"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {editor.skills?.split(",").slice(0, 2).map((skill, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {skill.trim()}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {editor.rating?.toFixed(1) || "5.0"}
                    </div>
                  </TableCell>
                  <TableCell>${editor.starting_price || 50}</TableCell>
                  <TableCell>
                    {editor.featured ? (
                      <Badge className="bg-accent">Featured</Badge>
                    ) : (
                      <Badge variant="outline">Not Featured</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant={editor.featured ? "outline" : "default"}
                      size="sm"
                      onClick={() =>
                        toggleFeaturedMutation.mutate({
                          editorId: editor.id,
                          featured: !editor.featured,
                        })
                      }
                      disabled={toggleFeaturedMutation.isPending}
                    >
                      {editor.featured ? "Remove" : "Feature"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No editors found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
