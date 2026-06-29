import type { SettlementScore } from "@/lib/settlement/score";

const gradeColor: Record<string, string> = {
  우수: "text-ok",
  보통: "text-warn",
  미흡: "text-danger",
};

export function SettlementCard({
  settlement,
  regionKey,
}: {
  settlement: SettlementScore;
  regionKey: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between">
        <div className="pr-3">
          <h3 className="text-[15px] font-bold text-ink">정착 가능성</h3>
          <p className="mt-0.5 text-[12px] text-soft">
            {regionKey} · 청년농·귀농인이 들어와 살기 좋은 정도
          </p>
        </div>
        <div className="text-right leading-none">
          <span className={`num text-[34px] font-extrabold ${gradeColor[settlement.grade]}`}>
            {settlement.score}
          </span>
          <span className="num text-sm text-faint">/100</span>
          <p className={`mt-0.5 text-[12px] font-semibold ${gradeColor[settlement.grade]}`}>
            {settlement.grade}
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {settlement.breakdown.map((b) => (
          <div key={b.label}>
            <div className="flex items-baseline justify-between text-[12px]">
              <span className="text-soft">{b.label}</span>
              <span className="num text-faint">{b.value}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-sunk">
              <div
                className="h-full rounded-full bg-primary/70"
                style={{ width: `${b.value}%` }}
              />
            </div>
            <p className="mt-1 text-[12px] text-soft">{b.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
