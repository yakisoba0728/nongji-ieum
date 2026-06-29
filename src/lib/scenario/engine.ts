import type { Crop } from "@/lib/datasource/types";
import type {
  FarmProfile,
  ScenarioResult,
  ScenarioAnalysis,
  RiskLabel,
} from "./types";

// ── 설명가능한 시나리오 추정 엔진 ──────────────────────────────────
// MVP는 추적 가능한 공식으로 4시나리오의 연 현금흐름과 리스크를 계산한다.
// 모든 수치는 notes에 근거를 남겨, 사용자가 "왜 이 숫자인지" 추적할 수 있게 한다.
// (로드맵: 실거래/소득 패널 데이터 기반 ML 회귀로 교체)

const M2_PER_10A = 1000; // 10a = 1,000㎡
const M2_PER_PYEONG = 3.3058;
// 농지 임대수익률(연): 통계청 논벼 생산비조사상 토지용역비(임대차료)가 총수입의
// 약 32%(전국)~41%(전북)이고, 이를 농지가치로 환산하면 대략 1.5~2% 수준.
// 이를 근거로 보수적 중간값 1.8%를 가정한다. (지목·지역별 실측 연동은 로드맵)
const LEASE_YIELD = 0.018;
const CORP_EFFICIENCY = 1.1; // 법인 규모·판로 효율 가정
const CORP_FIXED_COST = 350; // 법인 운영(회계·세무·법인세) 연 고정비 가정(만원)
// 청년창업농 영농정착지원금(2025): 독립경영 1·2·3년차 월 110/100/90만원, 최장 3년.
// 3년 합계 = (110+100+90)×12 = 3,600만원.
const YOUNG_FARMER_SUBSIDY_3YR = (110 + 100 + 90) * 12; // 만원

const won = (manwon: number) => `${Math.round(manwon).toLocaleString()}만원`;

// 받침 유무에 따라 주격조사 이/가를 고른다 (자연스러운 한국어).
function iGa(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return "가";
  return (code - 0xac00) % 28 === 0 ? "가" : "이";
}

/** 고령에 따른 노동 생산능력 계수 (작목 노동집약도 반영). */
function laborCapacity(age: number, laborIntensity: number): number {
  if (age < 60) return 1;
  const reduction = (age - 60) * 0.025 * (0.6 + laborIntensity);
  return Math.max(0.3, 1 - reduction);
}

function riskLabelOf(score: number): RiskLabel {
  if (score < 30) return "낮음";
  if (score < 60) return "중간";
  return "높음";
}

function clamp(n: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, n));
}

