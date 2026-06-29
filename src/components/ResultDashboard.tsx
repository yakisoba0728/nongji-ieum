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
      <span className="text-[14px] text-soft">{label}</span>
      <span className="num text-[15px] font-semibold text-ink">{value}</span>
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
        <p className="mb-2 text-[13px] font-semibold text-soft">이 농지에 맞는 작목</p>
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

function NextStepCard() {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-[15px] font-bold text-ink">다음 단계로</h2>
      <p className="mt-0.5 text-[13px] text-soft">
        결과가 마음에 든다면, 실제 상담은 아래에서 받을 수 있어요.
      </p>

      <a
        href="tel:1577-7770"
        className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-sunk p-3.5 active:bg-line"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M6.5 4h3l1.2 3.2-1.8 1.4a12 12 0 0 0 5.5 5.5l1.4-1.8L19.5 17v3a1 1 0 0 1-1 1A14.5 14.5 0 0 1 4 6.5a1 1 0 0 1 1-1h1.5z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold text-ink">
            농지은행 상담 1577-7770
          </span>
          <span className="block text-[12px] text-soft">
            임대·매도·농지연금·청년농 농지지원 (한국농어촌공사)
          </span>
        </span>
        <span className="num shrink-0 text-[12px] font-semibold text-primary">전화</span>
      </a>

      <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-line p-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold text-ink">
            가까운 시·군 농업기술센터
          </span>
          <span className="block text-[12px] text-soft">
            작목 선택·영농 기술·귀농 정착 상담
          </span>
        </span>
      </div>
    </section>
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
      <NextStepCard />

      <button
        onClick={onRestart}
        className="w-full rounded-2xl border border-line bg-surface py-4 text-[15px] font-semibold text-soft transition active:bg-sunk"
      >
        다른 농지로 다시 해보기
      </button>
    </div>
  );
}
