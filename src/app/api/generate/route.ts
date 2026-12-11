import { aiProviderInfo, chat, type ChatMessage } from "@/lib/ai";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Plan generation can take a while on large models.
export const maxDuration = 60;

// Reports which AI provider and model are in use (no key details).
export async function GET() {
  try {
    return NextResponse.json(await aiProviderInfo());
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  try {
    const { messages, maxTokens } = (await req.json()) as { messages: ChatMessage[]; maxTokens?: number };
    // Hindi text takes more tokens than English, so allow room for a full plan.
    const limit = Math.min(Math.max(Number(maxTokens) || 8000, 500), 8000);
    const content = await chat(messages, limit);
    if (!content.trim()) throw new Error("The AI returned an empty reply");
    return NextResponse.json({ role: "assistant", content });
  } catch (error) {
    console.error("Error generating AI response:", error);
    return NextResponse.json({ error: "Plan generation failed" }, { status: 500 });
  }
}
