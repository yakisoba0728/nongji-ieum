import type { PolicyMatch } from "@/lib/policy/match";

const typeStyle: Record<string, string> = {
  보조금: "border-field/40 bg-field/10 text-field",
  융자: "border-loam/40 bg-loam/10 text-loam",
  직불금: "border-line bg-surface-sunk text-ink-soft",
  연금: "border-seal/40 bg-seal/10 text-seal",
  농지지원: "border-field/40 bg-field/10 text-field",
};

export function PolicyMatches({ matches }: { matches: PolicyMatch[] }) {
  return (
    <section>
      <div className="mb-3.5 flex items-baseline justify-between border-b border-line pb-2">
        <div>
          <p className="eyebrow text-field">제2절</p>
          <h2 className="font-display mt-0.5 text-lg font-bold text-ink">
            받을 수 있는 정책자금
          </h2>
        </div>
        <span className="data text-[11px] text-ink-faint">
          {String(matches.length).padStart(2, "0")}건 · 나이·승계·부채 기준
        </span>
      </div>

      {matches.length === 0 ? (
        <p className="reg p-5 text-sm text-ink-soft">
          지금 입력한 조건에 딱 맞는 사업이 없습니다. 나이나 승계 의향을 바꾸면
          다른 사업이 매칭됩니다.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {matches.map((m, idx) => (
            <div key={m.policy.id} className="reg p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="data text-[11px] text-ink-faint">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-sm font-semibold text-ink">
                    {m.policy.name}
                  </h3>
                </div>
                <span
                  className={`data shrink-0 rounded-[3px] border px-1.5 py-0.5 text-[10px] ${
                    typeStyle[m.policy.benefitType] ??
                    "border-line text-ink-soft"
                  }`}
                >
                  {m.policy.benefitType}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-ink-faint">{m.policy.agency}</p>
              <p className="mt-2.5 text-[13px] font-semibold text-field">
                {m.policy.benefit}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                {m.policy.summary}
              </p>
              <ul className="mt-2.5 space-y-1 border-t border-line pt-2">
                {m.reasons.map((reason, i) => (
                  <li key={i} className="text-[11px] text-field">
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
