export interface Member {
  id: string;
  name: string;
  color: string;
}

export type RecurrenceType = "none" | "daily" | "weekly";

export interface Recurrence {
  type: RecurrenceType;
  days: number[]; // 0=Sun..6=Sat
}

export interface Chore {
  id: string;
  title: string;
  description: string;
  memberId: string | null;
  recurrence: Recurrence;
  startDate: string; // "YYYY-MM-DD"
  color: string;
}

export interface Completion {
  choreId: string;
  date: string; // "YYYY-MM-DD"
}
