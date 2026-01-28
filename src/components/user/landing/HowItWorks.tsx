import { UserPlus, Wallet, Wifi, Rocket } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create Your Account",
    description: "Sign up in seconds. Choose your region and you're ready to go.",
  },
  {
    step: "02",
    icon: Wallet,
    title: "Fund Your Wallet",
    description: "Add funds via bank transfer or card. Your wallet, your control.",
  },
  {
    step: "03",
    icon: Wifi,
    title: "Get Connected",
    description: "Purchase data bundles and start enjoying reliable connectivity.",
  },
  {
    step: "04",
    icon: Rocket,
    title: "Upgrade & Grow",
    description: "Move up tiers as you need more power, speed, and features.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-background">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get started in minutes. No complicated setup, no hidden fees.
          </p>
        </div>
        
        <div className="relative max-w-4xl mx-auto">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-transparent via-border to-transparent" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={step.step}
                className="relative text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                {/* Step number circle */}
                <div className="relative mx-auto w-24 h-24 mb-6">
                  <div className="absolute inset-0 rounded-full bg-secondary" />
                  <div className="absolute inset-2 rounded-full bg-background flex items-center justify-center">
                    <step.icon className="w-8 h-8 text-foreground" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
