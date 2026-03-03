"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Chore, Member, Completion } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ChoreCardProps {
  chore: Chore;
  date: string; // "YYYY-MM-DD"
  member?: Member;
  completions: Completion[];
  onToggleComplete: (choreId: string, date: string, done: boolean) => void;
  onEdit: (chore: Chore) => void;
  onDelete: (choreId: string) => void;
}

export function ChoreCard({
  chore,
  date,
  member,
  completions,
  onToggleComplete,
  onEdit,
  onDelete,
}: ChoreCardProps) {
  const isDone = completions.some(
    (c) => c.choreId === chore.id && c.date === date
  );

  return (
    <div
      className="group relative rounded-md p-2 mb-1 text-xs flex items-start gap-2 border border-transparent hover:border-gray-200"
      style={{ backgroundColor: chore.color + "22" }}
    >
      <Checkbox
        checked={isDone}
        onCheckedChange={(checked) =>
          onToggleComplete(chore.id, date, checked as boolean)
        }
        className="mt-0.5 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "font-medium leading-tight truncate",
            isDone && "line-through text-muted-foreground"
          )}
          style={{ color: chore.color }}
        >
          {chore.title}
        </p>
        {member && (
          <div className="flex items-center gap-1 mt-1">
            <Avatar className="h-4 w-4">
              <AvatarFallback
                className="text-[8px]"
                style={{ backgroundColor: member.color, color: "#fff" }}
              >
                {member.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground truncate">{member.name}</span>
          </div>
        )}
      </div>
      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button
          onClick={() => onEdit(chore)}
          className="p-0.5 rounded hover:bg-gray-200 text-gray-500"
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          onClick={() => onDelete(chore.id)}
          className="p-0.5 rounded hover:bg-red-100 text-red-400"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
