// 도메인 타입 — 실제 공공데이터(팜맵, 농진청 소득조사, 농식품 정책자금, 농어촌알리미)의
// 필드 형태를 모사한다. 현재는 내장 샘플로 채우고, 향후 Open API 응답을 같은 타입으로 매핑한다.

/** 금액 단위는 만원(10,000원). 면적 단위는 ㎡. */

/** 팜맵 필지 정보 */
export interface Parcel {
  /** 필지 고유 ID (팜맵 PNU 대체) */
  id: string;
  /** 행정구역 주소 */
  address: string;
  /** 시/도 */
  sido: string;
  /** 시/군/구 */
  sigungu: string;
  /** 지목 (전/답/과수원 등) */
  jimok: "전" | "답" | "과수원" | "기타";
  /** 면적 (㎡) */
  areaM2: number;
  /** 현재(또는 직전) 재배 작목 코드 */
  currentCropId: string | null;
  /** 이 필지에 적합한 작목 코드 목록 (작목 적합도) */
  suitableCropIds: string[];
  /** ㎡당 농지 시세 (원/㎡) — 예시 시세 */
  landPricePerM2: number;
  /** 지도 표시용 좌표 [위도, 경도] */
  latlng: [number, number];
  /** 데이터 출처 */
  source: string;
}

/** 작목별 소득/생산비 통계 */
export interface Crop {
  id: string;
  name: string;
  /** 재배 유형 */
  category: "식량" | "노지채소" | "과수" | "시설채소" | "화훼" | "특용";
  /** 10a(1,000㎡)당 연 소득 (만원) — 총수입 - 경영비 */
  incomePer10a: number;
  /** 10a당 총수입 (만원) — 공개된 작목만 기재(선택) */
  grossPer10a?: number;
  /** 노동 집약도 0~1 (1=매우 노동집약) — 고령 농가 적합도/리스크에 사용 */
  laborIntensity: number;
  /** 데이터 출처 */
  source: string;
}

/** 정책자금 / 지원사업 */
export interface Policy {
  id: string;
  name: string;
  /** 주관 */
  agency: string;
  /** 한 줄 요약 */
  summary: string;
  /** 지원 형태 */
  benefitType: "보조금" | "융자" | "직불금" | "연금" | "농지지원";
  /** 핵심 혜택 (표시용 문자열) */
  benefit: string;
  /** 자격 조건 (룰 평가용) */
  eligibility: PolicyEligibility;
  /** 연계 시나리오 키 */
  relatedScenarios: ScenarioKey[];
  /** 데이터 출처 */
  source: string;
}

export interface PolicyEligibility {
  minAge?: number;
  maxAge?: number;
  /** 자녀 승계 의향이 있어야 하는지 */
  requiresSuccessionIntent?: boolean;
  /** 자녀 승계 의향이 없을 때 적합한지(외부 매칭형) */
  forNoSuccessor?: boolean;
  /** 부채 보유자에게 특히 유효 */
  helpfulWithDebt?: boolean;
}

/** 농어촌알리미 지역 정착 인프라 */
export interface RegionInfra {
  /** 시군구 키 ("전북 김제시" 등) */
  regionKey: string;
  /** 빈집 수 (귀농 정착 가능 주택 후보) */
  vacantHouses: number;
  /** 생활 인프라 점수 0~100 (병원/마트/금융 접근성) */
  livingInfraScore: number;
  /** 농촌 기반시설 점수 0~100 (용수/도로/농기계 등) */
  ruralInfraScore: number;
  source: string;
}

export type ScenarioKey = "direct" | "lease" | "succession" | "corporation";

// ── 어댑터 인터페이스 ──────────────────────────────────────────────
// UI/로직은 이 인터페이스에만 의존한다. 현재 구현은 내장 샘플,
// 향후 Open API 구현체를 끼우면 화면/계산 코드 변경 없이 교체된다.
export interface DataSource {
  listParcels(): Promise<Parcel[]>;
  getParcel(id: string): Promise<Parcel | null>;
  listCrops(): Promise<Crop[]>;
  getCrop(id: string): Promise<Crop | null>;
  listPolicies(): Promise<Policy[]>;
  getRegionInfra(regionKey: string): Promise<RegionInfra | null>;
}
