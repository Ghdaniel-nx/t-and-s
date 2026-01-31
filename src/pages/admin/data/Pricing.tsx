import { useState } from "react";
import { Save, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Pricing() {
    const { toast } = useToast();
    const [networkMargins, setNetworkMargins] = useState({
        mtn: 10,
        airtel: 12,
        glo: 15,
        "9mobile": 8,
    });

    const handleSave = () => {
        toast({
            title: "Pricing Updated",
            description: "Profit margins saved successfully",
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pricing & Margins</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Set profit margins and override selling prices
                </p>
            </div>

            <Tabs defaultValue="network" className="w-full">
                <TabsList>
                    <TabsTrigger value="network">Network Margins</TabsTrigger>
                    <TabsTrigger value="individual">Individual Plans</TabsTrigger>
                </TabsList>

                <TabsContent value="network" className="space-y-4">
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
                            Default Profit Margins by Network
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(networkMargins).map(([network, margin]) => (
                                <div key={network} className="space-y-2">
                                    <Label className="capitalize">{network}</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            value={margin}
                                            onChange={(e) =>
                                                setNetworkMargins((prev) => ({
                                                    ...prev,
                                                    [network]: parseFloat(e.target.value),
                                                }))
                                            }
                                            className="flex-1"
                                        />
                                        <Percent className="w-5 h-5 text-slate-400" />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button onClick={handleSave} className="mt-4">
                            <Save className="w-4 h-4 mr-2" />
                            Save Margins
                        </Button>
                    </div>
                </TabsContent>

                <TabsContent value="individual">
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                        <p className="text-slate-600 dark:text-slate-400">
                            Individual plan pricing overrides will be available here
                        </p>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
