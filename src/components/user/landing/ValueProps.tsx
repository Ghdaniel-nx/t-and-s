import { Wifi, Phone, Users, Crown } from "lucide-react";

const features = [
  {
    icon: Wifi,
    title: "Reliable Data Routing",
    description: "Enterprise-grade routing ensures your data reaches its destination through the most optimal path, every time.",
  },
  {
    icon: Phone,
    title: "Secure Voice & Video Calls",
    description: "Crystal-clear, encrypted communications. Make calls that feel like you're in the same room.",
  },
  {
    icon: Users,
    title: "Shared Data Pools",
    description: "Create pools with your team or family. Share data intelligently and never waste a megabyte.",
  },
  {
    icon: Crown,
    title: "Elite Connectivity Tiers",
    description: "Upgrade your experience with priority routing, dedicated support, and exclusive features.",
  },
];

export function ValueProps() {
  return (
    <section className="py-24 bg-background">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Infrastructure You Can Trust
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Built from the ground up for reliability, security, and performance. 
            Every feature designed with professionals in mind.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="premium-card p-6 group animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ValueProps;
