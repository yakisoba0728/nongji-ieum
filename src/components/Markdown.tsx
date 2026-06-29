import React from "react";

// 리포트가 사용하는 마크다운 부분집합(##, **bold**, -/숫자 목록, > 인용)만 렌더링.
// 외부 의존성 없이 가볍게 처리한다.

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-brand-dark">
          {p.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{p}</React.Fragment>;
  });
}

export function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let key = 0;

  const flushList = () => {
    if (!list) return;
    const items = list.items.map((it, i) => (
      <li key={i} className="leading-relaxed">
        {renderInline(it, `li-${key}-${i}`)}
      </li>
    ));
    blocks.push(
      list.ordered ? (
        <ol key={key++} className="list-decimal pl-5 space-y-1 text-sm text-foreground/80">
          {items}
        </ol>
      ) : (
        <ul key={key++} className="list-disc pl-5 space-y-1 text-sm text-foreground/80">
          {items}
        </ul>
      ),
    );
    list = null;
  };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim()) {
      flushList();
      continue;
    }
    if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h3 key={key++} className="mt-4 mb-1 text-base font-bold text-brand-dark">
          {line.slice(3)}
        </h3>,
      );
    } else if (line.startsWith("> ")) {
      flushList();
      blocks.push(
        <p
          key={key++}
          className="mt-3 rounded-md border-l-4 border-brand/40 bg-brand/5 px-3 py-2 text-xs text-foreground/70"
        >
          {renderInline(line.slice(2), `bq-${key}`)}
        </p>,
      );
    } else if (/^\s*-\s+/.test(line)) {
      if (!list || list.ordered) {
        flushList();
        list = { ordered: false, items: [] };
      }
      list.items.push(line.replace(/^\s*-\s+/, ""));
    } else if (/^\s*\d+\.\s+/.test(line)) {
      if (!list || !list.ordered) {
        flushList();
        list = { ordered: true, items: [] };
      }
      list.items.push(line.replace(/^\s*\d+\.\s+/, ""));
    } else {
      flushList();
      blocks.push(
        <p key={key++} className="text-sm leading-relaxed text-foreground/80">
          {renderInline(line, `p-${key}`)}
        </p>,
      );
    }
  }
  flushList();

  return <div className="space-y-1">{blocks}</div>;
}
