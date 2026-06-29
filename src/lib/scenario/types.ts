import type { Crop, ScenarioKey } from "@/lib/datasource/types";

/** 사용자 농가 프로필 (폼 입력 + 필지 데이터 결합) */
export interface FarmProfile {
  /** 나이(만) */
  age: number;
  /** 배우자 등 가구 노동력 동거 여부 */
  hasSpouse: boolean;
  /** 자녀 유무 */
  hasChildren: boolean;
  /** 자녀(또는 후계자) 승계 의향 */
  successionIntent: "yes" | "no" | "unsure";
  /** 부채 보유 여부 */
  hasDebt: boolean;
  /** 작목 ID */
  cropId: string;
  /** 농지 면적 (㎡) */
  areaM2: number;
  /** ㎡당 농지 시세 (원/㎡) */
  landPricePerM2: number;
  /** 지역 키 (정착점수·인프라 조회용) */
  regionKey: string;
}

export type RiskLabel = "낮음" | "중간" | "높음";

export interface ScenarioResult {
  key: ScenarioKey;
  label: string;
  /** 연 예상 현금흐름 (만원/년) */
  annualCashFlow: number;
  /** 리스크 점수 0~100 (낮을수록 안전) */
  riskScore: number;
  riskLabel: RiskLabel;
  /** 계산 근거/특징 (설명가능성) */
  notes: string[];
  /** 한 줄 요약 */
  summary: string;
}

export interface ScenarioAnalysis {
  results: ScenarioResult[];
  recommendedKey: ScenarioKey;
  recommendationReason: string;
  /** 면적 환산 */
  area10a: number;
  areaPyeong: number;
  /** 농지 가치 (만원) */
  landValueManwon: number;
  /** 직접경작 기준 연 영농소득 (만원, 고령보정 전) */
  baseFarmIncome: number;
  crop: Crop;
}
