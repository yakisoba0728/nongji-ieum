import React from "react";

// 리포트가 쓰는 마크다운 부분집합(##, **bold**, -/숫자 목록, > 인용)만 렌더링.
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-field">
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
        <ol key={key++} className="list-decimal space-y-1 pl-5 text-[13px] text-ink-soft">
          {items}
        </ol>
      ) : (
        <ul key={key++} className="list-disc space-y-1 pl-5 text-[13px] text-ink-soft">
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
        <h3
          key={key++}
          className="font-display mt-4 mb-1 text-[15px] font-bold text-ink"
        >
          {line.slice(3)}
        </h3>,
      );
    } else if (line.startsWith("> ")) {
      flushList();
      blocks.push(
        <p
          key={key++}
          className="mt-3 border-l-2 border-seal/50 bg-seal/5 px-3 py-2 text-[12px] text-ink-faint"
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
        <p key={key++} className="text-[13px] leading-relaxed text-ink-soft">
          {renderInline(line, `p-${key}`)}
        </p>,
      );
    }
  }
  flushList();

  return <div className="space-y-1">{blocks}</div>;
}
