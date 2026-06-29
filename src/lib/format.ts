/** 만원 단위 금액을 억/만원으로 보기 좋게 변환 */
export function formatManwon(manwon: number): string {
  const m = Math.round(manwon);
  if (Math.abs(m) >= 10000) {
    const eok = Math.trunc(m / 10000);
    const rest = Math.abs(m - eok * 10000);
    return rest > 0 ? `${eok}억 ${rest.toLocaleString()}만원` : `${eok}억원`;
  }
  return `${m.toLocaleString()}만원`;
}

export function formatPyeong(pyeong: number): string {
  return `${Math.round(pyeong).toLocaleString()}평`;
}

export function formatM2(m2: number): string {
  return `${m2.toLocaleString()}㎡`;
}
