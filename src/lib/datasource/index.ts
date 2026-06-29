import { PARCELS } from "@/lib/data/parcels";
import { CROPS } from "@/lib/data/crops";
import { POLICIES } from "@/lib/data/policies";
import { REGION_INFRA } from "@/lib/data/infra";
import type { DataSource } from "./types";

export * from "./types";

// 현재 구현: 내장 샘플 데이터.
// async 시그니처를 유지하므로, 향후 OpenApiDataSource(팜맵/농어촌알리미/농식품포털)를
// 만들어 getDataSource()만 교체하면 화면·계산 코드 변경 없이 실시간 연동으로 전환된다.
class SampleDataSource implements DataSource {
  async listParcels() {
    return PARCELS;
  }
  async getParcel(id: string) {
    return PARCELS.find((p) => p.id === id) ?? null;
  }
  async listCrops() {
    return CROPS;
  }
  async getCrop(id: string) {
    return CROPS.find((c) => c.id === id) ?? null;
  }
  async listPolicies() {
    return POLICIES;
  }
  async getRegionInfra(regionKey: string) {
    return REGION_INFRA.find((r) => r.regionKey === regionKey) ?? null;
  }
}

const sampleDataSource = new SampleDataSource();

/** 데이터 소스 진입점. 향후 환경변수로 sample ↔ openapi 구현체를 전환한다. */
export function getDataSource(): DataSource {
  return sampleDataSource;
}
