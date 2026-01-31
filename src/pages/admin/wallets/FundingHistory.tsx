export default function FundingHistory() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Funding History</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Payment gateway inflows and manual credits
                </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center">
                <p className="text-slate-600 dark:text-slate-400">Funding history will be displayed here</p>
            </div>
        </div>
    );
}
