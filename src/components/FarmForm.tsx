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
    for (const p of parcels)
      seen.set(regionKeyOf(p), p.address.split(" ").slice(0, 2).join(" "));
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
        className="data mb-3 text-xs text-ink-faint hover:text-ink"
      >
        ← 필지 다시 선택
      </button>
      <div className="reg cadastral p-5 sm:p-7">
        <p className="eyebrow text-field">제2절 · 입력</p>
        <h2 className="font-display mt-1 text-xl font-bold text-ink">
          농가 경영 조사서
        </h2>
        <p className="mt-1 text-[12px] text-ink-faint">
          {parcel ? `대상 필지 · ${parcel.address}` : "필지 없이 직접 입력"}
        </p>

        <div className="mt-6 space-y-5">
          <Field label="농가주 나이 (만)">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={25}
                max={85}
                value={age}
                onChange={(e) => setAge(+e.target.value)}
                className="h-1 flex-1 accent-field"
              />
              <span className="data w-14 text-right text-sm font-semibold text-field">
                {age}세
              </span>
            </div>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="작목">
              <select
                value={cropId}
                onChange={(e) => setCropId(e.target.value)}
                className="input"
              >
                {crops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · 10a당 {c.incomePer10a}만원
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
                className="input data"
              />
            </Field>
          </div>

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
                onChange={(e) =>
                  setLandPricePerM2(Math.max(1000, +e.target.value))
                }
                className="input data"
              />
            </Field>
          </div>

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
                  className={`rounded-[3px] border px-3 py-2 text-sm transition ${
                    successionIntent === val
                      ? "border-field bg-field/10 font-semibold text-field"
                      : "border-line text-ink-soft hover:border-field/50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Toggle label="배우자 동거" checked={hasSpouse} onChange={setHasSpouse} />
            <Toggle label="자녀 있음" checked={hasChildren} onChange={setHasChildren} />
            <Toggle label="부채 있음" checked={hasDebt} onChange={setHasDebt} />
          </div>
        </div>

        <button
          onClick={submit}
          className="mt-7 w-full rounded-[3px] bg-field py-3 text-sm font-semibold text-surface transition hover:bg-field-bright"
        >
          네 갈래로 판단하기 →
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-medium text-ink-soft">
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
      className={`flex items-center justify-between rounded-[3px] border px-3 py-2 text-sm transition ${
        checked
          ? "border-field bg-field/10 text-field"
          : "border-line text-ink-faint"
      }`}
    >
      <span className="font-medium">{label}</span>
      <span
        className={`relative h-5 w-9 rounded-full transition ${
          checked ? "bg-field" : "bg-line-strong"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-surface transition-transform ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
