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
  답: "bg-sky-100 text-sky-700",
  전: "bg-lime-100 text-lime-700",
  과수원: "bg-orange-100 text-orange-700",
  기타: "bg-stone-100 text-stone-600",
};

export function ParcelPicker({ parcels, selectedId, onSelect, onManual }: Props) {
  if (parcels.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-foreground/40">
        필지 데이터를 불러오는 중...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-baseline justify-between px-1">
          <p className="text-xs font-semibold text-foreground/70">
            지도에서 필지 선택
          </p>
          <p className="text-[10px] text-foreground/40">
            마커 클릭해 선택 · 향후 팜맵 지도 연동
          </p>
        </div>
        <ParcelMap
          parcels={parcels}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {parcels.map((p) => {
          const active = p.id === selectedId;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p)}
              className={`rounded-xl border bg-card p-4 text-left shadow-sm transition ${
                active
                  ? "border-brand ring-2 ring-brand/30"
                  : "border-black/10 hover:border-brand/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">
                  {p.sido.replace("특별자치도", "").replace("도", "")} {p.sigungu}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${jimokStyle[p.jimok]}`}
                >
                  {p.jimok}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-foreground/50">{p.address}</p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-foreground/70">
                <span>면적 {formatPyeong(p.areaM2 / 3.3058)}</span>
                <span>시세 {(p.landPricePerM2 / 10000).toFixed(1)}만원/㎡</span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={onManual}
        className="w-full rounded-xl border border-dashed border-black/15 py-3 text-sm font-medium text-foreground/50 transition hover:border-brand/40 hover:text-brand"
      >
        + 필지 없이 직접 입력하기
      </button>
    </div>
  );
}
