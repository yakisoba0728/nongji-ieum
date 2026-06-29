"use client";

import type { Parcel } from "@/lib/datasource/types";
import {
  KOREA_VIEWBOX,
  KOREA_PROVINCES,
  projectKorea,
} from "@/lib/data/koreaGeo";

interface Props {
  parcels: Parcel[];
  selectedId: string | null;
  onSelect: (parcel: Parcel) => void;
}

export function KoreaMap({ parcels, selectedId, onSelect }: Props) {
  return (
    <svg
      viewBox={KOREA_VIEWBOX}
      className="h-auto w-full"
      role="img"
      aria-label="대한민국 농지 위치"
    >
      <defs>
        <filter id="pin-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow
            dx="0"
            dy="1"
            stdDeviation="1.2"
            floodColor="#1b2440"
            floodOpacity="0.28"
          />
        </filter>
      </defs>

      {/* 국토 */}
      <g>
        {KOREA_PROVINCES.map((prov) => (
          <path
            key={prov.name}
            d={prov.d}
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth={0.8}
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* 필지 핀 */}
      <g>
        {parcels.map((p) => {
          const [x, y] = projectKorea(p.latlng[1], p.latlng[0]);
          const active = p.id === selectedId;
          return (
            <g
              key={p.id}
              transform={`translate(${x} ${y})`}
              className="cursor-pointer"
              onClick={() => onSelect(p)}
            >
              {/* 넉넉한 터치 영역 */}
              <circle r={12} fill="transparent" />
              {active && (
                <circle
                  r={11}
                  fill="var(--accent)"
                  opacity={0.18}
                  className="map-pulse"
                />
              )}
              <circle
                r={active ? 6.5 : 4.5}
                fill={active ? "var(--accent)" : "var(--primary)"}
                stroke="#fff"
                strokeWidth={active ? 2 : 1.6}
                filter="url(#pin-shadow)"
              />
              <text
                x={0}
                y={active ? -12 : -9}
                textAnchor="middle"
                fontSize={active ? 10 : 8.5}
                fontWeight={active ? 700 : 500}
                fill={active ? "var(--ink)" : "var(--faint)"}
                style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 2.6 }}
              >
                {p.sigungu}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
