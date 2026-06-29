"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Crop, Parcel } from "@/lib/datasource/types";
import type { FarmProfile } from "@/lib/scenario/types";

interface Props {
  crops: Crop[];
  parcels: Parcel[];
  parcel: Parcel | null;
  onSubmit: (profile: FarmProfile) => void;
}

const M2_PER_PYEONG = 3.3058;

function regionKeyOf(p: Parcel) {
  return `${p.sido} ${p.sigungu}`;
}

// 평 단위 ↔ 엔진(㎡·원/㎡) 변환은 폼 경계에서만.
const m2ToPyeong = (m2: number) => Math.round(m2 / M2_PER_PYEONG);
const pyeongToM2 = (py: number) => Math.round(py * M2_PER_PYEONG);
const m2priceToPyeongMan = (won: number) =>
  Math.round((won * M2_PER_PYEONG) / 1000) / 10; // 평당 만원(소수1)
const pyeongManToM2price = (man: number) =>
  Math.round((man * 10000) / M2_PER_PYEONG);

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
  // 농가가 익숙한 평·평당 단위로 입력받는다.
  const [areaPyeong, setAreaPyeong] = useState(
    parcel ? m2ToPyeong(parcel.areaM2) : 1000,
  );
  const [pricePyeongMan, setPricePyeongMan] = useState(
    parcel ? m2priceToPyeongMan(parcel.landPricePerM2) : 9.9,
  );
  const [regionKey, setRegionKey] = useState(
    parcel ? regionKeyOf(parcel) : regions[0]?.key ?? "",
  );

  const areaM2 = pyeongToM2(areaPyeong);
  const landPricePerM2 = pyeongManToM2price(pricePyeongMan);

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
        <p className="text-[14px] text-soft">
          {parcel ? (
            <>
              <span className="font-semibold text-ink">{parcel.sigungu}</span>{" "}
              {parcel.address.split(" ").slice(2).join(" ")}
            </>
          ) : (
            "농지 없이 직접 입력 중"
          )}
        </p>
        <h2 className="mt-1 text-[22px] font-extrabold text-ink">
          농가 정보를 알려주세요
        </h2>
        <p className="mt-1.5 text-[14px] text-soft">
          아는 만큼만 입력하시면 돼요.
        </p>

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
                  aria-label="농가주 나이"
                  className="h-1.5 flex-1 accent-primary"
                />
                <span className="num w-16 text-right text-[18px] font-bold text-primary">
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
                    {c.name} · 300평당 {c.incomePer10a}만원
                  </option>
                ))}
              </select>
            </Field>

            <Field label="농지 면적">
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  min={50}
                  step={50}
                  value={areaPyeong}
                  onChange={(e) => setAreaPyeong(Math.max(50, +e.target.value))}
                  className="input num pr-14"
                  aria-label="농지 면적(평)"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[15px] text-soft">
                  평
                </span>
              </div>
              <p className="num mt-1.5 text-[12px] text-faint">
                약 {areaM2.toLocaleString()}㎡
              </p>
            </Field>

            <Field label="농지 시세 (평당)">
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0.1}
                  step={0.5}
                  value={pricePyeongMan}
                  onChange={(e) =>
                    setPricePyeongMan(Math.max(0.1, +e.target.value))
                  }
                  className="input num pr-16"
                  aria-label="농지 시세(평당 만원)"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[15px] text-soft">
                  만원
                </span>
              </div>
              <p className="mt-1.5 text-[12px] text-faint">
                <span className="num">㎡당 {landPricePerM2.toLocaleString()}원</span>{" "}
                · 잘 모르면 그대로 두셔도 돼요
              </p>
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
          </Card>

          <Card>
            <Field label="자녀(후계자)에게 농지를 물려줄 생각이 있나요?">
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
                    className={`rounded-xl border py-3 text-[15px] font-medium transition ${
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
            <SwitchRow label="배우자와 함께 농사를 짓고 있어요" checked={hasSpouse} onChange={setHasSpouse} />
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
          className="w-full rounded-2xl bg-primary py-4 text-[16px] font-bold text-white transition active:bg-primary-press"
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
      <span className="mb-2 block text-[14px] font-semibold text-soft">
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
      className="flex w-full items-center justify-between gap-3 text-left"
    >
      <span className="text-[15px] text-ink">{label}</span>
      <span
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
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
