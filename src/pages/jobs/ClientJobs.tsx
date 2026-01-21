
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Clock, DollarSign, Mail, Copy, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface JobPost {
  id: string;
  client_id: string;
  title: string;
  description: string;
  budget: string | null;
  contact_info: string;
  images: string[] | null;
  created_at: string;
  expires_at: string;
}

export default function ClientJobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [approachDialogOpen, setApproachDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobPost | null>(null);
  const [approachMessage, setApproachMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from("job_posts" as any)
        .select("*")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching jobs",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const openApproachDialog = (job: JobPost) => {
    setSelectedJob(job);
    setApproachMessage(`Hi, I'm interested in your project "${job.title}". I'd love to discuss more.`);
    setApproachDialogOpen(true);
  };

  const handleSendApproach = async () => {
    if (!user || !selectedJob) {
      toast({
        title: "Authentication required",
        description: "You must be logged in to send a message.",
        variant: "destructive",
      });
      return;
    }

    setSending(true);
    try {
      // 1. Send internal notification
      const { error: notifError } = await supabase
        .from("notifications")
        .insert({
          receiver_id: selectedJob.client_id,
          sender_id: user.id,
          type: "job_application",
          content: approachMessage,
          related_link: `/editor/${user.id}`, // Link to editor's profile
        });

      if (notifError) throw notifError;

      // 2. Also copy contact info as fallback/convenience
      if (selectedJob.contact_info.includes("@")) {
         // Optional: trigger mailto if they want? 
         // For now just notify success.
      }

      toast({
        title: "Message Sent!",
        description: "The client has been notified of your interest.",
      });
      
      setApproachDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error sending message",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const handleCopyContact = (contactInfo: string) => {
    navigator.clipboard.writeText(contactInfo);
    toast({
      title: "Copied!",
      description: "Contact info copied to clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-background perspective-1000">
      <Header />
      <main className="container mx-auto px-6 pt-24 pb-16 transform-style-3d">
        <div className="flex justify-between items-end mb-12">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight animate-in slide-in-from-left duration-500">Client Jobs</h1>
            <p className="text-muted-foreground text-lg max-w-2xl animate-in slide-in-from-left duration-700">
              Browse active project requests from clients. All posts expire automatically after 24 hours.
            </p>
          </div>
          <Button asChild className="bg-white text-black hover:bg-white/90 animate-in zoom-in duration-500">
            <Link to="/jobs/create">
              <Plus className="mr-2 h-4 w-4" />
              Post a Job
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl animate-in fade-in duration-500">
            <p className="text-muted-foreground text-lg">No active jobs found.</p>
            <Button asChild variant="link" className="mt-4">
              <Link to="/jobs/create">Be the first to post a job</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {jobs.map((job, index) => (
              <div 
                key={job.id} 
                className="glass-glow rounded-xl p-6 transform-style-3d hover:translate-y-[-5px] transition-transform duration-300 animate-in fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold">{job.title}</h3>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                  </Badge>
                </div>

                <p className="text-muted-foreground mb-6 line-clamp-3">
                  {job.description}
                </p>

                {job.images && job.images.length > 0 && (
                  <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                    {job.images.map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt={`Reference ${idx + 1}`} 
                        className="h-20 w-20 object-cover rounded-lg border border-white/10 hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => window.open(img, '_blank')}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4 mr-1" />
                    {job.budget || "Negotiable"}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCopyContact(job.contact_info)}
                      title="Copy Contact Info"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button 
                      onClick={() => openApproachDialog(job)}
                      className="bg-white text-black hover:bg-white/90"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Approach
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={approachDialogOpen} onOpenChange={setApproachDialogOpen}>
          <DialogContent className="glass-card text-foreground border-white/10">
            <DialogHeader>
              <DialogTitle>Approach Client</DialogTitle>
              <DialogDescription>
                Send a message to express your interest in this project.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <Textarea 
                value={approachMessage}
                onChange={(e) => setApproachMessage(e.target.value)}
                placeholder="Write your message here..."
                className="min-h-[120px] bg-secondary/50 border-white/10 focus:border-white/30"
              />
              <div className="text-xs text-muted-foreground">
                <p>Contact Info provided by client: <span className="text-white select-all">{selectedJob?.contact_info}</span></p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={() => setApproachDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSendApproach} disabled={sending} className="bg-white text-black hover:bg-white/90">
                {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Message
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}
