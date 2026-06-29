"use client";

import type { Parcel } from "@/lib/datasource/types";
import { formatPyeong } from "@/lib/format";
import { ParcelMap } from "./ParcelMap";

interface Props {
  parcels: Parcel[];
  selectedId: string | null;
  onSelect: (parcel: Parcel) => void;
  onManual: () => void;
}

const jimokStyle: Record<string, string> = {
  답: "border-field/40 bg-field/10 text-field",
  전: "border-loam/40 bg-loam/10 text-loam",
  과수원: "border-line bg-surface-sunk text-ink-soft",
  기타: "border-line bg-surface-sunk text-ink-faint",
};

export function ParcelPicker({ parcels, selectedId, onSelect, onManual }: Props) {
  if (parcels.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-ink-faint">
        필지 데이터를 불러오는 중…
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3.5 flex items-baseline justify-between border-b border-line pb-2">
        <div>
          <p className="eyebrow text-field">제1절</p>
          <h2 className="font-display mt-0.5 text-lg font-bold text-ink">
            필지 조회
          </h2>
        </div>
        <span className="data text-[11px] text-ink-faint">
          지도·목록에서 선택 · 향후 팜맵 연동
        </span>
      </div>

      <div className="reg cadastral p-2">
        <ParcelMap
          parcels={parcels}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {parcels.map((p) => {
          const active = p.id === selectedId;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p)}
              className={`reg p-4 text-left transition ${
                active
                  ? "border-seal ring-1 ring-seal/30"
                  : "hover:border-field/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  {p.sido.replace("특별자치도", "").replace("도", "")} {p.sigungu}
                </span>
                <span
                  className={`data rounded-[3px] border px-1.5 py-0.5 text-[10px] ${jimokStyle[p.jimok]}`}
                >
                  {p.jimok}
                </span>
              </div>
              <p className="data mt-1 text-[10px] text-ink-faint">
                PNU {p.id}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-ink-faint">
                {p.address}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2 text-[11px] text-ink-soft">
                <span className="data">{formatPyeong(p.areaM2 / 3.3058)}</span>
                <span className="data">
                  시세 {(p.landPricePerM2 / 10000).toFixed(1)}만/㎡
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={onManual}
        className="mt-3.5 w-full rounded-[3px] border border-dashed border-line-strong py-3 text-sm text-ink-faint transition hover:border-field/50 hover:text-field"
      >
        + 필지 없이 직접 입력
      </button>
    </div>
  );
}
