import type { PolicyMatch } from "@/lib/policy/match";

const typeStyle: Record<string, string> = {
  보조금: "bg-emerald-100 text-emerald-700",
  융자: "bg-sky-100 text-sky-700",
  직불금: "bg-amber-100 text-amber-700",
  연금: "bg-violet-100 text-violet-700",
  농지지원: "bg-teal-100 text-teal-700",
};

export function PolicyMatches({ matches }: { matches: PolicyMatch[] }) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-base font-bold text-foreground">정책자금 매칭</h2>
        <span className="text-[11px] text-foreground/50">
          {matches.length}건 매칭 · 나이·승계·부채 조건 기반
        </span>
      </div>
      {matches.length === 0 ? (
        <p className="rounded-lg border border-black/10 bg-card p-4 text-sm text-foreground/60">
          현재 입력 조건에 정확히 매칭되는 사업이 없습니다. 나이·승계 의향을
          바꾸면 다른 사업이 매칭될 수 있어요.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {matches.map((m) => (
            <div
              key={m.policy.id}
              className="rounded-xl border border-black/10 bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-foreground">
                  {m.policy.name}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    typeStyle[m.policy.benefitType] ?? "bg-black/10 text-foreground/70"
                  }`}
                >
                  {m.policy.benefitType}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-foreground/50">
                {m.policy.agency}
              </p>
              <p className="mt-2 text-xs font-semibold text-brand-dark">
                {m.policy.benefit}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/70">
                {m.policy.summary}
              </p>
              <ul className="mt-2 space-y-0.5 border-t border-dashed border-black/10 pt-2">
                {m.reasons.map((reason, i) => (
                  <li key={i} className="text-[11px] text-emerald-700">
                    ✓ {reason}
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
