import type { ScenarioAnalysis, ScenarioResult } from "@/lib/scenario/types";
import { formatManwon } from "@/lib/format";

const riskColor: Record<string, string> = {
  낮음: "text-field",
  중간: "text-loam",
  높음: "text-seal",
};

// 시나리오를 한 글자 한자 코드로 — 대장 식별자처럼.
const scenarioMark: Record<string, string> = {
  direct: "耕",
  lease: "貸",
  succession: "承",
  corporation: "法",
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
  const pct = max > 0 ? Math.max(5, (r.annualCashFlow / max) * 100) : 0;
  return (
    <div
      className={`reg relative p-4 ${
        recommended ? "border-seal ring-1 ring-seal/30" : ""
      }`}
    >
      {recommended && (
        <span className="data absolute -top-px right-3 -translate-y-1/2 bg-seal px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-surface">
          권고
        </span>
      )}
      <div className="flex items-center gap-2.5">
        <span className="reg-sunk font-display flex h-8 w-8 items-center justify-center text-lg text-loam">
          {scenarioMark[r.key]}
        </span>
        <div className="flex flex-1 items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">{r.label}</h3>
          <span className={`data text-[11px] ${riskColor[r.riskLabel]}`}>
            ▪ {r.riskLabel}
          </span>
        </div>
      </div>

      <div className="mt-3.5">
        <p className="eyebrow">연 예상 현금흐름</p>
        <p className="data mt-0.5 text-xl font-semibold text-ink">
          {formatManwon(r.annualCashFlow)}
        </p>
        <div className="mt-2 h-[5px] w-full overflow-hidden rounded-full bg-surface-sunk">
          <div
            className={`h-full ${recommended ? "bg-seal" : "bg-field/70"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{r.summary}</p>

      <details className="group mt-2.5">
        <summary className="data cursor-pointer list-none text-[11px] text-field hover:underline">
          계산 근거 ▾
        </summary>
        <ul className="mt-2 space-y-1 border-t border-line pt-2 text-[11px] leading-relaxed text-ink-faint">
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
      <div className="mb-3.5 flex items-baseline justify-between border-b border-line pb-2">
        <div>
          <p className="eyebrow text-field">제1절</p>
          <h2 className="font-display mt-0.5 text-lg font-bold text-ink">
            네 갈래 비교
          </h2>
        </div>
        <span className="data text-[11px] text-ink-faint">
          연 현금흐름 · 리스크 · 설명가능 추정
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {analysis.results.map((r) => (
          <ScenarioCard
            key={r.key}
            r={r}
            max={max}
            recommended={r.key === analysis.recommendedKey}
          />
        ))}
      </div>
    </section>
  );
}
