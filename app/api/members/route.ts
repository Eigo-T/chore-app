import { NextResponse } from "next/server";
import { readMembers, writeMembers } from "@/lib/data";
import type { Member } from "@/lib/types";

export async function GET() {
  const members = await readMembers();
  return NextResponse.json(members);
}

export async function POST(request: Request) {
  const body = await request.json();
  const members = await readMembers();
  const newMember: Member = {
    id: crypto.randomUUID(),
    name: body.name,
    color: body.color ?? "#4ecdc4",
  };
  members.push(newMember);
  await writeMembers(members);
  return NextResponse.json(newMember, { status: 201 });
}
