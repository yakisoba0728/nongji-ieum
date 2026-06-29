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

export function FarmForm({ crops, parcels, parcel, onSubmit }: Props) {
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

  const submit = () =>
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

  return (
    <>
      <div className="px-4 pt-3 pb-32">
        <p className="text-[13px] text-soft">
          {parcel ? (
            <>
              <span className="font-medium text-ink">{parcel.sigungu}</span>{" "}
              {parcel.address.split(" ").slice(2).join(" ")}
            </>
          ) : (
            "농지 없이 직접 입력 중"
          )}
        </p>
        <h2 className="mt-1 text-[22px] font-extrabold text-ink">
          농가 정보를 알려주세요
        </h2>

        <div className="mt-5 space-y-4">
          <Card>
            <Field label="농가주 나이">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={25}
                  max={85}
                  value={age}
                  onChange={(e) => setAge(+e.target.value)}
                  className="h-1.5 flex-1 accent-primary"
                />
                <span className="num w-16 text-right text-[17px] font-bold text-primary">
                  만 {age}
                </span>
              </div>
            </Field>
          </Card>

          <Card>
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
            <Field label={`농지 면적 · ${formatPyeong(areaM2 / M2_PER_PYEONG)}`}>
              <div className="relative">
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={areaM2}
                  onChange={(e) => setAreaM2(Math.max(100, +e.target.value))}
                  className="input num pr-12"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-faint">
                  ㎡
                </span>
              </div>
            </Field>
            <Field label="지역">
              <select
                value={regionKey}
                onChange={(e) => setRegionKey(e.target.value)}
                disabled={!!parcel}
                className="input disabled:opacity-55"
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
                className="input num"
              />
            </Field>
          </Card>

          <Card>
            <Field label="자녀(후계자) 승계 의향">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["yes", "있어요"],
                    ["unsure", "고민중"],
                    ["no", "없어요"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSuccessionIntent(val)}
                    className={`rounded-xl border py-2.5 text-sm font-medium transition ${
                      successionIntent === val
                        ? "border-primary bg-primary-tint text-primary"
                        : "border-line text-soft active:bg-sunk"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
          </Card>

          <Card>
            <SwitchRow label="배우자와 함께 농사" checked={hasSpouse} onChange={setHasSpouse} />
            <Divider />
            <SwitchRow label="자녀가 있어요" checked={hasChildren} onChange={setHasChildren} />
            <Divider />
            <SwitchRow label="농가 부채가 있어요" checked={hasDebt} onChange={setHasDebt} />
          </Card>
        </div>
      </div>

      {/* 하단 고정 CTA */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-md">
        <button
          onClick={submit}
          className="w-full rounded-2xl bg-primary py-3.5 text-[15px] font-bold text-white transition active:bg-primary-press"
        >
          네 갈래 비교 결과 보기
        </button>
      </div>
    </>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-4 rounded-2xl border border-line bg-surface p-4">
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-semibold text-soft">
        {label}
      </span>
      {children}
    </label>
  );
}

function Divider() {
  return <div className="-mx-4 border-t border-line" />;
}

function SwitchRow({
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
      className="flex w-full items-center justify-between"
    >
      <span className="text-[15px] text-ink">{label}</span>
      <span
        className={`relative h-7 w-12 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
