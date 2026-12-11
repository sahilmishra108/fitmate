import { hf } from "@/lib/ai";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const MODEL = process.env.HF_MODEL || "Qwen/Qwen2.5-72B-Instruct";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  try {
    const { messages } = await req.json();

    const response = await hf.chatCompletion({
      model: MODEL,
      messages,
      max_tokens: 2500,
    });

    return NextResponse.json(response.choices[0].message);
  } catch (error) {
    console.error("Error generating AI response:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
