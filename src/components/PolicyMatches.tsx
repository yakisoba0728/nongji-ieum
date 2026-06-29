import type { PolicyMatch } from "@/lib/policy/match";

const typeChip: Record<string, string> = {
  보조금: "bg-primary-tint text-primary",
  융자: "bg-accent-tint text-accent",
  직불금: "bg-[#e2f3ec] text-ok",
  연금: "bg-[#eee9fc] text-[#6d4fd6]",
  농지지원: "bg-primary-tint text-primary",
};

export function PolicyMatches({ matches }: { matches: PolicyMatch[] }) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-[16px] font-bold text-ink">
        <span className="h-4 w-1 rounded-full bg-primary" />
        받을 수 있는 정책자금
        <span className="num text-[14px] font-semibold text-primary">
          {matches.length}
        </span>
      </h2>

      {matches.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-5 text-[13px] text-soft">
          지금 조건에 딱 맞는 사업이 없어요. 나이나 승계 의향을 바꾸면 다른 사업이
          나올 수 있어요.
        </p>
      ) : (
        <div className="space-y-2.5">
          {matches.map((m) => (
            <div
              key={m.policy.id}
              className="rounded-2xl border border-line bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[14px] font-bold text-ink">
                    {m.policy.name}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-soft">
                    {m.policy.agency}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    typeChip[m.policy.benefitType] ?? "bg-sunk text-soft"
                  }`}
                >
                  {m.policy.benefitType}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] font-bold text-primary">
                {m.policy.benefit}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-soft">
                {m.policy.summary}
              </p>
              <ul className="mt-2.5 flex flex-col gap-1 border-t border-line pt-2.5">
                {m.reasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[12px] text-ok">
                    <span aria-hidden>✓</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
