import type { Policy } from "@/lib/datasource/types";

// 정책자금/지원사업 — 실제 사업 기준(2024~2025 공고 기준)으로 요약한 예시 데이터.
// 실제 서비스에서는 농식품 공공데이터 포털 / 농어촌알리미 Open API로 최신 공고를 매핑한다.
const PORTAL = "농식품 공공데이터 포털 / 농어촌알리미(예시) — 향후 Open API 연동 예정";

export const POLICIES: Policy[] = [
  {
    id: "young-farmer-settlement",
    name: "청년창업농 영농정착지원사업",
    agency: "농림축산식품부",
    summary:
      "만 18~40세 미만, 독립경영 3년 이하 청년농에게 영농 정착 생활안정 자금을 매월 지원",
    benefitType: "보조금",
    benefit: "월 110·100·90만원(1·2·3년차) · 최장 3년",
    eligibility: { maxAge: 39 },
    relatedScenarios: ["succession", "direct"],
    source: "농림축산식품부 2025 청년농업인 영농정착지원사업 시행지침",
  },
  {
    id: "successor-farmer",
    name: "후계농업경영인 육성사업",
    agency: "농림축산식품부",
    summary: "만 18~50세 미만 후계농에게 농지·시설 마련 저리 융자 지원",
    benefitType: "융자",
    benefit: "최대 5억원 · 연 1.5% · 5년 거치 20년 상환(융자)",
    eligibility: { maxAge: 49 },
    relatedScenarios: ["succession", "corporation"],
    source: "농림축산식품부 2025 후계농업경영인 육성사업 시행지침",
  },
  {
    id: "young-farmer-land",
    name: "농지은행 청년농 맞춤형 농지지원",
    agency: "한국농어촌공사 농지은행",
    summary: "청년농에게 비축 농지를 우선 임대·매매 지원하여 초기 농지 확보 부담 완화",
    benefitType: "농지지원",
    benefit: "비축농지 우선 임대(장기) · 임대 후 매도 연계",
    eligibility: { maxAge: 45 },
    relatedScenarios: ["succession"],
    source: PORTAL,
  },
  {
    id: "farmland-pension",
    name: "농지연금",
    agency: "한국농어촌공사 농지은행",
    summary:
      "만 60세 이상·영농경력 5년 이상이 농지를 담보로 매월 연금 수령. 담보 평가액은 개별공시지가 100% 또는 감정가 90% 기준 (예: 70세·평가액 1억원, 종신정액형 월 약 40만원)",
    benefitType: "연금",
    benefit: "종신 월연금 · 월 최대 300만원 · 농지 계속 경작/임대 가능",
    eligibility: { minAge: 60, forNoSuccessor: true },
    relatedScenarios: ["lease", "direct"],
    source: "한국농어촌공사 농지은행 농지연금 (fbo.or.kr)",
  },
  {
    id: "retirement-direct-payment",
    name: "농지은행 경영이양(은퇴) 직불",
    agency: "농림축산식품부 · 농지은행",
    summary: "고령 은퇴 농업인이 농지를 매도·장기임대수탁하면 경영이양 직불금 지급",
    benefitType: "직불금",
    benefit: "농지 매도/장기임대수탁 시 면적당 경영이양 직불금",
    eligibility: { minAge: 65, forNoSuccessor: true },
    relatedScenarios: ["lease", "succession"],
    source: PORTAL,
  },
  {
    id: "farmland-bank-lease",
    name: "농지은행 농지매입·임대수탁",
    agency: "한국농어촌공사 농지은행",
    summary: "고령·이농 농가의 농지를 매입·비축하거나 임대수탁하여 안정적 임대 운영",
    benefitType: "농지지원",
    benefit: "농지 매입(비축) 또는 임대수탁으로 방치 위험 해소",
    eligibility: { minAge: 60 },
    relatedScenarios: ["lease"],
    source: PORTAL,
  },
  {
    id: "farm-rescue-fund",
    name: "농업경영회생자금",
    agency: "농림축산식품부",
    summary: "부채·경영위기 농가의 고금리 부채를 저리로 대환하여 경영 정상화 지원",
    benefitType: "융자",
    benefit: "기존 부채 저리 대환 융자 · 상환 유예",
    eligibility: { helpfulWithDebt: true },
    relatedScenarios: ["direct", "corporation"],
    source: PORTAL,
  },
];
