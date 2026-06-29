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
      if (!res.ok || !res.body) throw new Error("리포트 생성 실패");
      setSource((res.headers.get("x-report-source") as "llm" | "template") ?? "template");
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
    <section className="rounded-2xl border border-brand/30 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-1.5 text-base font-bold text-foreground">
            <span aria-hidden>💬</span> AI 상담 리포트
          </h2>
          <p className="mt-0.5 text-[11px] text-foreground/50">
            내 농가 상황에 맞는 경영·승계 방향 제안
          </p>
        </div>
        {source && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              source === "llm"
                ? "bg-violet-100 text-violet-700"
                : "bg-stone-100 text-stone-600"
            }`}
          >
            {source === "llm" ? "AI 생성" : "템플릿"}
          </span>
        )}
      </div>

      {!text && !loading && (
        <button
          onClick={generate}
          className="mt-4 w-full rounded-xl bg-brand-dark py-3 text-sm font-bold text-white transition hover:opacity-90"
        >
          내 농가 상황에 맞는 상담 리포트 생성하기
        </button>
      )}

      {loading && !text && (
        <div className="mt-4 flex items-center gap-2 text-sm text-foreground/50">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
          리포트를 작성하는 중...
        </div>
      )}

      {text && (
        <div className="mt-4 rounded-xl bg-background/60 p-4">
          <Markdown text={text} />
          {loading && (
            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-brand align-middle" />
          )}
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
          {error}
        </p>
      )}

      {done && (
        <button
          onClick={generate}
          className="mt-3 text-xs font-medium text-brand hover:underline"
        >
          ↻ 다시 생성
        </button>
      )}
    </section>
  );
}
