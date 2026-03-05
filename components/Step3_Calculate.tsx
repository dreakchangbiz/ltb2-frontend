import { useState, useEffect, useRef } from "react";
import { InputPayload, DataPoint, CalculationResult } from "@/lib/types";
import { calculateLTB } from "@/lib/api";
import { Loader2, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";

interface Props {
    installBase: DataPoint[];
    shipHistory: DataPoint[];
    params: InputPayload;
    setResult: (res: CalculationResult) => void;
    onPrev: () => void;
}

export default function Step3_Calculate({
    installBase,
    shipHistory,
    params,
    setResult,
    onPrev,
}: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const hasStarted = useRef(false);

    useEffect(() => {
        if (hasStarted.current) return;
        hasStarted.current = true;
        startCalculation();
    }, []);

    const startCalculation = async () => {
        setLoading(true);
        setError(null);

        try {
            // Assemble full payload
            const payload: InputPayload = { ...params };
            if (installBase.length > 0) payload.install_base = installBase.map(d => ({ year_month: d.year_month, build_qty: d.qty }));
            if (shipHistory.length > 0) payload.ship_history = shipHistory.map(d => ({ year_month: d.year_month, ship_qty: d.qty }));

            console.log("Sending payload:", payload);
            const res = await calculateLTB(payload);
            setResult(res);
            // setResult triggers next step automatically via parent
        } catch (err: any) {
            console.error(err);
            setError(err.message || "An unknown error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card max-w-2xl mx-auto mt-12 text-center py-16 animate-in zoom-in-95 duration-500">
            {loading ? (
                <div className="space-y-6">
                    <Loader2 className="w-16 h-16 animate-spin text-blue-500 mx-auto" />
                    <div>
                        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
                            Running AI Models & Newsvendor Optimization
                        </h2>
                        <p className="text-slate-400 mt-2">
                            Executing {params.path === "both" ? "Path A (Reliability) and Path B (Intermittent History)" : `Path ${params.path}`}...
                        </p>
                    </div>

                    <div className="max-w-md mx-auto space-y-2 text-left bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                        <div className="flex items-center text-sm text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2" /> Data validated and structured
                        </div>
                        <div className="flex items-center text-sm text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2" /> Parameters loaded
                        </div>
                        <div className="flex items-center text-sm text-slate-300 animate-pulse">
                            <Loader2 className="w-4 h-4 text-blue-500 mr-2 animate-spin" /> Fetching model inferences...
                        </div>
                    </div>
                </div>
            ) : error ? (
                <div className="space-y-6">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto" />
                    <div>
                        <h2 className="text-xl font-bold text-red-400">Calculation Failed</h2>
                        <p className="text-slate-300 mt-2 bg-slate-900 p-4 rounded-md font-mono text-sm max-w-lg mx-auto overflow-x-auto whitespace-pre-wrap">
                            {error}
                        </p>
                    </div>
                    <div className="flex justify-center space-x-4 pt-4">
                        <button onClick={onPrev} className="px-4 py-2 text-slate-300 hover:text-white flex items-center bg-slate-800 rounded-md">
                            <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
                        </button>
                        <button onClick={startCalculation} className="btn-primary">
                            Try Again
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
