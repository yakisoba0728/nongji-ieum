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

const META: Record<Step, { idx: number; title: string }> = {
  select: { idx: 0, title: "농지 선택" },
  input: { idx: 1, title: "농가 정보" },
  result: { idx: 2, title: "경영 판단" },
};

function BrandMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-primary">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M5 16h14M5 12h14"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 11V4m0 0 3 3m-3-3-3 3"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
    window.scrollTo({ top: 0 });
  }

  function back() {
    if (step === "input") setStep("select");
    else if (step === "result") setStep("input");
    window.scrollTo({ top: 0 });
  }

  function restart() {
    setResult(null);
    setSelectedParcel(null);
    setStep("select");
    window.scrollTo({ top: 0 });
  }

  const meta = META[step];

  return (
    <>
      {/* 앱바 */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="flex h-14 items-center gap-2.5 px-4">
          {step === "select" ? (
            <BrandMark />
          ) : (
            <button
              onClick={back}
              aria-label="뒤로"
              className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-ink active:bg-sunk"
            >
              <BackIcon />
            </button>
          )}
          <div className="leading-tight">
            <h1 className="text-[15px] font-bold text-ink">
              {step === "select" ? "농지이음" : meta.title}
            </h1>
            {step === "select" && (
              <p className="text-[11px] text-faint">농지 세대교체 도우미</p>
            )}
          </div>
          {step === "result" ? (
            <button
              onClick={restart}
              className="ml-auto rounded-full px-3 py-1.5 text-[13px] font-medium text-primary active:bg-primary-tint"
            >
              처음으로
            </button>
          ) : (
            <span className="num ml-auto text-[13px] font-medium text-faint">
              {meta.idx + 1}
              <span className="text-faint/60"> / 3</span>
            </span>
          )}
        </div>
        <div className="flex gap-1 px-4 pb-2.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-[3px] flex-1 rounded-full transition-colors ${
                i <= meta.idx ? "bg-primary" : "bg-line"
              }`}
            />
          ))}
        </div>
      </header>

      <div key={step} className="screen-in">
        {step === "select" && (
          <ParcelPicker
            parcels={parcels}
            selectedId={selectedParcel?.id ?? null}
            onSelect={(p) => {
              setSelectedParcel(p);
              setStep("input");
              window.scrollTo({ top: 0 });
            }}
            onManual={() => {
              setSelectedParcel(null);
              setStep("input");
              window.scrollTo({ top: 0 });
            }}
          />
        )}

        {step === "input" && (
          <FarmForm
            crops={crops}
            parcels={parcels}
            parcel={selectedParcel}
            onSubmit={runAnalysis}
            onBack={back}
          />
        )}

        {step === "result" && result && (
          <ResultDashboard result={result} crops={crops} onRestart={restart} />
        )}
      </div>
    </>
  );
}
