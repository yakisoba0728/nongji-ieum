import type { Policy } from "@/lib/datasource/types";
import type { FarmProfile } from "@/lib/scenario/types";

export interface PolicyMatch {
  policy: Policy;
  /** 매칭 근거 (사용자 조건 ↔ 자격 요건) */
  reasons: string[];
}

// 사용자 조건(나이·승계의향·부채)을 정책 자격요건과 매칭한다.
// minAge / maxAge / requiresSuccessionIntent / helpfulWithDebt = 하드 게이트,
// forNoSuccessor = 적합도 부스터(근거만 추가).
export function matchPolicies(
  policies: Policy[],
  profile: FarmProfile,
): PolicyMatch[] {
  const matches: PolicyMatch[] = [];

  for (const p of policies) {
    const e = p.eligibility;

    if (e.minAge !== undefined && profile.age < e.minAge) continue;
    if (e.maxAge !== undefined && profile.age > e.maxAge) continue;
    if (e.requiresSuccessionIntent && profile.successionIntent !== "yes")
      continue;
    if (e.helpfulWithDebt && !profile.hasDebt) continue;

    const reasons: string[] = [];
    if (e.maxAge !== undefined)
      reasons.push(`만 ${e.maxAge}세 이하 대상 (현재 ${profile.age}세) 충족`);
    if (e.minAge !== undefined)
      reasons.push(`만 ${e.minAge}세 이상 대상 (현재 ${profile.age}세) 충족`);
    if (e.requiresSuccessionIntent)
      reasons.push("자녀/후계자 승계 의향 있음");
    if (e.forNoSuccessor && profile.successionIntent !== "yes")
      reasons.push("자녀 승계 의향 없음·미정 농가에 특히 적합");
    if (e.helpfulWithDebt && profile.hasDebt)
      reasons.push("부채 보유 농가 경영안정에 도움");
    if (reasons.length === 0) reasons.push("일반 자격 요건 충족");

    matches.push({ policy: p, reasons });
  }

  return matches;
}
