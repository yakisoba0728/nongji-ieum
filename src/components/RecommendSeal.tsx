// 시그니처 요소: 추천 시나리오에 찍히는 인주(印朱) 날인 도장.
// 한국에서 도장/날인은 '결정'의 무게 — 정보 나열이 아니라 결정을 돕는다는 메시지.

export function RecommendSeal({
  size = 96,
  animate = true,
}: {
  size?: number;
  animate?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={animate ? "seal-stamp" : ""}
      style={animate ? undefined : { transform: "rotate(-7deg)", opacity: 0.92 }}
      role="img"
      aria-label="추천 도장"
    >
      <g fill="none" stroke="var(--seal)">
        <circle cx="50" cy="50" r="47" strokeWidth="3.5" />
        <circle cx="50" cy="50" r="40.5" strokeWidth="1.2" />
        <circle
          cx="50"
          cy="50"
          r="44"
          strokeWidth="1"
          strokeDasharray="1.5 3"
          opacity="0.7"
        />
      </g>
      {/* 사방 별표(인장 장식) */}
      {[0, 90, 180, 270].map((deg) => (
        <text
          key={deg}
          x="50"
          y="14"
          fill="var(--seal)"
          fontSize="6"
          textAnchor="middle"
          transform={`rotate(${deg} 50 50)`}
        >
          ✦
        </text>
      ))}
      <text
        x="50"
        y="44"
        textAnchor="middle"
        fill="var(--seal)"
        style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}
        fontSize="29"
      >
        推
      </text>
      <text
        x="50"
        y="74"
        textAnchor="middle"
        fill="var(--seal)"
        style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}
        fontSize="29"
      >
        薦
      </text>
    </svg>
  );
}
