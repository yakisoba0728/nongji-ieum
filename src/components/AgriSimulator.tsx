"use client";

import { useEffect, useState } from "react";
import { getDataSource } from "@/lib/datasource";
import type { Crop, Parcel } from "@/lib/datasource/types";
import type { FarmProfile } from "@/lib/scenario/types";
import { computeScenarios } from "@/lib/scenario/engine";
import { matchPolicies } from "@/lib/policy/match";
import { computeSettlementScore } from "@/lib/settlement/score";
import { ParcelPicker } from "./ParcelPicker";
import { FarmForm } from "./FarmForm";
import { ResultDashboard, type SimResult } from "./ResultDashboard";

type Step = "select" | "input" | "result";

const STEPS: { key: Step; label: string }[] = [
  { key: "select", label: "필지 선택" },
  { key: "input", label: "농가 정보" },
  { key: "result", label: "결과 비교" },
];

export function AgriSimulator() {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [step, setStep] = useState<Step>("select");
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [result, setResult] = useState<SimResult | null>(null);

  useEffect(() => {
    const ds = getDataSource();
    Promise.all([ds.listParcels(), ds.listCrops()]).then(([p, c]) => {
      setParcels(p);
      setCrops(c);
    });
  }, []);

  async function runAnalysis(profile: FarmProfile) {
    const ds = getDataSource();
    const crop = (await ds.getCrop(profile.cropId)) ?? crops[0];
    const analysis = computeScenarios(profile, crop);
    const policies = matchPolicies(await ds.listPolicies(), profile);
    const infra = await ds.getRegionInfra(profile.regionKey);
    const settlement = infra ? computeSettlementScore(infra) : null;
    setResult({ profile, parcel: selectedParcel, analysis, policies, settlement });
    setStep("result");
  }

  function restart() {
    setResult(null);
    setSelectedParcel(null);
    setStep("select");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <Stepper step={step} />

      {step === "select" && (
        <ParcelPicker
          parcels={parcels}
          selectedId={selectedParcel?.id ?? null}
          onSelect={(p) => {
            setSelectedParcel(p);
            setStep("input");
          }}
          onManual={() => {
            setSelectedParcel(null);
            setStep("input");
          }}
        />
      )}

      {step === "input" && (
        <FarmForm
          crops={crops}
          parcels={parcels}
          parcel={selectedParcel}
          onSubmit={runAnalysis}
          onBack={() => setStep("select")}
        />
      )}

      {step === "result" && result && (
        <ResultDashboard result={result} crops={crops} onRestart={restart} />
      )}
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const activeIdx = STEPS.findIndex((s) => s.key === step);
  return (
    <div className="mb-6 flex items-center justify-center gap-2">
      {STEPS.map((s, i) => (
        <div key={s.key} className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                i <= activeIdx
                  ? "bg-brand text-white"
                  : "bg-black/10 text-foreground/40"
              }`}
            >
              {i + 1}
            </span>
            <span
              className={`text-xs font-medium ${
                i <= activeIdx ? "text-brand-dark" : "text-foreground/40"
              }`}
            >
              {s.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <span className="h-px w-6 bg-black/15 sm:w-10" />
          )}
        </div>
      ))}
    </div>
  );
}
