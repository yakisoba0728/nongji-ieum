import type { Parcel } from "@/lib/datasource/types";

// 팜맵 필지 기본 정보를 모사한 예시 데이터.
// 실제 서비스에서는 팜맵 Open API(필지 PNU, 면적, 지목, 재배작목)로 동일 스키마를 채운다.
// landPricePerM2(농지 시세)는 지역 분위기를 반영한 예시 시세이며 실거래가가 아니다.
const FARMMAP = "팜맵 필지정보(예시) — 향후 팜맵 Open API 연동 예정";

export const PARCELS: Parcel[] = [
  {
    id: "4135010200-0042",
    address: "전북특별자치도 김제시 부량면 신용리 42",
    sido: "전북특별자치도",
    sigungu: "김제시",
    jimok: "답",
    areaM2: 9900, // 약 3,000평 (논)
    currentCropId: "rice",
    suitableCropIds: ["rice"],
    landPricePerM2: 30000,
    latlng: [35.7613, 126.8567],
    source: FARMMAP,
  },
  {
    id: "4721010300-0117",
    address: "경상북도 영주시 부석면 소천리 117",
    sido: "경상북도",
    sigungu: "영주시",
    jimok: "과수원",
    areaM2: 6600, // 약 2,000평 (사과 과수원)
    currentCropId: "apple",
    suitableCropIds: ["apple", "pear"],
    landPricePerM2: 52000,
    latlng: [36.9921, 128.6815],
    source: FARMMAP,
  },
  {
    id: "4313010500-0088",
    address: "충청북도 충주시 산척면 송강리 88",
    sido: "충청북도",
    sigungu: "충주시",
    jimok: "과수원",
    areaM2: 4950, // 약 1,500평
    currentCropId: "grape",
    suitableCropIds: ["grape", "apple", "blueberry"],
    landPricePerM2: 45000,
    latlng: [37.0469, 127.9325],
    source: FARMMAP,
  },
  {
    id: "4682010700-0205",
    address: "전라남도 담양군 대전면 행성리 205",
    sido: "전라남도",
    sigungu: "담양군",
    jimok: "전",
    areaM2: 3300, // 약 1,000평 (시설 적합)
    currentCropId: "strawberry",
    suitableCropIds: ["strawberry", "tomato", "cucumber"],
    landPricePerM2: 38000,
    latlng: [35.3214, 126.9881],
    source: FARMMAP,
  },
  {
    id: "5103025000-0061",
    address: "강원특별자치도 양구군 방산면 송현리 61",
    sido: "강원특별자치도",
    sigungu: "양구군",
    jimok: "전",
    areaM2: 5280, // 약 1,600평 (고랭지)
    currentCropId: null,
    suitableCropIds: ["blueberry", "eggplant", "tomato"],
    landPricePerM2: 22000,
    latlng: [38.2197, 127.9897],
    source: FARMMAP,
  },
];
