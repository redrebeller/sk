
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem("cookie-consent");
    if (!accepted) {
      setTimeout(() => setShow(true), 1000);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookie-consent", "true");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm animate-in slide-in-from-bottom-10 fade-in duration-500">
      <div className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden group">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <button 
          onClick={() => setShow(false)}
          className="absolute top-4 right-4 text-muted-foreground hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10">
          <h3 className="text-lg font-bold mb-2">Cookies & Privacy</h3>
          <p className="text-sm text-muted-foreground mb-4">
            We use cookies to ensure you get the best experience on our website. 
            This allows us to personalize content and analyze our traffic.
          </p>
          <div className="flex gap-3">
            <Button 
              onClick={accept}
              className="w-full bg-white text-black hover:bg-white/90 hover:scale-105 transition-transform"
            >
              Accept All
            </Button>
            <Button 
              onClick={() => setShow(false)}
              variant="outline"
              className="w-full border-white/20 hover:bg-white/10"
            >
              Decline
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
