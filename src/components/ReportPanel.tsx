"use client";

import { useState } from "react";
import type { ReportInput } from "@/lib/report/types";
import { Markdown } from "./Markdown";

export function ReportPanel({ input }: { input: ReportInput }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [source, setSource] = useState<"llm" | "template" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setDone(false);
    setError(null);
    setText("");
    setSource(null);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok || !res.body) throw new Error("리포트 생성에 실패했습니다.");
      setSource(
        (res.headers.get("x-report-source") as "llm" | "template") ??
          "template",
      );
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        acc += decoder.decode(value, { stream: true });
        setText(acc);
      }
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="reg cadastral p-5 sm:p-6">
      <div className="flex items-end justify-between border-b border-line pb-2">
        <div>
          <p className="eyebrow text-field">제4절</p>
          <h2 className="font-display mt-0.5 text-lg font-bold text-ink">
            상담 소견
          </h2>
        </div>
        {source && (
          <span
            className={`data rounded-[3px] border px-1.5 py-0.5 text-[10px] ${
              source === "llm"
                ? "border-seal/40 bg-seal/10 text-seal"
                : "border-line bg-surface-sunk text-ink-soft"
            }`}
          >
            {source === "llm" ? "AI 작성" : "표준 양식"}
          </span>
        )}
      </div>

      {!text && !loading && (
        <button
          onClick={generate}
          className="mt-4 w-full rounded-[3px] bg-field py-3 text-sm font-semibold text-surface transition hover:bg-field-bright"
        >
          내 농가 상황에 맞는 소견 받기
        </button>
      )}

      {loading && !text && (
        <div className="mt-4 flex items-center gap-2 text-sm text-ink-faint">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-field" />
          소견을 작성하는 중…
        </div>
      )}

      {text && (
        <div className="reg-sunk mt-4 p-4">
          <Markdown text={text} />
          {loading && (
            <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-field align-middle" />
          )}
        </div>
      )}

      {error && (
        <p className="mt-3 border-l-2 border-seal bg-seal/5 px-3 py-2 text-sm text-seal">
          {error}
        </p>
      )}

      {done && (
        <button
          onClick={generate}
          className="data mt-3 text-[11px] text-field hover:underline"
        >
          다시 작성
        </button>
      )}
    </section>
  );
}
