"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Activity, ShieldCheck, Wallet, ArrowUpRight, Zap } from 'lucide-react';

interface DashboardData {
    summary: { totalSpent: number; cardsActive: number };
    cards: { id: string; agentId: string; limit: number; balance: number; currency: string; active: boolean }[];
    recentTransactions: { id: string; from: string; to: string; amount: number; currency: string; txHash: string; timestamp: string }[];
}

export default function FinancerDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    // Poll Agent C Backend every 2 seconds
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('http://localhost:4003/api/dashboard');
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                }
            } catch (err) {
                // Backend not running yet or unreachable
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-[#030712] text-slate-100 font-sans p-6 md:p-12 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-900/20 blur-[120px] pointer-events-none" />

            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 relative z-10">
                <div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 mb-2 flex items-center gap-3">
                        <Zap className="w-10 h-10 text-emerald-400" />
                        Agentic Economy
                    </h1>
                    <p className="text-slate-400 text-lg">Agent C: Virtual Card & Treasury Command Center</p>
                </div>
                <div className="mt-4 md:mt-0 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 backdrop-blur-md flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${data ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-red-400 animate-pulse'}`} />
                    <span className="text-sm font-medium">{data ? 'System Online (Syncing)' : 'Waiting for Backend...'}</span>
                </div>
            </header>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 relative z-10">
                <StatCard
                    icon={<CreditCard className="w-6 h-6 text-blue-400" />}
                    label="Active Virtual Cards"
                    value={data?.summary.cardsActive.toString() || "0"}
                    subValue="Crossmint Infrastructure"
                />
                <StatCard
                    icon={<Activity className="w-6 h-6 text-emerald-400" />}
                    label="Total Agent Expenses"
                    value={`$${data?.summary.totalSpent.toFixed(2) || "0.00"}`}
                    subValue="USDC Consumed"
                />
                <StatCard
                    icon={<ShieldCheck className="w-6 h-6 text-indigo-400" />}
                    label="Privacy Shield (Noir)"
                    value="Enabled"
                    subValue="x402 protocol secured"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
                {/* Virtual Cards List */}
                <div className="lg:col-span-1 space-y-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-4 text-slate-200">
                        <Wallet className="w-5 h-5" /> Issued Cards
                    </h2>
                    {(!data || data.cards.length === 0) && !loading && (
                        <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800 text-center text-slate-500">
                            No active cards found.
                        </div>
                    )}
                    {data?.cards.map(card => (
                        <motion.div
                            key={card.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-6 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl border border-slate-700 backdrop-blur-xl shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-colors"
                        >
                            {/* Card visual details */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-bl-full -mr-8 -mt-8" />
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Assigned Agent</p>
                                    <p className="text-lg font-medium text-blue-300">{card.agentId}</p>
                                </div>
                                <div className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-medium border border-emerald-500/20">
                                    Active
                                </div>
                            </div>
                            <div className="mb-4">
                                <p className="text-3xl font-bold tracking-tight">${card.balance.toFixed(2)}</p>
                                <p className="text-sm text-slate-400 mt-1">Available out of ${card.limit.toFixed(2)}</p>
                            </div>
                            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(card.balance / card.limit) * 100}%` }}
                                    transition={{ duration: 1 }}
                                    className="h-full bg-gradient-to-r from-blue-500 to-emerald-400"
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-4 font-mono">ID: {card.id}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Transaction History */}
                <div className="lg:col-span-2">
                    <div className="p-6 bg-slate-900/40 rounded-3xl border border-slate-800/60 backdrop-blur-md h-full">
                        <h2 className="text-xl font-semibold flex items-center gap-2 mb-6 text-slate-200">
                            <Activity className="w-5 h-5" /> Recent x402 Payments
                        </h2>

                        <div className="space-y-4">
                            {(!data || data.recentTransactions.length === 0) && (
                                <div className="py-12 text-center text-slate-500">
                                    {loading ? 'Initializing network...' : 'No transactions recorded yet. Run Agent A to trigger x402 requests.'}
                                </div>
                            )}

                            {data?.recentTransactions.map((tx, idx) => (
                                <motion.div
                                    key={tx.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="p-4 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/50 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                                            <ArrowUpRight className="w-5 h-5 text-indigo-400" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-200">{tx.to.split('?')[0] || tx.to}</p>
                                            <p className="text-xs text-slate-400 font-mono mt-1 w-48 truncate">via private circuit</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:items-end text-left sm:text-right w-full sm:w-auto">
                                        <p className="font-semibold text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full text-sm inline-block">
                                            -{tx.amount} {tx.currency}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1 sm:justify-end">
                                            Tx: {tx.txHash.substring(0, 14)}...
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, subValue }: { icon: React.ReactNode, label: string, value: string, subValue: string }) {
    return (
        <div className="p-6 bg-slate-900/40 rounded-3xl border border-slate-800/60 backdrop-blur-md flex items-center gap-5 hover:bg-slate-800/40 transition-colors">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-slate-400 mb-1">{label}</p>
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-slate-500 mt-1">{subValue}</p>
            </div>
        </div>
    );
}
