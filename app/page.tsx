"use client";

import { useState } from "react";
import Step1_DataInput from "@/components/Step1_DataInput";
import Step2_Parameters from "@/components/Step2_Parameters";
import Step3_Calculate from "@/components/Step3_Calculate";
import Step4_Results from "@/components/Step4_Results";
import Step5_Download from "@/components/Step5_Download";
import { InputPayload, CalculationResult, DataPoint } from "@/lib/types";
import { CheckCircle, Circle, ArrowRight, ArrowLeft } from "lucide-react";

const STEPS = ["Data Input", "Parameters", "Calculate", "Results", "Download"];

export default function Wizard() {
  const [currentStep, setCurrentStep] = useState(1);

  // State
  const [installBase, setInstallBase] = useState<DataPoint[]>([]);
  const [shipHistory, setShipHistory] = useState<DataPoint[]>([]);
  const [params, setParams] = useState<Partial<InputPayload>>({
    path: "both",
    co: 500,
    cu: 50,
    mtbf_hours: 50000,
    hours_per_year: 8760,
    nff_pct: 0.1,
    safety_factor: 1.1,
    remaining_months: 24,
    history_window: 36,
    path_b_model: "tsb",
  });
  const [result, setResult] = useState<CalculationResult | null>(null);

  const nextStep = () => setCurrentStep((p) => Math.min(p + 1, 5));
  const prevStep = () => setCurrentStep((p) => Math.max(p - 1, 1));

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1_DataInput
            installBase={installBase}
            setInstallBase={setInstallBase}
            shipHistory={shipHistory}
            setShipHistory={setShipHistory}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <Step2_Parameters
            params={params}
            setParams={setParams}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 3:
        return (
          <Step3_Calculate
            installBase={installBase}
            shipHistory={shipHistory}
            params={params as InputPayload}
            setResult={(res) => {
              setResult(res);
              nextStep();
            }}
            onPrev={prevStep}
          />
        );
      case 4:
        return (
          <Step4_Results
            result={result}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 5:
        return (
          <Step5_Download
            result={result}
            params={params}
            installBase={installBase}
            shipHistory={shipHistory}
            onPrev={prevStep}
            onStartOver={() => setCurrentStep(1)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
      <header className="flex items-center justify-between border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            LTB2 Forecasting System
          </h1>
          <p className="text-sm text-slate-400">Spare Parts Last Time Buy Calculator</p>
        </div>
      </header>

      {/* Stepper */}
      <nav aria-label="Progress">
        <ol role="list" className="flex items-center space-x-2 md:space-x-4">
          {STEPS.map((step, index) => {
            const stepNum = index + 1;
            const isActive = currentStep === stepNum;
            const isCompleted = currentStep > stepNum;

            return (
              <li key={step} className="flex-1">
                <div
                  className={`flex flex-col items-center border-t-4 pt-2 transition-colors ${isActive ? "border-blue-500 text-blue-400" : isCompleted ? "border-indigo-600 text-indigo-400" : "border-slate-700 text-slate-500"
                    }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider hidden md:block">
                    Step {stepNum}
                  </span>
                  <span className="text-sm font-medium mt-1 text-center">{step}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="min-h-[500px]">{renderStep()}</div>
    </main>
  );
}
