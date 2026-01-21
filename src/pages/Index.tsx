import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedEditors } from "@/components/home/FeaturedEditors";
import { HowItWorks } from "@/components/home/HowItWorks";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <FeaturedEditors />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
