import type { ReactNode } from "react";
import type { ScenarioAnalysis, ScenarioResult } from "@/lib/scenario/types";
import { formatManwon } from "@/lib/format";

const riskColor: Record<string, string> = {
  낮음: "text-ok",
  중간: "text-warn",
  높음: "text-danger",
};

const ICONS: Record<string, ReactNode> = {
  direct: (
    <path
      d="M12 20v-7m0 0c0-2-1.5-3.5-4-3.5 0 2.2 1.8 3.5 4 3.5Zm0 0c0-2.4 1.6-4 4-4 0 2.4-1.8 4-4 4Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  lease: (
    <path
      d="M7 3.8h6.2L17 7.3V20a.5.5 0 0 1-.5.5h-9A.5.5 0 0 1 7 20zM13 3.8v3.8h4M9.6 12h4.8M9.6 15.3h4.8"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  succession: (
    <path
      d="M12 11.2a3.1 3.1 0 1 0 0-6.2 3.1 3.1 0 0 0 0 6.2ZM5.9 19.6a6.1 6.1 0 0 1 12.2 0"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  corporation: (
    <path
      d="M6 20V6a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v14M6 20h12M6 20H4m11 0h3M9 9h1m3 0h1M9 13h1m3 0h1"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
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
  const pct = max > 0 ? Math.max(6, (r.annualCashFlow / max) * 100) : 0;
  return (
    <div
      className={`rounded-2xl border bg-surface p-3.5 ${
        recommended ? "border-primary ring-1 ring-primary/20" : "border-line"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-xl ${
            recommended ? "bg-primary text-white" : "bg-primary-tint text-primary"
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            {ICONS[r.key]}
          </svg>
        </span>
        <span className={`text-[11px] font-semibold ${riskColor[r.riskLabel]}`}>
          리스크 {r.riskLabel}
        </span>
      </div>

      <h3 className="mt-2.5 flex items-center gap-1 text-[14px] font-bold text-ink">
        {r.label}
        {recommended && (
          <span className="rounded-full bg-primary px-1.5 py-px text-[9px] font-semibold text-white">
            추천
          </span>
        )}
      </h3>
      <p className="num mt-1 text-[19px] font-extrabold text-ink">
        {formatManwon(r.annualCashFlow)}
      </p>
      <p className="text-[12px] text-faint">연 예상 현금흐름</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sunk">
        <div
          className={`h-full rounded-full ${recommended ? "bg-primary" : "bg-primary/35"}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="mt-2.5 text-[13px] leading-relaxed text-soft">{r.summary}</p>

      <details className="group mt-2">
        <summary className="cursor-pointer list-none text-[12px] font-medium text-primary">
          계산 근거
        </summary>
        <ul className="mt-1.5 space-y-1 border-t border-line pt-1.5 text-[12px] leading-relaxed text-soft">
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
      <h2 className="mb-3 flex items-center gap-2 text-[16px] font-bold text-ink">
        <span className="h-4 w-1 rounded-full bg-primary" />
        네 갈래 비교
      </h2>
      <div className="grid grid-cols-2 gap-2.5">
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
