import { useState, useEffect } from "react";
import { Activity, CheckCircle, XCircle } from "lucide-react";
import { adminService, type ProviderStatusInfo } from "@/services/admin.service";

interface ProviderStatusState {
    epins?: ProviderStatusInfo;
    vtu_africa?: ProviderStatusInfo;
    lastChecked?: string;
}

export default function APIStatus() {
    const [status, setStatus] = useState<ProviderStatusState | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkStatus();
    }, []);

    const checkStatus = async () => {
        try {
            const result = await adminService.checkProviderStatus();
            setStatus(result);
        } catch (error) {
            setStatus({
                epins: { status: "down", mode: "unknown" },
                vtu_africa: { status: "down", mode: "unknown" },
                lastChecked: new Date().toISOString(),
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">API Status</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Monitor VTU provider API health.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {/* Epins */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center gap-4">
                        <div
                            className={`p-3 rounded-full ${status?.epins?.status === "up"
                                ? "bg-green-100 dark:bg-green-900/30"
                                : "bg-red-100 dark:bg-red-900/30"
                                }`}
                        >
                            {status?.epins?.status === "up" ? (
                                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                            ) : (
                                <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                            )}
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                Epins API
                            </h3>
                            <p
                                className={`text-sm ${status?.epins?.status === "up" ? "text-green-600" : "text-red-600"
                                    }`}
                            >
                                {status?.epins?.status === "up" ? "Operational" : "Down"}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Mode: {status?.epins?.mode ?? "unknown"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* VTU Africa */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center gap-4">
                        <div
                            className={`p-3 rounded-full ${status?.vtu_africa?.status === "up"
                                ? "bg-green-100 dark:bg-green-900/30"
                                : "bg-red-100 dark:bg-red-900/30"
                                }`}
                        >
                            {status?.vtu_africa?.status === "up" ? (
                                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                            ) : (
                                <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                            )}
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                VTU Africa API
                            </h3>
                            <p
                                className={`text-sm ${status?.vtu_africa?.status === "up" ? "text-green-600" : "text-red-600"
                                    }`}
                            >
                                {status?.vtu_africa?.status === "up" ? "Operational" : "Down"}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Mode: {status?.vtu_africa?.mode ?? "unknown"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
