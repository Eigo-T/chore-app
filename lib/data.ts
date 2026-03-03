import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Member, Chore, Completion } from "./types";

const dataDir = path.join(process.cwd(), "data");

const membersPath = path.join(dataDir, "members.json");
const choresPath = path.join(dataDir, "chores.json");
const completionsPath = path.join(dataDir, "completions.json");

async function readJson<T>(filePath: string): Promise<T[]> {
  const raw = await readFile(filePath, "utf-8");
  return JSON.parse(raw) as T[];
}

async function writeJson<T>(filePath: string, data: T[]): Promise<void> {
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function readMembers(): Promise<Member[]> {
  return readJson<Member>(membersPath);
}

export async function writeMembers(members: Member[]): Promise<void> {
  return writeJson(membersPath, members);
}

export async function readChores(): Promise<Chore[]> {
  return readJson<Chore>(choresPath);
}

export async function writeChores(chores: Chore[]): Promise<void> {
  return writeJson(choresPath, chores);
}

export async function readCompletions(): Promise<Completion[]> {
  return readJson<Completion>(completionsPath);
}

export async function writeCompletions(completions: Completion[]): Promise<void> {
  return writeJson(completionsPath, completions);
}
