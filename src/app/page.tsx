import { AgriSimulator } from "@/components/AgriSimulator";

const SOURCES = [
  "팜맵",
  "농어촌알리미",
  "농식품 공공데이터 포털",
  "농촌진흥청 소득조사",
  "통계청 생산비조사",
];

export default function Home() {
  return (
    <main>
      <header className="border-b border-black/5 bg-gradient-to-b from-emerald-50/80 to-background">
        <div className="mx-auto max-w-5xl px-4 py-10 text-center sm:py-14">
          <span className="inline-block rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand-dark">
            제11회 농업·농촌 공공데이터+AI 활용 창업경진대회
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            AI 농지·세대교체 시뮬레이터
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-foreground/60 sm:text-base">
            농가·농지 정보를 입력하면{" "}
            <b className="text-brand-dark">직접경작·임대·청년농승계·법인전환</b> 네
            가지 시나리오의 예상소득·리스크·정책자금을 AI가 비교하고, 맞춤 상담
            리포트까지 만들어 드립니다.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {SOURCES.map((s) => (
              <span
                key={s}
                className="rounded-full border border-black/10 bg-card px-2.5 py-1 text-[11px] text-foreground/60"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="py-8">
        <AgriSimulator />
      </div>

      <footer className="border-t border-black/5 bg-card/50">
        <div className="mx-auto max-w-5xl px-4 py-6 text-center text-[11px] leading-relaxed text-foreground/40">
          본 서비스는 공공데이터 기반 의사결정 지원 데모입니다. 현재 수치는 실제
          공개 통계(농촌진흥청 2024 소득조사·통계청 2024 생산비조사)와 공공데이터
          스키마를 모사한 예시 데이터이며, 향후 팜맵·농어촌알리미·농식품 공공데이터
          포털 Open API로 실시간 연동될 예정입니다. 실제 신청·계약 전 전문기관
          상담이 필요합니다.
        </div>
      </footer>
    </main>
  );
}
