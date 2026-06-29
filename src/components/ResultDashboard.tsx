import type { Crop, Parcel } from "@/lib/datasource/types";
import type { FarmProfile, ScenarioAnalysis } from "@/lib/scenario/types";
import type { PolicyMatch } from "@/lib/policy/match";
import type { SettlementScore } from "@/lib/settlement/score";
import type { ReportInput } from "@/lib/report/types";
import { formatManwon, formatPyeong } from "@/lib/format";
import { ScenarioComparison } from "./ScenarioComparison";
import { PolicyMatches } from "./PolicyMatches";
import { SettlementCard } from "./SettlementCard";
import { ReportPanel } from "./ReportPanel";

export interface SimResult {
  profile: FarmProfile;
  parcel: Parcel | null;
  analysis: ScenarioAnalysis;
  policies: PolicyMatch[];
  settlement: SettlementScore | null;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-[13px] text-faint">{label}</span>
      <span className="num text-[14px] font-semibold text-ink">{value}</span>
    </div>
  );
}

function ParcelInfoCard({ result, crops }: { result: SimResult; crops: Crop[] }) {
  const { parcel, analysis, profile } = result;
  const cropName = (id: string) => crops.find((c) => c.id === id)?.name ?? id;
  const suitable = parcel?.suitableCropIds ?? [profile.cropId];

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <h3 className="text-[15px] font-bold text-ink">농지 정보</h3>
      <p className="mt-0.5 text-[12px] text-faint">
        {parcel ? parcel.address : "직접 입력"}
      </p>
      <div className="mt-2 divide-y divide-line">
        <InfoRow label="지목" value={parcel?.jimok ?? "—"} />
        <InfoRow label="면적" value={formatPyeong(analysis.areaPyeong)} />
        <InfoRow label="작목" value={analysis.crop.name} />
        <InfoRow label="농지 가치" value={formatManwon(analysis.landValueManwon)} />
      </div>
      <div className="mt-3">
        <p className="mb-2 text-[12px] font-semibold text-soft">추천 작목</p>
        <div className="flex flex-wrap gap-1.5">
          {suitable.map((id) => (
            <span
              key={id}
              className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${
                id === profile.cropId
                  ? "bg-primary text-white"
                  : "bg-primary-tint text-primary"
              }`}
            >
              {cropName(id)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ResultDashboard({
  result,
  crops,
  onRestart,
}: {
  result: SimResult;
  crops: Crop[];
  onRestart: () => void;
}) {
  const reportInput: ReportInput = {
    profile: result.profile,
    analysis: result.analysis,
    policies: result.policies,
    settlement: result.settlement,
    parcelAddress: result.parcel?.address,
  };

  const rec = result.analysis.results.find(
    (r) => r.key === result.analysis.recommendedKey,
  )!;

  return (
    <div className="space-y-4 px-4 pt-3 pb-10">
      {/* 추천 */}
      <div className="rounded-3xl bg-primary p-5 text-white shadow-[0_8px_28px_rgba(59,83,212,0.28)]">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
          ✦ AI 추천
        </span>
        <p className="mt-3 text-[13px] text-white/70">이 농가에 가장 합리적인 길</p>
        <h2 className="mt-0.5 text-[28px] font-extrabold leading-tight">
          {rec.label}
        </h2>
        <p className="num mt-1 text-[15px] font-medium text-white/90">
          연 {formatManwon(rec.annualCashFlow)}
          <span className="text-white/60"> · 리스크 {rec.riskLabel}</span>
        </p>
        <p className="mt-3 text-[13px] leading-relaxed text-white/85">
          {result.analysis.recommendationReason}
        </p>
      </div>

      <ParcelInfoCard result={result} crops={crops} />

      {result.settlement && (
        <SettlementCard
          settlement={result.settlement}
          regionKey={result.profile.regionKey}
        />
      )}

      <ScenarioComparison analysis={result.analysis} />
      <PolicyMatches matches={result.policies} />
      <ReportPanel input={reportInput} />

      <button
        onClick={onRestart}
        className="w-full rounded-2xl border border-line bg-surface py-3.5 text-sm font-semibold text-soft transition active:bg-sunk"
      >
        다른 농지로 다시 해보기
      </button>
    </div>
  );
}
