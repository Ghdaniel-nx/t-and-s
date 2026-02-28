import EpinsSettings from "./EpinsSettings";
import APIStatus from "./APIStatus";
import SyncLogs from "./SyncLogs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProvidersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Providers</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage VTU providers, monitor API health, and review sync logs.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        <Tabs defaultValue="epins">
          <TabsList className="mb-4">
            <TabsTrigger value="epins">Epins</TabsTrigger>
            <TabsTrigger value="vtu_africa">VTU Africa</TabsTrigger>
            <TabsTrigger value="status">API Status</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="epins">
            <EpinsSettings />
          </TabsContent>

          <TabsContent value="vtu_africa">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">VTU Africa</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                VTU Africa is the primary VTU provider for this system. Configuration is managed via environment
                variables and the backend service layer.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                <li>Mode and API keys are configured in the server environment and `config/vtu.php`.</li>
                <li>Status and health checks are surfaced via the dashboard provider cards and API Status tab.</li>
                <li>Use this tab as a reference for operational notes about VTU Africa integration.</li>
              </ul>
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
    </div>
  );
}

