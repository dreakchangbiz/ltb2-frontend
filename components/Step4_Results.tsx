import { CalculationResult } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { ArrowLeft, ArrowRight, AlertTriangle, CheckCircle, TrendingUp, PackageSearch, Activity } from "lucide-react";

interface Props {
    result: CalculationResult | null;
    onNext: () => void;
    onPrev: () => void;
}

export default function Step4_Results({ result, onNext, onPrev }: Props) {
    if (!result) return null;

    const { path_a, path_b, newsvendor, recommended_qty, recommended_path, sensitivity, warnings } = result;

    const compareData = [
        { name: "Path A (Weibull)", ltb: path_a.ltb_qty || 0, fill: "#3b82f6" },
        { name: `Path B (${path_b.model_used?.toUpperCase() || "N/A"})`, ltb: path_b.ltb_qty || 0, fill: "#8b5cf6" },
    ].filter(d => d.ltb > 0);

    return (
        <div id="results-dashboard" className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">

            {/* Warnings Banner */}
            {warnings && warnings.length > 0 && (
                <div className="bg-amber-900/30 border border-amber-700/50 rounded-lg p-4 flex flex-col space-y-2">
                    <div className="flex items-center text-amber-500 font-semibold">
                        <AlertTriangle className="w-5 h-5 mr-2" /> System Warnings
                    </div>
                    <ul className="list-disc ml-6 text-sm text-amber-200 space-y-1">
                        {warnings.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                </div>
            )}

            {/* Top Value Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="card bg-gradient-to-br from-slate-800 to-slate-900 border-emerald-500/30">
                    <h3 className="text-slate-400 text-sm font-medium flex items-center mb-2"><CheckCircle className="w-4 h-4 text-emerald-500 mr-2" /> Recommended LTB</h3>
                    <div className="text-4xl font-bold text-white mb-1">{recommended_qty}</div>
                    <div className="text-xs text-emerald-400 font-medium bg-emerald-900/40 inline-block px-2 py-1 rounded">Source: {recommended_path}</div>
                </div>
                <div className="card">
                    <h3 className="text-slate-400 text-sm font-medium flex items-center mb-2"><TrendingUp className="w-4 h-4 text-blue-500 mr-2" /> Target Service Level</h3>
                    <div className="text-3xl font-bold text-slate-100 mb-1">{(newsvendor.critical_fractile * 100).toFixed(1)}%</div>
                    <div className="text-xs text-slate-500">Critical Fractile Model</div>
                </div>
                <div className="card">
                    <h3 className="text-slate-400 text-sm font-medium flex items-center mb-2"><PackageSearch className="w-4 h-4 text-indigo-500 mr-2" /> Expected Cost</h3>
                    <div className="text-3xl font-bold text-slate-100 mb-1">{newsvendor.expected_total_cost.toLocaleString()}</div>
                    <div className="text-xs text-slate-500">Risk minimization at Q*</div>
                </div>
                <div className="card">
                    <h3 className="text-slate-400 text-sm font-medium flex items-center mb-2"><Activity className="w-4 h-4 text-amber-500 mr-2" /> Safety Stock Core</h3>
                    <div className="text-3xl font-bold text-slate-100 mb-1">{newsvendor.safety_stock}</div>
                    <div className="text-xs text-slate-500">Included in recommendation</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart */}
                <div className="card h-[350px]">
                    <h3 className="font-semibold text-slate-200 mb-4">Path Comparison (Q*)</h3>
                    {compareData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="85%">
                            <BarChart data={compareData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                <XAxis type="number" stroke="#94a3b8" />
                                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} tick={{ fill: '#e2e8f0' }} />
                                <RechartsTooltip cursor={{ fill: '#1e293b' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.375rem' }} />
                                <Bar dataKey="ltb" radius={[0, 4, 4, 0]} maxBarSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-500 italic">No comparison data available</div>
                    )}
                </div>

                {/* Sensitivity Table */}
                <div className="card overflow-hidden flex flex-col">
                    <h3 className="font-semibold text-slate-200 mb-4">Sensitivity Analysis (±20% Shocks)</h3>
                    <div className="overflow-x-auto flex-1">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-900 border-b border-slate-700">
                                <tr>
                                    <th className="px-4 py-3">Scenario</th>
                                    <th className="text-right px-4 py-3">LTB Qty</th>
                                    <th className="text-right px-4 py-3">Δ Qty</th>
                                    <th className="text-right px-4 py-3">Δ Cost</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {sensitivity.map((row, idx) => (
                                    <tr key={idx} className={row.scenario === "Baseline" ? "bg-blue-900/20 font-medium text-blue-200" : "hover:bg-slate-800/50"}>
                                        <td className="px-4 py-2">{row.scenario}</td>
                                        <td className="text-right px-4 py-2">{row.ltb_qty}</td>
                                        <td className={`text-right px-4 py-2 ${row.delta_qty > 0 ? 'text-rose-400' : row.delta_qty < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                                            {row.delta_qty > 0 ? '+' : ''}{row.delta_qty}
                                        </td>
                                        <td className={`text-right px-4 py-2 ${row.delta_cost > 0 ? 'text-rose-400' : row.delta_cost < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                                            {row.delta_cost > 0 ? '+' : ''}{row.delta_cost.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-slate-700">
                <button onClick={onPrev} className="px-4 py-2 text-slate-300 hover:text-white flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Revise Parameters
                </button>
                <button onClick={onNext} className="btn-primary flex items-center">
                    Generate Reports <ArrowRight className="w-4 h-4 ml-2" />
                </button>
            </div>
        </div>
    );
}
