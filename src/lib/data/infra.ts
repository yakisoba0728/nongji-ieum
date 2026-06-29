import type { RegionInfra } from "@/lib/datasource/types";

// 농어촌알리미 기반 지역 정착 여건(빈집·생활인프라·기반시설)을 모사한 예시 데이터.
// 실제로는 농어촌알리미 / 공공데이터포털 연동으로 동일 스키마를 채운다.
const ALRIMI = "농어촌알리미(예시) — 향후 공공데이터 연동 예정";

export const REGION_INFRA: RegionInfra[] = [
  {
    regionKey: "전북특별자치도 김제시",
    vacantHouses: 612,
    livingInfraScore: 64,
    ruralInfraScore: 82, // 평야 농업기반 우수
    source: ALRIMI,
  },
  {
    regionKey: "경상북도 영주시",
    vacantHouses: 489,
    livingInfraScore: 58,
    ruralInfraScore: 70,
    source: ALRIMI,
  },
  {
    regionKey: "충청북도 충주시",
    vacantHouses: 731,
    livingInfraScore: 67,
    ruralInfraScore: 68,
    source: ALRIMI,
  },
  {
    regionKey: "전라남도 담양군",
    vacantHouses: 854,
    livingInfraScore: 55,
    ruralInfraScore: 66,
    source: ALRIMI,
  },
  {
    regionKey: "강원특별자치도 양구군",
    vacantHouses: 396,
    livingInfraScore: 41,
    ruralInfraScore: 52, // 접경·고랭지, 인프라 약함
    source: ALRIMI,
  },
];
