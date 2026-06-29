import { AgriSimulator } from "@/components/AgriSimulator";

const SOURCES = [
  "팜맵",
  "농어촌알리미",
  "농식품 공공데이터포털",
  "농진청 소득조사",
  "통계청 생산비조사",
];

export default function Home() {
  return (
    <main>
      {/* 문서 헤더 띠 */}
      <div className="flex h-1 w-full">
        <span className="w-24 bg-seal" />
        <span className="flex-1 bg-field" />
      </div>

      <header className="mx-auto max-w-5xl px-5 pt-8 pb-6 sm:pt-12">
        <div className="flex items-start justify-between gap-4">
          <p className="eyebrow pt-1">
            제11회 농업·농촌 공공데이터 + AI 창업경진대회
          </p>
          <p className="data hidden text-xs text-ink-faint sm:block">
            양식 農-2026 · 판단서
          </p>
        </div>

        <h1 className="font-display mt-5 text-[2.1rem] font-bold leading-[1.12] text-ink sm:text-5xl">
          농지·세대교체 시뮬레이터
        </h1>
        <p className="hanja mt-2 text-sm sm:text-base">
          農地 · 世代交替 經營 判斷
        </p>

        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-ink-soft sm:text-base">
          땅을 누구에게, 어떻게 이어갈지 막막할 때. 농가와 농지 정보를 넣으면{" "}
          <span className="font-medium text-field">
            직접경작 · 임대 · 청년농승계 · 법인전환
          </span>{" "}
          네 갈래를 예상소득과 리스크, 받을 수 있는 정책자금으로 견줘 한 장의 경영
          판단서로 정리합니다.
        </p>

        <div className="mt-7 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
            <span className="eyebrow mr-2">근거 데이터</span>
            {SOURCES.map((s, i) => (
              <span key={s} className="flex items-center">
                {i > 0 && <span className="mx-2 text-line-strong">·</span>}
                <span className="data text-[13px] text-ink-soft">{s}</span>
              </span>
            ))}
          </div>
        </div>
      </header>

      <AgriSimulator />

      <footer className="mt-10 border-t border-line">
        <div className="mx-auto max-w-5xl px-5 py-6">
          <p className="data text-[11px] uppercase tracking-wider text-ink-faint">
            고지
          </p>
          <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-ink-faint">
            공공데이터 기반 의사결정 지원 데모입니다. 현재 수치는 실제 공개
            통계(농진청 2024 소득조사 · 통계청 2024 생산비조사)와 공공데이터
            스키마를 모사한 예시 데이터이며, 팜맵 · 농어촌알리미 · 농식품
            공공데이터포털 Open API 연동 시 실시간으로 갱신됩니다. 실제 신청 ·
            계약 전 농지은행 등 전문기관 상담이 필요합니다.
          </p>
        </div>
      </footer>
    </main>
  );
}
