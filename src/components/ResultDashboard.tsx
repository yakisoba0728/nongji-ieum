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
import { RecommendSeal } from "./RecommendSeal";

export interface SimResult {
  profile: FarmProfile;
  parcel: Parcel | null;
  analysis: ScenarioAnalysis;
  policies: PolicyMatch[];
  settlement: SettlementScore | null;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2 last:border-0">
      <span className="text-[13px] text-ink-faint">{label}</span>
      <span className="data text-sm font-medium text-ink">{value}</span>
    </div>
  );
}

function ParcelInfoCard({ result, crops }: { result: SimResult; crops: Crop[] }) {
  const { parcel, analysis, profile } = result;
  const cropName = (id: string) => crops.find((c) => c.id === id)?.name ?? id;
  const suitable = parcel?.suitableCropIds ?? [profile.cropId];

  return (
    <div className="reg cadastral p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-lg font-bold text-ink">농지 기본정보</h3>
        {parcel && (
          <span className="data text-[11px] text-ink-faint">
            PNU {parcel.id}
          </span>
        )}
      </div>
      <p className="mt-1 text-[12px] text-ink-faint">
        {parcel ? parcel.address : "직접 입력"}
      </p>
      <div className="mt-3">
        <InfoRow label="지목" value={parcel?.jimok ?? "—"} />
        <InfoRow
          label="면적"
          value={`${formatPyeong(analysis.areaPyeong)} · ${formatM2(profile.areaM2)}`}
        />
        <InfoRow label="작목" value={analysis.crop.name} />
        <InfoRow label="농지 가치" value={formatManwon(analysis.landValueManwon)} />
      </div>
      <div className="mt-4">
        <p className="eyebrow mb-2">작목 적합도</p>
        <div className="flex flex-wrap gap-1.5">
          {suitable.map((id) => (
            <span
              key={id}
              className={`rounded-[3px] border px-2 py-0.5 text-[12px] ${
                id === profile.cropId
                  ? "border-field bg-field text-surface"
                  : "border-line bg-surface-sunk text-field"
              }`}
            >
              {cropName(id)}
              {id === profile.cropId ? " ✓" : ""}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-ink-faint">출처 · {analysis.crop.source}</p>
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
    <div className="space-y-7">
      <div className="flex items-end justify-between border-b border-line pb-3">
        <div>
          <p className="eyebrow">제3절 · 결과</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-ink">
            농지 경영 판단서
          </h1>
        </div>
        <button
          onClick={onRestart}
          className="data text-xs text-ink-faint underline-offset-4 hover:text-ink hover:underline"
        >
          처음부터 다시
        </button>
      </div>

      {/* 판단 결과 — 날인 */}
      <div className="reg cadastral relative overflow-hidden p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-seal">판단 결과</p>
            <p className="mt-3 text-sm text-ink-soft">권고하는 길은</p>
            <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">
              {rec.label}
            </h2>
            <p className="data mt-2 text-lg text-field">
              연 {formatManwon(rec.annualCashFlow)}
              <span className="ml-2 text-sm text-ink-soft">
                리스크 {rec.riskLabel}
              </span>
            </p>
            <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-ink-soft">
              {result.analysis.recommendationReason}
            </p>
          </div>
          <div className="shrink-0 pt-1">
            <RecommendSeal size={104} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
