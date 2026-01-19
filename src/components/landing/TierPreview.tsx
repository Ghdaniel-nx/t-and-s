import { Shield, Zap, Star, Crown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const tiers = [
  {
    name: "Essential",
    icon: Shield,
    description: "Perfect for getting started",
    features: ["Standard data routing", "Voice calls", "Basic support", "Single device"],
    highlight: false,
    badgeClass: "tier-essential",
  },
  {
    name: "Pro",
    icon: Zap,
    description: "For professionals who need more",
    features: ["Priority routing", "HD voice & video", "Priority support", "3 devices", "Data rollover"],
    highlight: false,
    badgeClass: "tier-pro",
  },
  {
    name: "Elite",
    icon: Star,
    description: "Premium experience, premium status",
    features: ["Ultra-priority routing", "4K video calls", "Dedicated support", "5 devices", "Data pools", "Status badge"],
    highlight: true,
    badgeClass: "tier-elite",
  },
  {
    name: "Executive",
    icon: Crown,
    description: "The ultimate connectivity tier",
    features: ["Enterprise routing", "Studio-quality calls", "24/7 concierge", "Unlimited devices", "Private pools", "Executive badge", "API access"],
    highlight: false,
    badgeClass: "tier-executive",
  },
];

export function TierPreview() {
  return (
    <section className="py-24 bg-secondary/30">
      <div className="container px-4">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-4">
            <Crown className="w-4 h-4" />
            Connectivity Tiers
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Choose Your Level
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Every tier unlocks better routing, faster speeds, and exclusive features. 
            Upgrade anytime as your needs grow.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiers.map((tier, index) => (
            <div
              key={tier.name}
              className={cn(
                "premium-card p-6 relative animate-slide-up",
                tier.highlight && "ring-2 ring-amber-500 shadow-premium"
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-semibold">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className={cn("tier-badge mb-4", tier.badgeClass)}>
                <tier.icon className="w-3.5 h-3.5" />
                {tier.name}
              </div>
              
              <p className="text-sm text-muted-foreground mb-6">
                {tier.description}
              </p>
              
              <ul className="space-y-3 mb-6">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button asChild variant="default" size="lg">
            <Link to="/signup">
              Start with Essential — Upgrade Anytime
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default TierPreview;
