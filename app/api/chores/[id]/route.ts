import { NextResponse } from "next/server";
import { readChores, writeChores } from "@/lib/data";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const chores = await readChores();
  const index = chores.findIndex((c) => c.id === params.id);
  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  chores[index] = { ...chores[index], ...body, id: params.id };
  await writeChores(chores);
  return NextResponse.json(chores[index]);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const chores = await readChores();
  const filtered = chores.filter((c) => c.id !== params.id);
  await writeChores(filtered);
  return NextResponse.json({ ok: true });
}
