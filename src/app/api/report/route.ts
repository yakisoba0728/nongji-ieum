import { streamText } from "ai";
import { buildReportPrompt, buildTemplateReport } from "@/lib/report/template";
import type { ReportInput } from "@/lib/report/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const DEFAULT_MODEL = "anthropic/claude-sonnet-4-6";

/** 템플릿 텍스트를 타이핑 효과로 스트리밍하는 Response. */
function streamTemplateResponse(text: string): Response {
  const encoder = new TextEncoder();
  const chunks = text.match(/[\s\S]{1,24}/g) ?? [text];
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 12));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "x-report-source": "template",
    },
  });
}

export async function POST(req: Request): Promise<Response> {
  let input: ReportInput;
  try {
    input = (await req.json()) as ReportInput;
  } catch {
    return new Response("잘못된 요청입니다.", { status: 400 });
  }
  if (!input?.analysis?.results?.length) {
    return new Response("분석 결과가 비어 있습니다.", { status: 400 });
  }

  const hasGatewayKey = !!process.env.AI_GATEWAY_API_KEY;

  if (hasGatewayKey) {
    try {
      const { system, prompt } = buildReportPrompt(input);
      const result = streamText({
        model: process.env.REPORT_MODEL || DEFAULT_MODEL,
        system,
        prompt,
        temperature: 0.5,
      });
      return result.toTextStreamResponse({
        headers: { "x-report-source": "llm" },
      });
    } catch {
      // 키가 있어도 호출 실패 시 템플릿으로 폴백
    }
  }

  return streamTemplateResponse(buildTemplateReport(input));
}
