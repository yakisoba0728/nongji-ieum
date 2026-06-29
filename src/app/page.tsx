import { AgriSimulator } from "@/components/AgriSimulator";

export default function Home() {
  return (
    <div className="flex min-h-dvh justify-center bg-app">
      <div className="app-shell pb-2">
        <AgriSimulator />
        <footer className="px-5 py-6 text-center text-[11px] leading-relaxed text-faint">
          공공데이터 기반 의사결정 시뮬레이션입니다. 실제 신청·계약 전 농지은행 등
          전문기관 상담을 권장합니다.
        </footer>
      </div>
    </div>
  );
}
