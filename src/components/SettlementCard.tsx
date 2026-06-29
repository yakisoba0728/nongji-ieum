import type { SettlementScore } from "@/lib/settlement/score";

const gradeColor: Record<string, string> = {
  우수: "text-field",
  보통: "text-loam",
  미흡: "text-seal",
};

export function SettlementCard({
  settlement,
  regionKey,
}: {
  settlement: SettlementScore;
  regionKey: string;
}) {
  return (
    <div className="reg cadastral p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">
            정착 가능성
          </h3>
          <p className="mt-1 text-[12px] text-ink-faint">{regionKey}</p>
        </div>
        <div className="text-right">
          <span className={`data text-4xl font-semibold ${gradeColor[settlement.grade]}`}>
            {settlement.score}
          </span>
          <span className="data text-sm text-ink-faint">/100</span>
          <p className={`data text-[12px] ${gradeColor[settlement.grade]}`}>
            {settlement.grade}
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {settlement.breakdown.map((b) => (
          <div key={b.label}>
            <div className="flex items-baseline justify-between text-[12px]">
              <span className="text-ink-soft">{b.label}</span>
              <span className="data text-ink-faint">{b.value}</span>
            </div>
            <div className="mt-1 h-[5px] w-full overflow-hidden rounded-full bg-surface-sunk">
              <div
                className="h-full bg-field/70"
                style={{ width: `${b.value}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-ink-faint">{b.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
