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
    const { messages } = (await req.json()) as { messages: ChatMessage[] };
    const content = await chat(messages);
    if (!content.trim()) throw new Error("The AI returned an empty reply");
    return NextResponse.json({ role: "assistant", content });
  } catch (error) {
    console.error("Error generating AI response:", error);
    return NextResponse.json({ error: "Plan generation failed" }, { status: 500 });
  }
}
