import type { Crop, Parcel } from "@/lib/datasource/types";
import type { FarmProfile, ScenarioAnalysis } from "@/lib/scenario/types";
import type { PolicyMatch } from "@/lib/policy/match";
import type { SettlementScore } from "@/lib/settlement/score";
import type { ReportInput } from "@/lib/report/types";
import { formatManwon, formatPyeong, formatM2 } from "@/lib/format";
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
    <div className="flex items-center justify-between border-b border-dashed border-black/5 py-1.5 last:border-0">
      <span className="text-[11px] text-foreground/50">{label}</span>
      <span className="text-xs font-semibold text-foreground">{value}</span>
    </div>
  );
}

function ParcelInfoCard({
  result,
  crops,
}: {
  result: SimResult;
  crops: Crop[];
}) {
  const { parcel, analysis, profile } = result;
  const cropName = (id: string) => crops.find((c) => c.id === id)?.name ?? id;
  const suitable = parcel?.suitableCropIds ?? [profile.cropId];

  return (
    <div className="rounded-xl border border-black/10 bg-card p-4 shadow-sm">
      <h2 className="text-base font-bold text-foreground">농지 기본 정보</h2>
      <p className="mt-0.5 text-[11px] text-foreground/50">
        {parcel ? parcel.address : "직접 입력"}
      </p>
      <div className="mt-2">
        <InfoRow label="지목" value={parcel?.jimok ?? "—"} />
        <InfoRow
          label="면적"
          value={`${formatPyeong(analysis.areaPyeong)} (${formatM2(profile.areaM2)})`}
        />
        <InfoRow label="작목" value={analysis.crop.name} />
        <InfoRow label="농지 가치" value={formatManwon(analysis.landValueManwon)} />
      </div>
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-semibold text-foreground/70">
          작목 적합도
        </p>
        <div className="flex flex-wrap gap-1.5">
          {suitable.map((id) => (
            <span
              key={id}
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                id === profile.cropId
                  ? "bg-brand text-white"
                  : "bg-brand/10 text-brand-dark"
              }`}
            >
              {cropName(id)}
              {id === profile.cropId ? " ✓" : ""}
            </span>
          ))}
        </div>
        <p className="mt-1.5 text-[10px] text-foreground/40">
          출처: {analysis.crop.source}
        </p>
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-foreground">시뮬레이션 결과</h1>
        <button
          onClick={onRestart}
          className="text-xs font-medium text-foreground/50 hover:text-foreground"
        >
          ↻ 처음부터 다시
        </button>
      </div>

      {/* AI 추천 요약 히어로 */}
      <div className="rounded-2xl bg-brand-dark p-5 text-white shadow-sm sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
          AI 추천 방향
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-2xl font-extrabold">{rec.label}</span>
          <span className="text-sm text-white/85">
            연 {formatManwon(rec.annualCashFlow)} · 리스크 {rec.riskLabel}
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/80">
          {result.analysis.recommendationReason}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ParcelInfoCard result={result} crops={crops} />
        {result.settlement && (
          <SettlementCard
            settlement={result.settlement}
            regionKey={result.profile.regionKey}
          />
        )}
      </div>

      <ScenarioComparison analysis={result.analysis} />
      <PolicyMatches matches={result.policies} />
      <ReportPanel input={reportInput} />
    </div>
  );
}
