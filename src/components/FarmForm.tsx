"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Crop, Parcel } from "@/lib/datasource/types";
import type { FarmProfile } from "@/lib/scenario/types";
import { formatPyeong } from "@/lib/format";

interface Props {
  crops: Crop[];
  parcels: Parcel[];
  parcel: Parcel | null;
  onSubmit: (profile: FarmProfile) => void;
  onBack: () => void;
}

const M2_PER_PYEONG = 3.3058;

function regionKeyOf(p: Parcel) {
  return `${p.sido} ${p.sigungu}`;
}

export function FarmForm({ crops, parcels, parcel, onSubmit, onBack }: Props) {
  const regions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of parcels) seen.set(regionKeyOf(p), p.address.split(" ").slice(0, 2).join(" "));
    return [...seen.entries()].map(([key, label]) => ({ key, label }));
  }, [parcels]);

  const [age, setAge] = useState(parcel ? 68 : 45);
  const [hasSpouse, setHasSpouse] = useState(true);
  const [hasChildren, setHasChildren] = useState(true);
  const [successionIntent, setSuccessionIntent] =
    useState<FarmProfile["successionIntent"]>("unsure");
  const [hasDebt, setHasDebt] = useState(false);
  const [cropId, setCropId] = useState(
    parcel?.currentCropId ?? parcel?.suitableCropIds[0] ?? crops[0]?.id ?? "",
  );
  const [areaM2, setAreaM2] = useState(parcel?.areaM2 ?? 3300);
  const [regionKey, setRegionKey] = useState(
    parcel ? regionKeyOf(parcel) : regions[0]?.key ?? "",
  );
  const [landPricePerM2, setLandPricePerM2] = useState(
    parcel?.landPricePerM2 ?? 30000,
  );

  const submit = () => {
    onSubmit({
      age,
      hasSpouse,
      hasChildren,
      successionIntent,
      hasDebt,
      cropId,
      areaM2,
      landPricePerM2,
      regionKey,
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <button
        onClick={onBack}
        className="mb-3 text-xs font-medium text-foreground/50 hover:text-foreground"
      >
        ← 필지 다시 선택
      </button>
      <div className="rounded-2xl border border-black/10 bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-foreground">농가 정보 입력</h2>
        <p className="mt-1 text-xs text-foreground/50">
          {parcel
            ? `선택 필지: ${parcel.address}`
            : "필지 없이 직접 입력 모드입니다."}
        </p>

        <div className="mt-5 space-y-5">
          {/* 나이 */}
          <Field label="농가주 나이 (만)">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={25}
                max={85}
                value={age}
                onChange={(e) => setAge(+e.target.value)}
                className="flex-1 accent-brand"
              />
              <span className="w-14 text-right text-sm font-semibold text-brand-dark">
                {age}세
              </span>
            </div>
          </Field>

          {/* 작목 + 면적 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="작목">
              <select
                value={cropId}
                onChange={(e) => setCropId(e.target.value)}
                className="input"
              >
                {crops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (10a당 {c.incomePer10a}만원)
                  </option>
                ))}
              </select>
            </Field>
            <Field label={`농지 면적 (㎡) · ${formatPyeong(areaM2 / M2_PER_PYEONG)}`}>
              <input
                type="number"
                min={100}
                step={100}
                value={areaM2}
                onChange={(e) => setAreaM2(Math.max(100, +e.target.value))}
                className="input"
              />
            </Field>
          </div>

          {/* 지역 + 시세 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="지역">
              <select
                value={regionKey}
                onChange={(e) => setRegionKey(e.target.value)}
                disabled={!!parcel}
                className="input disabled:opacity-60"
              >
                {regions.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="농지 시세 (원/㎡)">
              <input
                type="number"
                min={1000}
                step={1000}
                value={landPricePerM2}
                onChange={(e) => setLandPricePerM2(Math.max(1000, +e.target.value))}
                className="input"
              />
            </Field>
          </div>

          {/* 자녀 승계 의향 */}
          <Field label="자녀(후계자) 승계 의향">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["yes", "있음"],
                  ["unsure", "미정"],
                  ["no", "없음"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSuccessionIntent(val)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    successionIntent === val
                      ? "border-brand bg-brand/10 text-brand-dark"
                      : "border-black/10 text-foreground/60 hover:border-brand/40"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>

          {/* 토글들 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Toggle label="배우자 동거" checked={hasSpouse} onChange={setHasSpouse} />
            <Toggle label="자녀 있음" checked={hasChildren} onChange={setHasChildren} />
            <Toggle label="부채 있음" checked={hasDebt} onChange={setHasDebt} />
          </div>
        </div>

        <button
          onClick={submit}
          className="mt-6 w-full rounded-xl bg-brand py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
        >
          4가지 시나리오 분석하기 →
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-foreground/70">
        {label}
      </span>
      {children}
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
        checked
          ? "border-brand bg-brand/10 text-brand-dark"
          : "border-black/10 text-foreground/50"
      }`}
    >
      <span className="font-medium">{label}</span>
      <span
        className={`relative h-5 w-9 rounded-full transition ${
          checked ? "bg-brand" : "bg-black/15"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
