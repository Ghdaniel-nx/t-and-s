import { useState } from "react";
import EpinsSettings from "./EpinsSettings";
import APIStatus from "./APIStatus";
import SyncLogs from "./SyncLogs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

function VtuAfricaSettings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    apiKey: "vtua_test_xxxxxxxxxxxxxxxx",
    isSandbox: true,
    sandboxUrl: "https://vtuafrica.com.ng/portal/api-test",
    liveUrl: "https://vtuafrica.com.ng/portal/api",
  });

  const currentBaseUrl = settings.isSandbox ? settings.sandboxUrl : settings.liveUrl;

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "VTU Africa configuration updated (stub only, managed via backend env).",
    });
  };

  const testConnection = () => {
    toast({
      title: "Testing VTU Africa",
      description: `Attempting test call to ${currentBaseUrl} (stub).`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>API Key</Label>
        <Input
          type="password"
          value={settings.apiKey}
          onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
          className="max-w-lg"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Actual keys are configured on the server in <code>config/vtu.php</code> and environment variables.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Base URL</Label>
        <Input value={currentBaseUrl} readOnly className="max-w-lg" />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Sandbox: {settings.sandboxUrl} · Live: {settings.liveUrl}
        </p>
      </div>

      <div className="flex items-center justify-between max-w-lg">
        <div>
          <Label>Sandbox Mode</Label>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Use VTU Africa sandbox environment for testing.
          </p>
        </div>
        <Switch
          checked={settings.isSandbox}
          onCheckedChange={(checked) => setSettings({ ...settings, isSandbox: checked })}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Save Settings
        </Button>
        <Button variant="outline" onClick={testConnection}>
          Test Connection
        </Button>
      </div>
    </div>
  );
}

export default function Providers() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Providers</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage VTU and integration providers from a single view.
        </p>
      </div>

      <Tabs defaultValue="epins" className="space-y-4">
        <TabsList>
          <TabsTrigger value="epins">Epins</TabsTrigger>
          <TabsTrigger value="vtuafrica">VTU Africa</TabsTrigger>
          <TabsTrigger value="status">API Status</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="epins">
          <EpinsSettings />
        </TabsContent>

        <TabsContent value="vtuafrica">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
            <VtuAfricaSettings />
          </div>
        </TabsContent>

        <TabsContent value="status">
          <APIStatus />
        </TabsContent>

        <TabsContent value="logs">
          <SyncLogs />
        </TabsContent>
      </Tabs>
    </div>
  );
}

