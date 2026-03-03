import { NextResponse } from "next/server";
import { readMembers, writeMembers, readChores, writeChores } from "@/lib/data";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const members = await readMembers();
  const filtered = members.filter((m) => m.id !== params.id);
  await writeMembers(filtered);

  // Unassign chores that belonged to this member
  const chores = await readChores();
  const updated = chores.map((c) =>
    c.memberId === params.id ? { ...c, memberId: null } : c
  );
  await writeChores(updated);

  return NextResponse.json({ ok: true });
}
