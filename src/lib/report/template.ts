import type { ReportInput } from "./types";
import { formatManwon } from "@/lib/format";

const won = (m: number) => `${Math.round(m).toLocaleString()}만원`;
const intentText = (i: string) =>
  i === "yes" ? "있음" : i === "no" ? "없음" : "미정";

function profileLine(input: ReportInput): string {
  const { profile, analysis, parcelAddress } = input;
  return [
    parcelAddress ? `필지: ${parcelAddress}` : null,
    `${analysis.crop.name} · ${Math.round(analysis.areaPyeong).toLocaleString()}평(${analysis.area10a.toFixed(1)}×10a)`,
    `농가주 만 ${profile.age}세 · 자녀 ${profile.hasChildren ? "있음" : "없음"} · 승계의향 ${intentText(profile.successionIntent)} · 부채 ${profile.hasDebt ? "있음" : "없음"}`,
    `농지 가치 약 ${formatManwon(analysis.landValueManwon)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** LLM 프롬프트 구성 — 계산된 수치를 근거로 상담형 리포트를 요청한다. */
export function buildReportPrompt(input: ReportInput): {
  system: string;
  prompt: string;
} {
  const { analysis, policies, settlement } = input;
  const scenarioLines = analysis.results
    .map(
      (r) =>
        `- ${r.label}: 연 ${won(r.annualCashFlow)} / 리스크 ${r.riskLabel}(${r.riskScore}) — ${r.summary}`,
    )
    .join("\n");
  const policyLines = policies.length
    ? policies
        .map((m) => `- ${m.policy.name} (${m.policy.benefit})`)
        .join("\n")
    : "- (조건에 맞는 정책자금 매칭 없음)";

  const system =
    "당신은 농지 승계·세대교체를 돕는 농업경영 상담사다. " +
    "제공된 계산 결과만 근거로, 고령 농업인이나 청년농이 이해하기 쉬운 따뜻하고 단정한 한국어로 상담한다. " +
    "수치를 지어내지 말고 주어진 값만 사용한다. 마크다운으로 간결하게 작성한다.";

  const prompt = `다음 농가 상황과 시뮬레이션 결과를 바탕으로 맞춤 상담 리포트를 작성해줘.

[농가 상황]
${profileLine(input)}
정착 가능성 점수: ${settlement ? `${settlement.score}점(${settlement.grade})` : "미산정"}

[시나리오별 예상]
${scenarioLines}

추천 시나리오: ${analysis.results.find((r) => r.key === analysis.recommendedKey)?.label}
추천 근거: ${analysis.recommendationReason}

[매칭된 정책자금]
${policyLines}

다음 구성으로 작성해줘 (각 200자 내외):
## 종합 진단
## 추천 방향
## 시나리오별 코멘트
## 정책자금 활용 팁
## 다음 단계
마지막에 한 줄로 "본 리포트는 예시 공공데이터 기반 시뮬레이션이며 실제 신청·계약 전 전문기관 상담이 필요합니다." 를 덧붙여줘.`;

  return { system, prompt };
}

/** API 키가 없을 때 사용하는 템플릿 리포트 (데모는 항상 동작). */
export function buildTemplateReport(input: ReportInput): string {
  const { analysis, policies, settlement, profile } = input;
  const rec = analysis.results.find((r) => r.key === analysis.recommendedKey)!;
  const sorted = [...analysis.results].sort(
    (a, b) => b.annualCashFlow - a.annualCashFlow,
  );

  const policyBlock = policies.length
    ? policies
        .map((m) => `- **${m.policy.name}** — ${m.policy.benefit}\n  - ${m.reasons.join(" / ")}`)
        .join("\n")
    : "- 현재 입력 조건에 정확히 매칭되는 사업이 없습니다. 나이·승계 조건 변경 시 재확인하세요.";

  return `## 종합 진단
${profileLine(input)}
${settlement ? `\n정착 가능성은 **${settlement.score}점(${settlement.grade})** 으로 평가됩니다.` : ""}
${profile.age >= 65 ? "고령 농가로, 직접 경작의 노동 부담과 경영 연속성을 함께 고려해야 합니다." : "노동력이 유지되는 단계로, 수익성과 확장 가능성을 중심으로 판단할 수 있습니다."}

## 추천 방향
위험을 함께 고려할 때 **${rec.label}** 이(가) 가장 합리적입니다. ${analysis.recommendationReason}

## 시나리오별 코멘트
${sorted.map((r) => `- **${r.label}** · 연 ${won(r.annualCashFlow)} · 리스크 ${r.riskLabel} — ${r.summary}`).join("\n")}

## 정책자금 활용 팁
${policyBlock}

## 다음 단계
1. 추천 시나리오(${rec.label}) 기준으로 농지은행·지자체 농업기술센터에 상담 예약
2. 매칭된 정책자금의 올해 공고·신청기간 확인
3. 가족과 함께 본 비교표를 공유해 의사결정 합의

> 본 리포트는 예시 공공데이터 기반 시뮬레이션이며 실제 신청·계약 전 전문기관 상담이 필요합니다.`;
}
