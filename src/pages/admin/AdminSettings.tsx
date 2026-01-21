import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save } from "lucide-react";

export default function AdminSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [siteName, setSiteName] = useState("SB Workflow");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");

  const { data: settings, isLoading } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (settings) {
      setSiteName(settings.site_name || "SB Workflow");
      setHeroTitle(settings.hero_title || "");
      setHeroSubtitle(settings.hero_subtitle || "");
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Upsert settings
      const { error } = await supabase
        .from("site_settings")
        .upsert({
          id: settings?.id || crypto.randomUUID(),
          site_name: siteName,
          hero_title: heroTitle,
          hero_subtitle: heroSubtitle,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast({
        title: "Settings saved",
        description: "Your changes have been applied.",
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Site Settings</h1>

      <div className="max-w-2xl space-y-6">
        {/* Branding */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Branding</h2>
          
          <div className="space-y-2">
            <Label htmlFor="siteName">Site Name</Label>
            <Input
              id="siteName"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="SB Workflow"
            />
          </div>
        </div>

        {/* Hero Section */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Hero Section</h2>
          
          <div className="space-y-2">
            <Label htmlFor="heroTitle">Hero Title</Label>
            <Input
              id="heroTitle"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              placeholder="Find the Perfect Creative Editor"
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to use the default title
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
            <Textarea
              id="heroSubtitle"
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              placeholder="Connect with verified professional editors..."
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to use the default subtitle
            </p>
          </div>
        </div>

        <Button
          onClick={() => saveMutation.mutate()}
          variant="hero"
          disabled={saveMutation.isPending}
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
