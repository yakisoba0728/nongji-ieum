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
      if (!res.ok || !res.body) throw new Error("소견 작성에 실패했어요.");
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
      setError(e instanceof Error ? e.message : "오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-bold text-ink">맞춤 상담 소견</h2>
        {source && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              source === "llm"
                ? "bg-accent-tint text-accent"
                : "bg-sunk text-soft"
            }`}
          >
            {source === "llm" ? "AI 작성" : "기본 양식"}
          </span>
        )}
      </div>
      <p className="mt-0.5 text-[12px] text-faint">
        내 농가 상황에 맞는 경영·승계 방향을 글로 정리해 드려요
      </p>

      {!text && !loading && (
        <button
          onClick={generate}
          className="mt-3.5 w-full rounded-2xl bg-ink py-3.5 text-[15px] font-bold text-white transition active:opacity-90"
        >
          소견 받기
        </button>
      )}

      {loading && !text && (
        <div className="mt-4 flex items-center gap-2 text-sm text-faint">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          소견을 작성하는 중…
        </div>
      )}

      {text && (
        <div className="mt-4 rounded-xl bg-sunk p-4">
          <Markdown text={text} />
          {loading && (
            <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-primary align-middle" />
          )}
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-xl bg-[#fdecec] px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {done && (
        <button
          onClick={generate}
          className="mt-3 text-[12px] font-medium text-primary"
        >
          다시 작성
        </button>
      )}
    </section>
  );
}
