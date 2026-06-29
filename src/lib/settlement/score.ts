import type { RegionInfra } from "@/lib/datasource/types";

export interface SettlementBreakdownItem {
  label: string;
  value: number; // 0~100
  weight: number;
  note: string;
}

export interface SettlementScore {
  score: number; // 0~100
  grade: "우수" | "보통" | "미흡";
  breakdown: SettlementBreakdownItem[];
}

// 농어촌알리미 인프라 데이터로 귀농 정착 가능성 점수를 산출한다.
// 빈집은 '주거 확보 용이성'으로 환산(귀농 시 거주할 집을 구하기 쉬운 정도).
export function computeSettlementScore(infra: RegionInfra): SettlementScore {
  const housingScore = Math.min(100, Math.round(infra.vacantHouses / 10));

  const breakdown: SettlementBreakdownItem[] = [
    {
      label: "주거 확보 용이성",
      value: housingScore,
      weight: 0.3,
      note: `빈집 ${infra.vacantHouses.toLocaleString()}호 → 정착 주택 후보 확보 용이`,
    },
    {
      label: "생활 인프라",
      value: infra.livingInfraScore,
      weight: 0.4,
      note: "병원·마트·금융 등 생활 접근성",
    },
    {
      label: "농촌 기반시설",
      value: infra.ruralInfraScore,
      weight: 0.3,
      note: "용수·도로·농기계 등 영농 기반",
    },
  ];

  const score = Math.round(
    breakdown.reduce((sum, b) => sum + b.value * b.weight, 0),
  );
  const grade = score >= 70 ? "우수" : score >= 50 ? "보통" : "미흡";

  return { score, grade, breakdown };
}
