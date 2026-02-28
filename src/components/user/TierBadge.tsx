import { cn } from "@/lib/utils";
import type { UserTier } from "@/lib/storage";
import { Crown, Zap, ShieldCheck, Diamond } from "lucide-react";

interface TierBadgeProps {
  tier: UserTier;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

const tierConfig = {
  essential: {
    label: "Essential Member",
    icon: ShieldCheck,
    className: "tier-essential",
  },
  pro: {
    label: "Pro Member",
    icon: Zap,
    className: "tier-pro",
  },
  elite: {
    label: "Elite Member",
    icon: Diamond,
    className: "tier-elite",
  },
  executive: {
    label: "Executive Partner",
    icon: Crown,
    className: "tier-executive",
  },
};

const sizeClasses = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3 py-1.5 text-sm",
};

const iconSizes = {
  sm: 10,
  md: 12,
  lg: 14,
};

export function TierBadge({ tier, size = "md", showIcon = true, className }: TierBadgeProps) {
  const config = tierConfig[tier];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "tier-badge",
        config.className,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Icon size={iconSizes[size]} />}
      {config.label}
    </span>
  );
}

export default TierBadge;
