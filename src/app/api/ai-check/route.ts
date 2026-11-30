import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod/v4";
import { NextResponse } from "next/server";
import { ruleCheck } from "@/lib/textCheck";
import type { AiCheckRequest, AiCheckResponse } from "@/lib/types";

export const runtime = "nodejs";

const Grade = z.object({
  correct: z.boolean().describe("true if the answer is grammatical and conveys the task's meaning"),
  score: z.number().describe("0-100"),
  feedbackRu: z.string().describe("1-2 short, friendly sentences in Russian explaining the main mistake or praising"),
  corrected: z.string().describe("the learner's answer with mistakes fixed; equal to the answer if already correct"),
});

const SYSTEM = `You grade short English answers written by Russian-speaking learners (CEFR Pre-A1..B1, ages 5 to adult).
Accept any natural English answer that conveys the meaning of the task, even if it differs from the reference.
Ignore capitalisation and final punctuation. Small typos that don't change the word: correct=true but mention them.
Wrong verb form, wrong word, or missing meaning: correct=false.
Write feedbackRu in simple, encouraging Russian; at most two sentences.`;

function rulesFallback(body: AiCheckRequest): AiCheckResponse {
  const { exact, best, closest } = ruleCheck(body.expected, body.accept ?? [], body.answer);
  if (exact) return { correct: true, score: 100, feedbackRu: "Отлично! Всё верно.", corrected: closest, source: "rules" };
  if (best >= 0.9)
    return {
      correct: true,
      score: Math.round(best * 100),
      feedbackRu: "Почти идеально — проверь небольшую опечатку.",
      corrected: closest,
      source: "rules",
    };
  return {
    correct: false,
    score: Math.round(best * 100),
    feedbackRu: best >= 0.6 ? "Близко! Сравни с правильным вариантом." : "Пока не так. Посмотри правильный ответ.",
    corrected: closest,
    source: "rules",
  };
}

async function checkWithAnthropic(body: AiCheckRequest): Promise<AiCheckResponse | null> {
  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(Grade) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Learner level: ${body.level ?? "unknown"}
Task (Russian): ${body.task}
Reference answer: ${body.expected}
Other accepted answers: ${(body.accept ?? []).join(" | ") || "—"}
Learner's answer: ${body.answer}`,
      },
    ],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  const g = response.parsed_output;
  return { ...g, score: Math.max(0, Math.min(100, Math.round(g.score))), source: "ai" };
}

async function checkWithOpenAI(body: AiCheckRequest): Promise<AiCheckResponse | null> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${SYSTEM}\nReply with JSON: {"correct":bool,"score":0-100,"feedbackRu":string,"corrected":string}` },
        { role: "user", content: `Task: ${body.task}\nReference: ${body.expected}\nAnswer: ${body.answer}` },
      ],
    }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const parsed = Grade.safeParse(JSON.parse(json.choices?.[0]?.message?.content ?? "{}"));
  return parsed.success ? { ...parsed.data, source: "ai" } : null;
}

export async function POST(req: Request) {
  let body: AiCheckRequest;
  try {
    body = (await req.json()) as AiCheckRequest;
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (typeof body.answer !== "string" || typeof body.expected !== "string") {
    return NextResponse.json({ error: "answer and expected are required" }, { status: 400 });
  }
  body.answer = body.answer.slice(0, 500);

  // Exact matches never need a model call.
  const quick = rulesFallback(body);
  if (quick.score === 100) return NextResponse.json(quick);

  const provider = process.env.AI_PROVIDER ?? "anthropic";
  try {
    let result: AiCheckResponse | null = null;
    if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) result = await checkWithAnthropic(body);
    else if (provider === "openai" && process.env.OPENAI_API_KEY) result = await checkWithOpenAI(body);
    if (result) return NextResponse.json(result);
  } catch (err) {
    console.error("[ai-check] provider failed, using rules fallback:", err instanceof Error ? err.message : err);
  }
  return NextResponse.json(quick);
}
