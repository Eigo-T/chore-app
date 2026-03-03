import { NextResponse } from "next/server";
import { readChores, writeChores } from "@/lib/data";
import type { Chore } from "@/lib/types";

export async function GET() {
  const chores = await readChores();
  return NextResponse.json(chores);
}

export async function POST(request: Request) {
  const body = await request.json();
  const chores = await readChores();
  const newChore: Chore = {
    id: crypto.randomUUID(),
    title: body.title,
    description: body.description ?? "",
    memberId: body.memberId ?? null,
    recurrence: body.recurrence ?? { type: "none", days: [] },
    startDate: body.startDate,
    color: body.color ?? "#4ecdc4",
  };
  chores.push(newChore);
  await writeChores(chores);
  return NextResponse.json(newChore, { status: 201 });
}
