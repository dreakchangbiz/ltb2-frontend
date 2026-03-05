import { InputPayload } from "@/lib/types";
import { ArrowLeft, ArrowRight, Settings, Calculator } from "lucide-react";

interface Props {
    params: Partial<InputPayload>;
    setParams: (p: Partial<InputPayload>) => void;
    onNext: () => void;
    onPrev: () => void;
}

export default function Step2_Parameters({ params, setParams, onNext, onPrev }: Props) {

    const handleChange = (field: keyof InputPayload, val: any) => {
        setParams({ ...params, [field]: val });
    };

    return (
        <div className="card space-y-8 animate-in slide-in-from-right-8 duration-500">
            <div>
                <h2 className="text-xl font-bold text-blue-400 flex items-center">
                    <Settings className="w-5 h-5 mr-2" /> Step 2: Configuration Parameters
                </h2>
                <p className="text-sm text-slate-400 mt-1">Configure economic, reliability, and model parameters</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Economic Params */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-emerald-400 border-b border-slate-700 pb-2">Economic Optimization</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Shortage Cost (Co)</label>
                            <input type="number" min="0" value={params.co} onChange={e => handleChange("co", parseFloat(e.target.value))} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Overage/Scrap Cost (Cu)</label>
                            <input type="number" min="0" value={params.cu} onChange={e => handleChange("cu", parseFloat(e.target.value))} className="input-field" />
                        </div>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded-md border border-slate-700/50 text-sm">
                        <span className="text-slate-400">Target Service Level (Critical Fractile): </span>
                        <span className="font-bold text-white">
                            {params.co && params.cu ? Math.round((params.co / (params.co + params.cu)) * 100) : 0}%
                        </span>
                    </div>
                </div>

                {/* Support Period */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-blue-400 border-b border-slate-700 pb-2">Forecasting Horizon</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Support Remaining (Months)</label>
                            <input type="number" min="1" value={params.remaining_months} onChange={e => handleChange("remaining_months", parseInt(e.target.value))} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Path B History Window</label>
                            <select value={params.history_window} onChange={e => handleChange("history_window", parseInt(e.target.value))} className="input-field appearance-none">
                                <option value={12}>12 Months</option>
                                <option value={24}>24 Months</option>
                                <option value={36}>36 Months</option>
                                <option value={48}>48 Months</option>
                                <option value={60}>60 Months</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Reliability Params (Path A) */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-indigo-400 border-b border-slate-700 pb-2">Reliability Profile (Path A)</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">MTBF (Hours)</label>
                            <input type="number" min="1000" step="1000" placeholder="e.g. 50000" value={params.mtbf_hours || ""} onChange={e => handleChange("mtbf_hours", parseFloat(e.target.value) || undefined)} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Hours / Year</label>
                            <input type="number" value={params.hours_per_year} onChange={e => handleChange("hours_per_year", parseFloat(e.target.value))} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">NFF % (e.g. 0.1 for 10%)</label>
                            <input type="number" step="0.01" min="0" max="1" value={params.nff_pct} onChange={e => handleChange("nff_pct", parseFloat(e.target.value))} className="input-field" />
                        </div>
                    </div>
                </div>

                {/* Model Selection */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-purple-400 border-b border-slate-700 pb-2">Execution Strategy</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Execution Path</label>
                            <select value={params.path} onChange={e => handleChange("path", e.target.value)} className="input-field appearance-none">
                                <option value="both">Both (A & B)</option>
                                <option value="A">Path A Only (Reliability)</option>
                                <option value="B">Path B Only (History)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Path B Model Default</label>
                            <select value={params.path_b_model} onChange={e => handleChange("path_b_model", e.target.value)} className="input-field appearance-none">
                                <option value="tsb">TSB (Recommended for EOL)</option>
                                <option value="croston">Croston</option>
                                <option value="sba">SBA</option>
                                <option value="p95">P95 Quantile</option>
                                <option value="avg">Simple Average</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Safety Factor (Multiplier)</label>
                            <input type="number" step="0.05" min="1" max="2" value={params.safety_factor} onChange={e => handleChange("safety_factor", parseFloat(e.target.value))} className="input-field" />
                        </div>
                    </div>
                </div>

            </div>

            <div className="flex justify-between items-center pt-6 border-t border-slate-700 mt-8">
                <button onClick={onPrev} className="px-4 py-2 text-slate-300 hover:text-white flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </button>
                <button onClick={onNext} className="btn-primary flex items-center">
                    Confirm & Evaluate <ArrowRight className="w-4 h-4 ml-2" />
                </button>
            </div>
        </div>
    );
}
