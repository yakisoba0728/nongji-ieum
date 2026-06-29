import type { ScenarioAnalysis, ScenarioResult } from "@/lib/scenario/types";
import { formatManwon } from "@/lib/format";

const riskStyle: Record<string, string> = {
  낮음: "bg-emerald-100 text-emerald-700",
  중간: "bg-amber-100 text-amber-700",
  높음: "bg-rose-100 text-rose-700",
};

const scenarioIcon: Record<string, string> = {
  direct: "🌾",
  lease: "🤝",
  succession: "🌱",
  corporation: "🏢",
};

function ScenarioCard({
  r,
  max,
  recommended,
}: {
  r: ScenarioResult;
  max: number;
  recommended: boolean;
}) {
  const pct = max > 0 ? Math.max(4, (r.annualCashFlow / max) * 100) : 0;
  return (
    <div
      className={`relative rounded-xl border bg-card p-4 shadow-sm transition ${
        recommended
          ? "border-brand ring-2 ring-brand/30"
          : "border-black/10"
      }`}
    >
      {recommended && (
        <span className="absolute -top-2.5 left-4 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
          AI 추천
        </span>
      )}
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <span aria-hidden>{scenarioIcon[r.key]}</span>
          {r.label}
        </h3>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${riskStyle[r.riskLabel]}`}
        >
          리스크 {r.riskLabel}
        </span>
      </div>

      <div className="mt-3">
        <p className="text-[11px] text-foreground/50">연 예상 현금흐름</p>
        <p className="text-lg font-bold text-brand-dark">
          {formatManwon(r.annualCashFlow)}
        </p>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/5">
          <div
            className={`h-full rounded-full ${recommended ? "bg-brand" : "bg-brand/50"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-foreground/70">{r.summary}</p>

      <details className="mt-2 group">
        <summary className="cursor-pointer list-none text-[11px] font-medium text-brand hover:underline">
          계산 근거 보기
        </summary>
        <ul className="mt-1.5 space-y-1 border-t border-dashed border-black/10 pt-2 text-[11px] leading-relaxed text-foreground/60">
          {r.notes.map((n, i) => (
            <li key={i}>· {n}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export function ScenarioComparison({ analysis }: { analysis: ScenarioAnalysis }) {
  const max = Math.max(...analysis.results.map((r) => r.annualCashFlow), 1);
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-base font-bold text-foreground">시나리오 비교</h2>
        <span className="text-[11px] text-foreground/50">
          연 현금흐름 · 리스크 기준 · 설명가능 추정
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {analysis.results.map((r) => (
          <ScenarioCard
            key={r.key}
            r={r}
            max={max}
            recommended={r.key === analysis.recommendedKey}
          />
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-brand/30 bg-brand/5 p-3 text-xs leading-relaxed text-foreground/80">
        <span className="font-semibold text-brand-dark">추천 근거 · </span>
        {analysis.recommendationReason}
      </div>
    </section>
  );
}
