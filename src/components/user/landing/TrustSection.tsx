import { Shield, Lock, Clock, Headphones } from "lucide-react";

const trustPoints = [
  {
    icon: Shield,
    title: "Bank-Grade Security",
    description: "Your data and transactions are protected by the same encryption used by financial institutions.",
  },
  {
    icon: Lock,
    title: "Private by Design",
    description: "We don't sell your data. Your usage patterns are yours alone.",
  },
  {
    icon: Clock,
    title: "No Hidden Fees",
    description: "What you see is what you pay. Transparent pricing, always.",
  },
  {
    icon: Headphones,
    title: "Human Support",
    description: "Real people ready to help. No bots, no runaround.",
  },
];

export function TrustSection() {
  return (
    <section className="py-24 bg-primary text-primary-foreground">
      <div className="container px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Trust & Transparency
            </h2>
            <p className="text-lg text-primary-foreground/70 max-w-2xl mx-auto">
              We built T&S Data on principles of honesty and reliability. 
              Your trust is our most valuable asset.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {trustPoints.map((point, index) => (
              <div
                key={point.title}
                className="flex gap-4 p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="shrink-0">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <point.icon className="w-6 h-6 text-amber-400" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">{point.title}</h3>
                  <p className="text-primary-foreground/70 text-sm leading-relaxed">
                    {point.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TrustSection;
