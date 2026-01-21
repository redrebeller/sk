import { Search, UserCheck, MessageSquare, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Discover Talent",
    description: "Browse our curated marketplace of verified creative professionals. Filter by skill, rating, and price.",
  },
  {
    icon: UserCheck,
    title: "Review Portfolios",
    description: "Explore detailed portfolios showcasing their best work. See ratings and client reviews.",
  },
  {
    icon: MessageSquare,
    title: "Connect Directly",
    description: "Reach out to editors that match your vision. Discuss your project requirements in detail.",
  },
  {
    icon: CheckCircle,
    title: "Get Results",
    description: "Collaborate seamlessly and receive exceptional creative work that exceeds expectations.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-secondary/30">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From discovery to delivery, our platform makes finding and working with 
            creative professionals effortless.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative text-center group animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-1/2 w-full h-px bg-gradient-to-r from-border to-transparent" />
              )}

              {/* Icon */}
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl glass-glow mb-6 group-hover:scale-110 transition-transform">
                <step.icon className="h-8 w-8 text-foreground" />
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-foreground text-background text-xs font-bold flex items-center justify-center">
                  {index + 1}
                </span>
              </div>

              {/* Content */}
              <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
