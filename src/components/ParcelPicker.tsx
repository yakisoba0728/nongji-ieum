"use client";

import type { Parcel } from "@/lib/datasource/types";
import { formatPyeong } from "@/lib/format";
import { KoreaMap } from "./KoreaMap";

interface Props {
  parcels: Parcel[];
  selectedId: string | null;
  onSelect: (parcel: Parcel) => void;
  onManual: () => void;
}

const jimokChip: Record<string, string> = {
  답: "bg-primary-tint text-primary",
  전: "bg-accent-tint text-accent",
  과수원: "bg-[#e2f3ec] text-ok",
  기타: "bg-sunk text-soft",
};

function Chevron() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      className="shrink-0 text-faint"
      aria-hidden
    >
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ParcelPicker({ parcels, selectedId, onSelect, onManual }: Props) {
  return (
    <div className="px-4 pt-3 pb-8">
      <h2 className="text-[22px] font-extrabold leading-snug text-ink">
        땅을 어떻게 이어갈지,
        <br />한 화면에서 비교해요
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-soft">
        농지를 고르면 직접경작·임대·청년농승계·법인전환을 견줘 가장 합리적인 길을
        알려드려요.
      </p>

      {parcels.length === 0 ? (
        <div className="mt-4 flex h-72 items-center justify-center rounded-2xl border border-line bg-surface text-sm text-faint">
          농지 정보를 불러오는 중…
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-2xl border border-line bg-sunk p-3">
            <KoreaMap
              parcels={parcels}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          </div>

          <div className="mt-6 mb-2.5">
            <p className="text-[16px] font-bold text-ink">농지를 선택하세요</p>
            <p className="mt-0.5 text-[13px] text-faint">
              지도나 아래 목록에서 농지를 눌러주세요 · {parcels.length}곳
            </p>
          </div>

          <div className="space-y-2.5">
            {parcels.map((p) => {
              const active = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className={`flex w-full items-center gap-3 rounded-2xl border bg-surface p-4 text-left transition active:scale-[0.99] ${
                    active
                      ? "border-primary ring-2 ring-primary/15"
                      : "border-line"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-bold text-ink">
                        {p.sido.replace("특별자치도", "").replace("도", "")}{" "}
                        {p.sigungu}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${jimokChip[p.jimok]}`}
                      >
                        {p.jimok}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[13px] text-soft">
                      {p.address}
                    </p>
                    <p className="num mt-1.5 text-[13px] text-soft">
                      {formatPyeong(p.areaM2 / 3.3058)} · 평당{" "}
                      {((p.landPricePerM2 * 3.3058) / 10000).toFixed(1)}만원
                    </p>
                  </div>
                  <Chevron />
                </button>
              );
            })}
          </div>

          <button
            onClick={onManual}
            className="mt-3 w-full rounded-2xl border border-dashed border-line py-3.5 text-sm font-medium text-soft transition active:bg-sunk"
          >
            농지 없이 직접 입력할게요
          </button>
        </>
      )}
    </div>
  );
}
