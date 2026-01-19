import { cn } from "@/lib/utils";
import type { NetworkProvider } from "@/lib/storage";

interface NetworkSelectorProps {
  onSelect: (network: NetworkProvider) => void;
}

const networks: { id: NetworkProvider; name: string; color: string; bgColor: string }[] = [
  { id: "mtn", name: "MTN", color: "text-yellow-900", bgColor: "bg-yellow-400 hover:bg-yellow-500" },
  { id: "airtel", name: "Airtel", color: "text-white", bgColor: "bg-red-600 hover:bg-red-700" },
  { id: "glo", name: "Glo", color: "text-white", bgColor: "bg-green-600 hover:bg-green-700" },
];

export default function NetworkSelector({ onSelect }: NetworkSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground mb-2">Select Network</h2>
        <p className="text-muted-foreground text-sm">
          Choose your preferred network provider
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {networks.map((network) => (
          <button
            key={network.id}
            onClick={() => onSelect(network.id)}
            className={cn(
              "p-6 rounded-xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]",
              network.bgColor,
              network.color
            )}
          >
            {network.name}
          </button>
        ))}
      </div>
    </div>
  );
}
