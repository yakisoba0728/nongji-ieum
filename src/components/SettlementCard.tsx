import type { SettlementScore } from "@/lib/settlement/score";

const gradeStyle: Record<string, string> = {
  우수: "text-emerald-600",
  보통: "text-amber-600",
  미흡: "text-rose-600",
};

export function SettlementCard({
  settlement,
  regionKey,
}: {
  settlement: SettlementScore;
  regionKey: string;
}) {
  return (
    <div className="rounded-xl border border-black/10 bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-bold text-foreground">정착 가능성 점수</h2>
          <p className="mt-0.5 text-[11px] text-foreground/50">{regionKey}</p>
        </div>
        <div className="text-right">
          <span className={`text-3xl font-extrabold ${gradeStyle[settlement.grade]}`}>
            {settlement.score}
          </span>
          <span className="text-sm text-foreground/40">/100</span>
          <p className={`text-xs font-semibold ${gradeStyle[settlement.grade]}`}>
            {settlement.grade}
          </p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {settlement.breakdown.map((b) => (
          <div key={b.label}>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-foreground/70">{b.label}</span>
              <span className="text-foreground/50">{b.value}점</span>
            </div>
            <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-black/5">
              <div
                className="h-full rounded-full bg-brand/60"
                style={{ width: `${b.value}%` }}
              />
            </div>
            <p className="mt-0.5 text-[10px] text-foreground/40">{b.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
