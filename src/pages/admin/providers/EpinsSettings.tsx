import { useState } from "react";
import { Save, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";

export default function EpinsSettings() {
    const { toast } = useToast();
    const [showApiKey, setShowApiKey] = useState(false);
    const [settings, setSettings] = useState({
        apiKey: "sk_test_xxxxxxxxxxxxxxxx",
        isSandbox: true,
        baseUrl: "https://api.epins.com.ng",
    });

    const handleSave = () => {
        toast({
            title: "Settings Saved",
            description: "Epins configuration updated successfully",
        });
    };

    const testConnection = () => {
        toast({
            title: "Testing Connection",
            description: "Connecting to Epins API...",
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Epins Settings</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Configure Epins API integration
                </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                <div className="space-y-2">
                    <Label>API Key</Label>
                    <div className="flex gap-2">
                        <Input
                            type={showApiKey ? "text" : "password"}
                            value={settings.apiKey}
                            onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                            className="flex-1"
                        />
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setShowApiKey(!showApiKey)}
                        >
                            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Base URL</Label>
                    <Input
                        value={settings.baseUrl}
                        onChange={(e) => setSettings({ ...settings, baseUrl: e.target.value })}
                    />
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <Label>Sandbox Mode</Label>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Use test environment for development
                        </p>
                    </div>
                    <Switch
                        checked={settings.isSandbox}
                        onCheckedChange={(checked) => setSettings({ ...settings, isSandbox: checked })}
                    />
                </div>

                <div className="flex gap-3 pt-4">
                    <Button onClick={handleSave}>
                        <Save className="w-4 h-4 mr-2" />
                        Save Settings
                    </Button>
                    <Button variant="outline" onClick={testConnection}>
                        Test Connection
                    </Button>
                </div>
            </div>
        </div>
    );
}
