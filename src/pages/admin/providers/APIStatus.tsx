import { useState, useEffect } from "react";
import { Activity, CheckCircle, XCircle } from "lucide-react";
import { adminService } from "@/services/admin.service";

export default function APIStatus() {
    const [status, setStatus] = useState<"up" | "down">("up");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkStatus();
    }, []);

    const checkStatus = async () => {
        try {
            const result = await adminService.checkProviderStatus();
            setStatus(result.epins);
        } catch (error) {
            setStatus("down");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">API Status</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Monitor provider API health
                </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${status === "up" ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}>
                        {status === "up" ? (
                            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                        ) : (
                            <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Epins API
                        </h3>
                        <p className={`text-sm ${status === "up" ? "text-green-600" : "text-red-600"}`}>
                            {status === "up" ? "Operational" : "Down"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
