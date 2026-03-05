import { useState } from "react";
import { DataPoint } from "@/lib/types";
import { ArrowRight, Info, AlertTriangle } from "lucide-react";

interface Props {
    installBase: DataPoint[];
    setInstallBase: (d: DataPoint[]) => void;
    shipHistory: DataPoint[];
    setShipHistory: (d: DataPoint[]) => void;
    onNext: () => void;
}

export default function Step1_DataInput({
    installBase,
    setInstallBase,
    shipHistory,
    setShipHistory,
    onNext,
}: Props) {
    const [activeTab, setActiveTab] = useState<"A" | "B">("A");
    const [ibText, setIbText] = useState("");
    const [shipText, setShipText] = useState("");
    const [errorA, setErrorA] = useState("");
    const [errorB, setErrorB] = useState("");

    const parseData = (text: string, isShip: boolean) => {
        const lines = text.trim().split("\n");
        const result: DataPoint[] = [];
        let err = "";

        lines.forEach((line, i) => {
            if (!line.trim()) return;
            // 支持 Tab 或逗號分隔
            const parts = line.split(/[\t,]+/);
            if (parts.length < 2) {
                err = `Line ${i + 1} invalid: needs "YYYY-MM" and a quantity number`;
                return;
            }

            const date = parts[0].trim();
            const qty = parseFloat(parts[1].trim());

            if (!/^\d{4}-\d{2}$/.test(date)) {
                // Simple attempt to fix '2024-1' to '2024-01'
                const dParts = date.split('-');
                if (dParts.length === 2 && dParts[1].length === 1) {
                    result.push({ year_month: `${dParts[0]}-0${dParts[1]}`, qty: isNaN(qty) ? 0 : qty });
                    return;
                }
                err = `Line ${i + 1} invalid date format: must be YYYY-MM (got ${date})`;
                return;
            }

            if (isNaN(qty)) {
                err = `Line ${i + 1} invalid quantity: must be a number`;
                return;
            }

            result.push({ year_month: date, qty });
        });

        if (err) {
            if (!isShip) setErrorA(err);
            else setErrorB(err);
        } else {
            if (!isShip) {
                setInstallBase(result);
                setErrorA("");
            } else {
                setShipHistory(result);
                setErrorB("");
            }
        }
    };

    const hasData = installBase.length > 0 || shipHistory.length > 0;
    const noIB = installBase.length === 0;
    const noShip = shipHistory.length === 0;

    return (
        <div className="card space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                        Step 1: Input Historical Data
                    </h2>
                    <p className="text-slate-400 mt-1">Paste your data directly from Excel (Tab-separated)</p>
                </div>
            </div>

            <div className="flex space-x-2 border-b border-slate-700 pb-[1px]">
                <button
                    onClick={() => setActiveTab("A")}
                    className={`px-4 py-2 font-medium rounded-t-md transition-colors ${activeTab === "A" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200"
                        }`}
                >
                    Install Base (Build Qty) {installBase.length > 0 && `✓ (${installBase.length})`}
                </button>
                <button
                    onClick={() => setActiveTab("B")}
                    className={`px-4 py-2 font-medium rounded-t-md transition-colors ${activeTab === "B" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200"
                        }`}
                >
                    Spare Parts Ship History {shipHistory.length > 0 && `✓ (${shipHistory.length})`}
                </button>
            </div>

            <div className="space-y-4">
                {activeTab === "A" && (
                    <div className="space-y-2">
                        <div className="flex items-center text-sm text-blue-400 mb-2">
                            <Info className="w-4 h-4 mr-2" /> Required for Path A (Reliability-based forecasting).
                            Format: YYYY-MM [Tab] Quantity
                        </div>
                        <textarea
                            className="w-full h-48 input-field font-mono text-sm resize-none"
                            placeholder="2024-01&#9;1500&#10;2024-02&#9;2300"
                            value={ibText}
                            onChange={(e) => {
                                setIbText(e.target.value);
                                parseData(e.target.value, false);
                            }}
                        />
                        {errorA && <div className="text-red-400 text-sm flex items-center"><AlertTriangle className="w-4 h-4 mr-1" />{errorA}</div>}
                    </div>
                )}

                {activeTab === "B" && (
                    <div className="space-y-2">
                        <div className="flex items-center text-sm text-indigo-400 mb-2">
                            <Info className="w-4 h-4 mr-2" /> Required for Path B (History-based intermittent demand).
                            Format: YYYY-MM [Tab] Quantity
                        </div>
                        <textarea
                            className="w-full h-48 input-field font-mono text-sm resize-none"
                            placeholder="2024-01&#9;15&#10;2024-02&#9;0"
                            value={shipText}
                            onChange={(e) => {
                                setShipText(e.target.value);
                                parseData(e.target.value, true);
                            }}
                        />
                        {errorB && <div className="text-red-400 text-sm flex items-center"><AlertTriangle className="w-4 h-4 mr-1" />{errorB}</div>}
                    </div>
                )}
            </div>

            {hasData && (
                <div className="bg-slate-800 p-4 rounded-lg flex items-center justify-between border border-slate-700">
                    <div className="text-sm">
                        <p>Data Status: </p>
                        <ul className="list-disc ml-5 mt-1 text-slate-300">
                            <li>Install Base Months: <span className="font-bold text-blue-400">{installBase.length}</span> {noIB && <span className="text-amber-500">(Path A will be disabled)</span>}</li>
                            <li>Ship History Months: <span className="font-bold text-indigo-400">{shipHistory.length}</span> {noShip && <span className="text-amber-500">(Path B will be disabled)</span>}</li>
                        </ul>
                    </div>
                </div>
            )}

            <div className="flex justify-end">
                <button
                    onClick={onNext}
                    disabled={!hasData || !!errorA || !!errorB}
                    className="btn-primary flex items-center"
                >
                    Next: Parameters <ArrowRight className="w-4 h-4 ml-2" />
                </button>
            </div>
        </div>
    );
}
