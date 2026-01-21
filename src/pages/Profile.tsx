import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Save, User } from "lucide-react";

export default function Profile() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setUsername(profile.username || "");
      setBio(profile.bio || "");
      setAvatarUrl(profile.avatar_url);
      setCoverUrl(profile.cover_url);
    }
  }, [profile]);

  // Fetch editor data if user is an editor
  useEffect(() => {
    if (profile?.role === "editor" && user) {
      supabase
        .from("editors")
        .select("skills, starting_price")
        .eq("profile_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setSkills(data.skills || "");
            setStartingPrice(data.starting_price?.toString() || "");
          }
        });
    }
  }, [profile, user]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    try {
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error("You must select an image to upload.");
      }

      const file = event.target.files[0];
      const fileExt = file.name.split(".").pop();
      const filePath = `${user?.id}/${Math.random()}.${fileExt}`;
      const bucket = type === 'avatar' ? 'avatars' : 'covers';

      setUploading(true);

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      
      if (type === 'avatar') {
        setAvatarUrl(data.publicUrl);
      } else {
        setCoverUrl(data.publicUrl);
      }

      // Auto-save the URL to profile
      const updateData = type === 'avatar' ? { avatar_url: data.publicUrl } : { cover_url: data.publicUrl };
      const { error: updateDbError } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", user?.id);

      if (updateDbError) throw updateDbError;

      toast({
        title: "Success",
        description: `${type === 'avatar' ? 'Profile picture' : 'Cover image'} updated successfully!`,
      });
      
      refreshProfile();

    } catch (error: any) {
      toast({
        title: "Error uploading image",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSaving(true);

    // Update profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        name,
        username,
        bio,
      })
      .eq("id", user.id);

    if (profileError) {
      toast({
        title: "Error updating profile",
        description: profileError.message,
        variant: "destructive",
      });
      setSaving(false);
      return;
    }

    // Update editor data if applicable
    if (profile?.role === "editor") {
      const { error: editorError } = await supabase
        .from("editors")
        .update({
          skills,
          starting_price: startingPrice ? parseFloat(startingPrice) : null,
        })
        .eq("profile_id", user.id);

      if (editorError) {
        toast({
          title: "Error updating editor info",
          description: editorError.message,
          variant: "destructive",
        });
        setSaving(false);
        return;
      }
    }

    await refreshProfile();
    
    toast({
      title: "Profile updated",
      description: "Your changes have been saved.",
    });
    
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background perspective-1000">
      <Header />
      
      {/* Cover Image Parallax Header */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
          style={{ 
            backgroundImage: coverUrl ? `url(${coverUrl})` : 'linear-gradient(to bottom right, #000000, #1a1a1a)',
            opacity: coverUrl ? 0.8 : 1
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        
        {/* Cover Upload Button */}
        <div className="absolute top-24 right-6 z-10">
           <Label htmlFor="cover-upload" className="cursor-pointer">
              <div className="bg-black/50 backdrop-blur-md text-white px-4 py-2 rounded-full border border-white/20 hover:bg-black/70 transition-all flex items-center gap-2">
                 <Loader2 className={`h-4 w-4 ${uploading ? 'animate-spin' : 'hidden'}`} />
                 Change Cover
              </div>
           </Label>
           <Input
              id="cover-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageUpload(e, 'cover')}
              disabled={uploading}
            />
        </div>
      </div>

      <main className="container mx-auto px-6 relative z-20 -mt-24 pb-16 transform-style-3d">
        <div className="glass-glow rounded-2xl p-8 transform-style-3d hover:rotate-x-1 transition-transform duration-500">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
              
              {/* Avatar Upload */}
              <div className="relative group transform-style-3d" style={{ transform: 'translateZ(30px)' }}>
                 <div className="h-32 w-32 rounded-2xl overflow-hidden border-4 border-background shadow-xl bg-secondary relative">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <User className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    
                    {/* Hover Overlay */}
                    <Label htmlFor="avatar-upload" className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                       <span className="text-white text-xs font-medium">Change</span>
                    </Label>
                    <Input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, 'avatar')}
                      disabled={uploading}
                    />
                 </div>
              </div>

              <div className="flex-1 space-y-4 transform-style-3d" style={{ transform: 'translateZ(10px)' }}>
                <h1 className="text-3xl font-bold">Edit Profile</h1>
                <p className="text-muted-foreground">
                  Update your personal information and portfolio settings.
                </p>
              </div>
              
              <Button type="submit" disabled={saving} className="bg-white text-black hover:bg-white/90">
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="bg-secondary/50 border-white/10"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className="bg-secondary/50 border-white/10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    className="bg-secondary/50 border-white/10 min-h-[120px]"
                  />
                </div>
              </div>

              {profile?.role === "editor" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (comma separated)</Label>
                    <Input
                      id="skills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="Video Editing, Motion Graphics, Color Grading"
                      className="bg-secondary/50 border-white/10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Starting Price ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(e.target.value)}
                      placeholder="50"
                      className="bg-secondary/50 border-white/10"
                    />
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
