"use client";

import { useEffect, useRef } from "react";
import type * as LeafletNS from "leaflet";
import type { Parcel } from "@/lib/datasource/types";
import { formatPyeong } from "@/lib/format";

interface Props {
  parcels: Parcel[];
  selectedId: string | null;
  onSelect: (parcel: Parcel) => void;
}

const BRAND = "#2f7d52";
const BRAND_SOFT = "#7bb094";

function styleFor(active: boolean): LeafletNS.CircleMarkerOptions {
  return {
    radius: active ? 11 : 8,
    color: "#ffffff",
    weight: active ? 3 : 2,
    fillColor: active ? BRAND : BRAND_SOFT,
    fillOpacity: 1,
  };
}

export function ParcelMap({ parcels, selectedId, onSelect }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const markersRef = useRef<Record<string, LeafletNS.CircleMarker>>({});
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // 지도 초기화 + 마커 (필지 로드 후 1회)
  useEffect(() => {
    if (mapRef.current || parcels.length === 0 || !elRef.current) return;
    let cancelled = false;

    (async () => {
      const leaflet = await import("leaflet");
      const L = (leaflet.default ?? leaflet) as typeof import("leaflet");
      if (cancelled || !elRef.current || mapRef.current) return;

      const map = L.map(elRef.current, {
        scrollWheelZoom: false,
        attributionControl: true,
      });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 18,
      }).addTo(map);

      for (const p of parcels) {
        const marker = L.circleMarker(p.latlng, styleFor(p.id === selectedId))
          .addTo(map)
          .bindTooltip(
            `${p.sigungu} · ${p.jimok} · ${formatPyeong(p.areaM2 / 3.3058)}`,
            { direction: "top", offset: [0, -6] },
          );
        marker.on("click", () => onSelectRef.current(p));
        markersRef.current[p.id] = marker;
      }

      const bounds = L.latLngBounds(parcels.map((p) => p.latlng));
      map.fitBounds(bounds, { padding: [40, 40] });
    })();

    return () => {
      cancelled = true;
    };
  }, [parcels, selectedId]);

  // 선택 변경 시 마커 강조 갱신
  useEffect(() => {
    for (const [id, marker] of Object.entries(markersRef.current)) {
      marker.setStyle(styleFor(id === selectedId));
    }
  }, [selectedId]);

  // 언마운트 시 지도 정리
  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  return (
    <div
      ref={elRef}
      className="h-[300px] w-full overflow-hidden rounded-xl border border-black/10 bg-emerald-50"
      role="application"
      aria-label="필지 위치 지도"
    />
  );
}
