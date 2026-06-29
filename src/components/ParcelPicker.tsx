"use client";

import type { Parcel } from "@/lib/datasource/types";
import { formatPyeong } from "@/lib/format";

interface Props {
  parcels: Parcel[];
  selectedId: string | null;
  onSelect: (parcel: Parcel) => void;
  onManual: () => void;
}

// 위경도 → SVG 좌표 (남한 대략 범위)
const LNG_MIN = 125.5;
const LNG_MAX = 129.8;
const LAT_MIN = 34.6;
const LAT_MAX = 38.7;
const W = 240;
const H = 320;

function project(lat: number, lng: number): [number, number] {
  const x = 24 + ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * (W - 48);
  const y = 20 + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (H - 40);
  return [x, y];
}

const jimokStyle: Record<string, string> = {
  답: "bg-sky-100 text-sky-700",
  전: "bg-lime-100 text-lime-700",
  과수원: "bg-orange-100 text-orange-700",
  기타: "bg-stone-100 text-stone-600",
};

export function ParcelPicker({ parcels, selectedId, onSelect, onManual }: Props) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[260px_1fr]">
      {/* 핀 맵 */}
      <div className="rounded-2xl border border-black/10 bg-card p-3 shadow-sm">
        <p className="mb-1 px-1 text-xs font-semibold text-foreground/70">
          샘플 필지 위치
        </p>
        <p className="mb-2 px-1 text-[10px] text-foreground/40">
          데모용 위치 · 향후 팜맵 지도 연동
        </p>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full rounded-xl bg-gradient-to-b from-emerald-50 to-sky-50"
          role="img"
          aria-label="필지 위치 지도"
        >
          {parcels.map((p) => {
            const [x, y] = project(p.latlng[0], p.latlng[1]);
            const active = p.id === selectedId;
            return (
              <g
                key={p.id}
                className="cursor-pointer"
                onClick={() => onSelect(p)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={active ? 9 : 6}
                  className={active ? "fill-brand" : "fill-brand/50"}
                  stroke="#fff"
                  strokeWidth={2}
                />
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  className={`text-[9px] ${active ? "fill-brand-dark font-bold" : "fill-foreground/50"}`}
                >
                  {p.sigungu}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 필지 카드 */}
      <div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {parcels.map((p) => {
            const active = p.id === selectedId;
            return (
              <button
                key={p.id}
                onClick={() => onSelect(p)}
                className={`rounded-xl border p-4 text-left shadow-sm transition ${
                  active
                    ? "border-brand ring-2 ring-brand/30"
                    : "border-black/10 hover:border-brand/40"
                } bg-card`}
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
          className="mt-3 w-full rounded-xl border border-dashed border-black/15 py-3 text-sm font-medium text-foreground/50 transition hover:border-brand/40 hover:text-brand"
        >
          + 필지 없이 직접 입력하기
        </button>
      </div>
    </div>
  );
}