export function computeScenarios(
  profile: FarmProfile,
  crop: Crop,
): ScenarioAnalysis {
  const area10a = profile.areaM2 / M2_PER_10A;
  const areaPyeong = profile.areaM2 / M2_PER_PYEONG;
  const landValueManwon = (profile.areaM2 * profile.landPricePerM2) / 10000;
  const baseFarmIncome = crop.incomePer10a * area10a; // 만원/년 (고령보정 전)
  const elderly = profile.age >= 65;
  const capacity = laborCapacity(profile.age, crop.laborIntensity);

  // ── 1) 직접경작 ──
  const directIncome = baseFarmIncome * capacity;
  let directRisk = 25 + crop.laborIntensity * 20;
  if (profile.age >= 65) directRisk += 18;
  if (profile.age >= 72) directRisk += 12;
  if (profile.hasDebt) directRisk += 15;
  if (!profile.hasSpouse && elderly) directRisk += 8; // 고령 단독 노동
  directRisk = clamp(directRisk);
  const direct: ScenarioResult = {
    key: "direct",
    label: "직접경작",
    annualCashFlow: directIncome,
    riskScore: directRisk,
    riskLabel: riskLabelOf(directRisk),
    notes: [
      `${crop.name} 10a당 소득 ${crop.incomePer10a}만원 × ${area10a.toFixed(1)}(10a) = ${won(baseFarmIncome)}`,
      `노동 생산능력 계수 ${(capacity * 100).toFixed(0)}% 적용 → ${won(directIncome)}`,
      elderly ? "고령으로 노동 부담·연속성 리스크 상승" : "현 경영 유지",
    ],
    summary: elderly
      ? "현 경영 유지가 가능하나 고령 노동 부담이 큼"
      : "현 작목으로 직접 경작을 이어가는 안",
  };

  // ── 2) 임대 ──
  const leaseIncome = landValueManwon * LEASE_YIELD;
  let leaseRisk = 14;
  if (profile.hasDebt) leaseRisk += 6;
  leaseRisk = clamp(leaseRisk);
  const lease: ScenarioResult = {
    key: "lease",
    label: "임대",
    annualCashFlow: leaseIncome,
    riskScore: leaseRisk,
    riskLabel: riskLabelOf(leaseRisk),
    notes: [
      `농지 가치 ${won(landValueManwon)} × 임대수익률 ${(LEASE_YIELD * 100).toFixed(0)}% = ${won(leaseIncome)}/년`,
      "직접 노동 거의 없이 안정적 수입, 방치 위험 해소",
      "농지은행 임대수탁 연계 시 공실·미납 위험 완화",
    ],
    summary: "노동 없이 안정적 임대 수입, 고령 농가에 부담이 적음",
  };

  // ── 3) 청년농 승계 ──
  // 후계자(청년농)는 노동력 회복 → 고령보정 없이 full capacity.
  const intentFactor =
    profile.successionIntent === "yes"
      ? 1.0
      : profile.successionIntent === "unsure"
        ? 0.85
        : 0.7; // no → 외부 청년농 매칭 필요
  const successionIncome = baseFarmIncome * intentFactor;
  let successionRisk = 22 + crop.laborIntensity * 10;
  if (profile.successionIntent === "no") successionRisk += 22; // 승계자 확보 불확실
  else if (profile.successionIntent === "unsure") successionRisk += 10;
  if (!profile.hasChildren && profile.successionIntent !== "no")
    successionRisk += 6;
  successionRisk = clamp(successionRisk);
  const youngEligible = true; // 후계 청년농(만40세 미만 가정)
  const succession: ScenarioResult = {
    key: "succession",
    label: "청년농 승계",
    annualCashFlow: successionIncome,
    riskScore: successionRisk,
    riskLabel: riskLabelOf(successionRisk),
    notes: [
      `후계 청년농 full 노동력 기준 영농소득 ${won(baseFarmIncome)} × 승계의향계수 ${intentFactor.toFixed(2)} = ${won(successionIncome)}`,
      profile.successionIntent === "yes"
        ? "자녀/후계자 승계 의향 있음 → 가구 내 세대교체로 노동력 회복"
        : profile.successionIntent === "unsure"
          ? "승계 의향 불확실 → 가족 협의 또는 외부 청년농 매칭 병행"
          : "자녀 승계 의향 없음 → 농지은행 통한 외부 청년농 매칭 필요",
      youngEligible
        ? `청년농 정착지원금 별도: 월 110·100·90만원(1·2·3년차) · 3년 합계 약 ${won(YOUNG_FARMER_SUBSIDY_3YR)}`
        : "",
    ].filter(Boolean),
    summary: "농지를 청년농에게 넘겨 노동력을 회복하고 정책자금까지 연계",
  };

  // ── 4) 법인 전환 ──
  const corpGross = baseFarmIncome * CORP_EFFICIENCY;
  const corpIncome = corpGross - CORP_FIXED_COST;
  let corpRisk = 30;
  if (area10a < 5) corpRisk += 16; // 소규모 비효율
  if (profile.hasDebt) corpRisk += 10;
  corpRisk = clamp(corpRisk);
  const corporation: ScenarioResult = {
    key: "corporation",
    label: "법인 전환",
    annualCashFlow: corpIncome,
    riskScore: corpRisk,
    riskLabel: riskLabelOf(corpRisk),
    notes: [
      `규모·판로 효율 ${(CORP_EFFICIENCY * 100 - 100).toFixed(0)}% 가정: ${won(baseFarmIncome)} → ${won(corpGross)}`,
      `법인 운영 고정비 ${won(CORP_FIXED_COST)}/년 차감 → ${won(corpIncome)}`,
      area10a < 5
        ? "소규모 면적이라 법인 고정비 대비 효율이 낮음"
        : "면적이 충분해 규모화·고용 경영에 유리",
    ],
    summary: "법인화로 규모·판로·고용을 키우는 안(일정 규모 이상에서 유리)",
  };

  const results = [direct, lease, succession, corporation];

  // ── 추천: 위험조정 가치 최댓값 ──
  const scoreOf = (r: ScenarioResult) =>
    r.annualCashFlow * (1 - (r.riskScore / 100) * 0.5);
  let recommended = results[0];
  for (const r of results) if (scoreOf(r) > scoreOf(recommended)) recommended = r;

  // 농업인이 바로 이해할 수 있는 쉬운 말로 추천 이유를 적는다.
  const reasonParts: string[] = [];
  reasonParts.push(
    `수입과 안정성을 함께 보면 '${recommended.label}'${iGa(recommended.label)} 가장 나아요. 한 해 약 ${won(recommended.annualCashFlow)} 정도가 예상되고, 위험은 '${recommended.riskLabel}' 수준이에요.`,
  );
  if (elderly && recommended.key !== "direct") {
    reasonParts.push(
      "연세를 생각하면 직접 농사는 몸이 힘들 수 있어, 노동 부담을 줄이거나 안정적인 수입을 확보하는 쪽이 좋아요.",
    );
  }
  if (profile.successionIntent === "no" && elderly) {
    reasonParts.push(
      "물려줄 자녀가 없다면, 농지연금이나 농지은행 임대도 함께 알아보면 좋아요.",
    );
  }

  return {
    results,
    recommendedKey: recommended.key,
    recommendationReason: reasonParts.join(" "),
    area10a,
    areaPyeong,
    landValueManwon,
    baseFarmIncome,
    crop,
  };
}
