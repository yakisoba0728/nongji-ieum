import type { Crop } from "@/lib/datasource/types";

// 작목별 10a당 소득 — 실제 공개 통계 기반.
// 과수·시설·노지 작목: 농촌진흥청 2024년도 농산물소득조사(10a당 소득, 만원).
// 벼: 통계청 2024년산 논벼 생산비조사(총수입 115.3만/10a, 순수익 27.1만/10a).
//     비교 일관성을 위해 소득(=총수입-경영비)을 약 58만원/10a로 추정 표기.
// laborIntensity는 의사결정 보정을 위한 모델 파라미터(휴리스틱)이며 통계 수치가 아님.
const RDA = "농촌진흥청 2024 농산물소득조사 (10a당 소득)";

export const CROPS: Crop[] = [
  {
    id: "rice",
    name: "벼(쌀)",
    category: "식량",
    incomePer10a: 58,
    grossPer10a: 115,
    laborIntensity: 0.45,
    source: "통계청 2024 논벼 생산비조사 (소득=총수입-경영비 추정)",
  },
  {
    id: "apple",
    name: "사과",
    category: "과수",
    incomePer10a: 511,
    laborIntensity: 0.7,
    source: RDA,
  },
  {
    id: "pear",
    name: "배",
    category: "과수",
    incomePer10a: 432,
    laborIntensity: 0.7,
    source: RDA,
  },
  {
    id: "grape",
    name: "포도(노지)",
    category: "과수",
    incomePer10a: 548,
    laborIntensity: 0.75,
    source: RDA,
  },
  {
    id: "blueberry",
    name: "블루베리",
    category: "과수",
    incomePer10a: 646,
    laborIntensity: 0.6,
    source: RDA,
  },
  {
    id: "tomato",
    name: "토마토(수경)",
    category: "시설채소",
    incomePer10a: 1764,
    laborIntensity: 0.9,
    source: RDA,
  },
  {
    id: "strawberry",
    name: "딸기(수경)",
    category: "시설채소",
    incomePer10a: 1500,
    laborIntensity: 0.95,
    source: RDA,
  },
  {
    id: "cucumber",
    name: "오이(시설)",
    category: "시설채소",
    incomePer10a: 1288,
    laborIntensity: 0.9,
    source: RDA,
  },
  {
    id: "eggplant",
    name: "가지(시설)",
    category: "시설채소",
    incomePer10a: 1509,
    laborIntensity: 0.85,
    source: RDA,
  },
  {
    id: "rose",
    name: "장미(시설)",
    category: "화훼",
    incomePer10a: 1383,
    laborIntensity: 0.9,
    source: RDA,
  },
];
