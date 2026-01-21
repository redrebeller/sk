
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Loader2, Upload, X } from "lucide-react";

export default function CreateJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const validFiles = filesArray.filter(file => {
        if (file.size > 2 * 1024 * 1024) {
          toast({
            title: "File too large",
            description: `${file.name} is larger than 2MB`,
            variant: "destructive",
          });
          return false;
        }
        return true;
      });

      setImages(prev => [...prev, ...validFiles]);

      const newPreviews = validFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => {
      // Revoke the URL to avoid memory leaks
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const imageUrls: string[] = [];

      // Upload images
      for (const file of images) {
        const fileExt = file.name.split(".").pop();
        const filePath = `${user.id}/${Math.random()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from("job_images")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("job_images").getPublicUrl(filePath);
        imageUrls.push(data.publicUrl);
      }

      // Create job post
      const { error: dbError } = await supabase
        .from("job_posts" as any)
        .insert({
          client_id: user.id,
          title,
          description,
          budget,
          contact_info: contactInfo,
          images: imageUrls,
        });

      if (dbError) throw dbError;

      toast({
        title: "Success",
        description: "Job post created successfully! It will be visible for 24 hours.",
      });

      navigate("/jobs");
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
    <div className="min-h-screen bg-background perspective-1000">
      <Header />
      <main className="container mx-auto px-6 pt-24 pb-16 transform-style-3d">
        <div className="max-w-2xl mx-auto glass-glow rounded-2xl p-8 transform-style-3d hover:rotate-x-1 transition-transform duration-500">
          <div className="mb-8 text-center" style={{ transform: 'translateZ(20px)' }}>
            <h1 className="text-3xl font-bold mb-2">Post a Job</h1>
            <p className="text-muted-foreground">Find the perfect editor for your project. Posts expire after 24 hours.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Project Title</Label>
              <Input
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. YouTube Gaming Montage"
                className="bg-secondary/50 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project requirements..."
                className="bg-secondary/50 border-white/10 min-h-[120px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="budget">Budget</Label>
                <Input
                  id="budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. $100 - $200"
                  className="bg-secondary/50 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contact Info</Label>
                <Input
                  id="contact"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Email or Discord ID"
                  className="bg-secondary/50 border-white/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Reference Images (Max 2MB each)</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                {imagePreviews.map((src, index) => (
                  <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group">
                    <img src={src} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-black/50 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <Label
                  htmlFor="images"
                  className="aspect-square rounded-lg border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-white/40 transition-colors bg-secondary/30"
                >
                  <Upload className="h-6 w-6 mb-2 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Upload</span>
                </Label>
                <Input
                  id="images"
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>
            </div>

            <Button type="submit" className="w-full bg-white text-black hover:bg-white/90" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Post Job
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
