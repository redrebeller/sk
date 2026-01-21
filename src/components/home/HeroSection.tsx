import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/editors?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden perspective-1000">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
      
      {/* Floating orbs with 3D effect */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-float pointer-events-none mix-blend-screen" style={{ transform: 'translateZ(-100px)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-float pointer-events-none mix-blend-screen" style={{ animationDelay: "-3s", transform: 'translateZ(-50px)' }} />

      <div className="container mx-auto px-6 relative z-10 preserve-3d">
        <div className="max-w-4xl mx-auto text-center space-y-8 preserve-3d">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/20 text-sm animate-fade-in hover:scale-105 transition-transform duration-300 hover:rotate-x-12 preserve-3d hover:shadow-[0_10px_20px_rgba(255,255,255,0.1)]">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            <span className="text-white/80 tracking-wide font-light">Premium Creative Marketplace</span>
          </div>

          {/* Headline with 3D text effect */}
          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter animate-fade-in-up text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] float-3d" style={{ animationDelay: "0.1s" }}>
            Find the Perfect
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-white/50 inline-block transform hover:scale-110 transition-transform duration-500 cursor-default" style={{ textShadow: '0 10px 30px rgba(255,255,255,0.2)' }}>Creative Editor</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto animate-fade-in-up font-light" style={{ animationDelay: "0.2s", transform: 'translateZ(20px)' }}>
            Connect with verified professional editors. View portfolios, check reviews, 
            and collaborate on your next project seamlessly.
          </p>

          {/* Search bar 3D */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto animate-fade-in-up hover:scale-[1.02] transition-transform duration-500 perspective-1000" style={{ animationDelay: "0.3s" }}>
            <div className="relative group transform-style-3d transition-transform hover:rotate-x-2">
              <div className="absolute -inset-1 bg-gradient-to-r from-white/20 to-white/10 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" style={{ transform: 'translateZ(-10px)' }}></div>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/50 group-focus-within:text-white transition-colors z-20" />
              <Input
                type="text"
                placeholder="Search for video editors, colorists, VFX artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-32 h-14 text-base bg-black/50 backdrop-blur-xl border-white/10 focus:border-white/30 text-white placeholder:text-white/30 rounded-lg shadow-2xl transition-all duration-300 relative z-10"
              />
              <Button
                type="submit"
                variant="default"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-black hover:bg-white/90 transition-all duration-300 z-20 shadow-lg hover:shadow-white/20 hover:translate-z-10"
              >
                Search
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </form>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
            <Button variant="default" size="lg" className="h-12 px-8 bg-white text-black hover:bg-white/90 hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.2)]" asChild>
              <Link to="/register">
                Start Hiring
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="h-12 px-8 border-white/20 text-white hover:bg-white/10 hover:border-white/40 hover:scale-105 transition-all duration-300 backdrop-blur-sm" asChild>
              <Link to="/register">Become an Editor</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-12 pt-8 animate-fade-in-up" style={{ animationDelay: "0.5s" }}>
            <div className="text-center group hover:scale-110 transition-transform duration-300">
              <p className="text-3xl font-bold text-white group-hover:text-glow transition-all">500+</p>
              <p className="text-sm text-white/50">Active Editors</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-center group hover:scale-110 transition-transform duration-300">
              <p className="text-3xl font-bold text-white group-hover:text-glow transition-all">10K+</p>
              <p className="text-sm text-white/50">Projects Done</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-center group hover:scale-110 transition-transform duration-300">
              <p className="text-3xl font-bold text-white group-hover:text-glow transition-all">98%</p>
              <p className="text-sm text-white/50">Client Satisfaction</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
