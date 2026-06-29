import type { FarmProfile, ScenarioAnalysis } from "@/lib/scenario/types";
import type { PolicyMatch } from "@/lib/policy/match";
import type { SettlementScore } from "@/lib/settlement/score";

/** 상담 리포트 생성에 필요한 입력 (클라이언트가 계산해 서버로 전달) */
export interface ReportInput {
  profile: FarmProfile;
  analysis: ScenarioAnalysis;
  policies: PolicyMatch[];
  settlement: SettlementScore | null;
  parcelAddress?: string;
}
