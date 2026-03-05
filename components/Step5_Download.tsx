import { useState } from "react";
import { CalculationResult, InputPayload, DataPoint } from "@/lib/types";
import { ArrowLeft, RotateCcw, FileText, FileSpreadsheet, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";

interface Props {
    result: CalculationResult | null;
    params: Partial<InputPayload>;
    installBase: DataPoint[];
    shipHistory: DataPoint[];
    onPrev: () => void;
    onStartOver: () => void;
}

export default function Step5_Download({
    result,
    params,
    installBase,
    shipHistory,
    onPrev,
    onStartOver
}: Props) {
    const [downloadingPdf, setDownloadingPdf] = useState(false);
    const [downloadingExcel, setDownloadingExcel] = useState(false);

    if (!result) return null;

    const downloadPDF = async () => {
        setDownloadingPdf(true);
        try {
            // Create a PDF
            const pdf = new jsPDF("p", "mm", "a4");
            const timestamp = new Date().toISOString().split("T")[0];

            pdf.setFontSize(20);
            pdf.text("LTB Forecasting Report", 15, 20);

            pdf.setFontSize(10);
            pdf.text(`Date: ${timestamp}`, 15, 30);
            pdf.text(`Path: ${params.path}`, 15, 35);
            pdf.text(`Shortage Cost (Co): ${params.co}`, 15, 40);
            pdf.text(`Overage Cost (Cu): ${params.cu}`, 15, 45);
            pdf.text(`Target Service Level: ${(result.newsvendor.critical_fractile * 100).toFixed(1)}%`, 110, 40);
            pdf.text(`History Window: ${params.history_window}m`, 110, 45);

            pdf.setLineWidth(0.5);
            pdf.line(15, 52, 195, 52);

            // Final Results
            pdf.setFontSize(14);
            pdf.text("Final Recommendation", 15, 65);
            pdf.setFontSize(24);
            pdf.text(`${result.recommended_qty} Units`, 15, 75);
            pdf.setFontSize(10);
            pdf.text(`Recommended Path: ${result.recommended_path}`, 15, 82);
            pdf.text(`Expected Total Cost: ${result.newsvendor.expected_total_cost.toLocaleString()}`, 110, 75);
            pdf.text(`Safety Stock: ${result.newsvendor.safety_stock}`, 110, 82);

            // Capture dashboard screenshot if available
            const dashboard = document.getElementById("results-dashboard");
            if (dashboard) {
                const canvas = await html2canvas(dashboard, { scale: 1.5, backgroundColor: "#0f172a" });
                const imgData = canvas.toDataURL("image/jpeg", 0.9);
                pdf.addImage(imgData, "JPEG", 15, 95, 180, (canvas.height * 180) / canvas.width);
            }

            pdf.save(`LTB_Report_${timestamp}.pdf`);
        } catch (e) {
            console.error(e);
            alert("Error generating PDF");
        } finally {
            setDownloadingPdf(false);
        }
    };

    const downloadExcel = () => {
        setDownloadingExcel(true);
        try {
            const wb = XLSX.utils.book_new();

            // Sheet 1: Summary
            const summaryData = [
                ["LTB Forecasting Summary"],
                [],
                ["Parameter", "Value"],
                ["Execution Path", params.path],
                ["Shortage Cost (Co)", params.co],
                ["Overage Cost (Cu)", params.cu],
                ["Remaining Months", params.remaining_months],
                ["Critical Fractile", result.newsvendor.critical_fractile],
                [],
                ["Results", ""],
                ["LTB_A (Weibull)", result.path_a.ltb_qty || "N/A"],
                ["LTB_B (Intermittent)", result.path_b.ltb_qty || "N/A"],
                ["Target Service Level", `${(result.newsvendor.critical_fractile * 100).toFixed(1)}%`],
                ["Safety Stock", result.newsvendor.safety_stock],
                ["Expected Total Cost", result.newsvendor.expected_total_cost],
                [],
                ["FINAL RECOMMENDED QTY", result.recommended_qty],
                ["RECOMMENDED PATH", result.recommended_path]
            ];
            XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryData), "Summary");

            // Sheet 2: Path A Details
            if (result.path_a.available) {
                const pathaData = [
                    ["Path A Details"],
                    ["MTBF", params.mtbf_hours],
                    ["NFF %", params.nff_pct],
                    [],
                    ["Year-Month", "Build Qty"]
                ];
                installBase.forEach(d => pathaData.push([d.year_month, d.qty as any]));
                XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(pathaData), "Path A Install Base");
            }

            // Sheet 3: Path B Details
            if (result.path_b.available) {
                const pathbData = [
                    ["Path B Details"],
                    ["Model Used", result.path_b.model_used],
                    ["History Window", params.history_window],
                    [],
                    ["Year-Month", "Ship Qty"]
                ];
                shipHistory.forEach(d => pathbData.push([d.year_month, d.qty as any]));
                XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(pathbData), "Path B History");
            }

            // Sheet 4: Sensitivity
            const sensData = [
                ["Scenario", "LTB Qty", "Delta Qty", "Total Cost", "Delta Cost"],
                ...result.sensitivity.map(s => [s.scenario, s.ltb_qty, s.delta_qty, s.total_cost, s.delta_cost])
            ];
            XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sensData), "Sensitivity Analysis");

            const timestamp = new Date().toISOString().split("T")[0];
            XLSX.writeFile(wb, `LTB_Data_${timestamp}.xlsx`);
        } catch (e) {
            console.error(e);
            alert("Error generating Excel");
        } finally {
            setDownloadingExcel(false);
        }
    };

    return (
        <div className="card max-w-2xl mx-auto mt-12 text-center py-16 animate-in zoom-in-95 duration-500">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400 mb-4">
                Calculation Complete
            </h2>
            <p className="text-slate-400 mb-10">
                Your LTB recommendation is ready. Download the reports for management review.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-lg mx-auto mb-12">
                <button
                    onClick={downloadPDF}
                    disabled={downloadingPdf}
                    className="flex flex-col items-center justify-center p-6 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl transition-all hover:-translate-y-1 hover:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0"
                >
                    {downloadingPdf ? <Loader2 className="w-10 h-10 text-rose-400 mb-3 animate-spin" /> : <FileText className="w-10 h-10 text-rose-400 mb-3" />}
                    <span className="font-semibold text-slate-200">Management Report</span>
                    <span className="text-xs text-slate-400 mt-1">PDF (.pdf)</span>
                </button>

                <button
                    onClick={downloadExcel}
                    disabled={downloadingExcel}
                    className="flex flex-col items-center justify-center p-6 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl transition-all hover:-translate-y-1 hover:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0"
                >
                    {downloadingExcel ? <Loader2 className="w-10 h-10 text-emerald-400 mb-3 animate-spin" /> : <FileSpreadsheet className="w-10 h-10 text-emerald-400 mb-3" />}
                    <span className="font-semibold text-slate-200">Raw Data & Tables</span>
                    <span className="text-xs text-slate-400 mt-1">Excel (.xlsx)</span>
                </button>
            </div>

            <div className="flex justify-center space-x-6 text-sm">
                <button onClick={onPrev} className="text-slate-400 hover:text-white flex items-center transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" /> View Dashboard Again
                </button>
                <button onClick={onStartOver} className="text-indigo-400 hover:text-indigo-300 flex items-center transition-colors">
                    <RotateCcw className="w-4 h-4 mr-1" /> Start New Calculation
                </button>
            </div>
        </div>
    );
}
