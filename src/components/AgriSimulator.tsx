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
    <div className="mx-auto max-w-5xl px-5 pb-16">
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
    <div className="mb-7">
      <p className="eyebrow mb-2.5">조사 절차</p>
      <div className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const active = i === activeIdx;
          const done = i < activeIdx;
          return (
            <div key={s.key} className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`data flex h-7 w-7 items-center justify-center rounded-[3px] border text-xs font-semibold ${
                    active
                      ? "border-field bg-field text-surface"
                      : done
                        ? "border-field/50 bg-field/10 text-field"
                        : "border-line text-ink-faint"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`text-[13px] ${
                    active
                      ? "font-semibold text-ink"
                      : done
                        ? "text-field"
                        : "text-ink-faint"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <span className="h-px w-5 bg-line-strong sm:w-12" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
