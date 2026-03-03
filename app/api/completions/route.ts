import { NextResponse } from "next/server";
import { readCompletions, writeCompletions } from "@/lib/data";

export async function GET() {
  const completions = await readCompletions();
  return NextResponse.json(completions);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { choreId, date } = body;
  const completions = await readCompletions();
  const exists = completions.some(
    (c) => c.choreId === choreId && c.date === date
  );
  if (!exists) {
    completions.push({ choreId, date });
    await writeCompletions(completions);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  const { choreId, date } = body;
  const completions = await readCompletions();
  const filtered = completions.filter(
    (c) => !(c.choreId === choreId && c.date === date)
  );
  await writeCompletions(filtered);
  return NextResponse.json({ ok: true });
}
