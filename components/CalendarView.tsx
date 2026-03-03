"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChoreCard } from "@/components/ChoreCard";
import type { Chore, Member, Completion } from "@/lib/types";
import { cn } from "@/lib/utils";

type View = "week" | "month";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toDateStr(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getChoresForDate(chores: Chore[], dateStr: string): Chore[] {
  return chores.filter((chore) => {
    // Don't show before start date
    if (dateStr < chore.startDate) return false;

    const date = new Date(dateStr + "T00:00:00");
    const dow = date.getDay();

    switch (chore.recurrence.type) {
      case "none":
        return chore.startDate === dateStr;
      case "daily":
        return chore.recurrence.days.includes(dow);
      case "weekly":
        return chore.recurrence.days[0] === dow;
      default:
        return false;
    }
  });
}

interface DayCellProps {
  dateStr: string;
  isToday: boolean;
  isCurrentMonth?: boolean;
  chores: Chore[];
  members: Member[];
  completions: Completion[];
  onToggleComplete: (choreId: string, date: string, done: boolean) => void;
  onEditChore: (chore: Chore) => void;
  onDeleteChore: (choreId: string) => void;
  onAddChore?: (date: string) => void;
}

function DayCell({
  dateStr,
  isToday,
  isCurrentMonth = true,
  chores,
  members,
  completions,
  onToggleComplete,
  onEditChore,
  onDeleteChore,
  onAddChore,
}: DayCellProps) {
  const dayChores = getChoresForDate(chores, dateStr);
  const dayNum = parseInt(dateStr.slice(8), 10);

  return (
    <div
      className={cn(
        "border-b border-r min-h-[100px] p-1 flex flex-col",
        !isCurrentMonth && "bg-muted/30"
      )}
    >
      <div className="flex items-center justify-between mb-1 px-1">
        <span
          className={cn(
            "text-xs font-medium h-6 w-6 flex items-center justify-center rounded-full",
            isToday && "bg-primary text-primary-foreground",
            !isCurrentMonth && "text-muted-foreground"
          )}
        >
          {dayNum}
        </span>
        {onAddChore && (
          <button
            onClick={() => onAddChore(dateStr)}
            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground text-xs leading-none p-0.5 rounded hover:bg-muted"
          >
            +
          </button>
        )}
      </div>
      <div className="flex-1 space-y-0.5">
        {dayChores.map((chore) => (
          <ChoreCard
            key={chore.id}
            chore={chore}
            date={dateStr}
            member={members.find((m) => m.id === chore.memberId)}
            completions={completions}
            onToggleComplete={onToggleComplete}
            onEdit={onEditChore}
            onDelete={onDeleteChore}
          />
        ))}
      </div>
    </div>
  );
}

interface CalendarViewProps {
  chores: Chore[];
  members: Member[];
  completions: Completion[];
  onToggleComplete: (choreId: string, date: string, done: boolean) => void;
  onEditChore: (chore: Chore) => void;
  onDeleteChore: (choreId: string) => void;
  onAddChore: (date?: string) => void;
}

export function CalendarView({
  chores,
  members,
  completions,
  onToggleComplete,
  onEditChore,
  onDeleteChore,
  onAddChore,
}: CalendarViewProps) {
  const [view, setView] = useState<View>("week");
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const today = toDateStr(new Date());

  function navigate(dir: -1 | 1) {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (view === "week") {
        d.setDate(d.getDate() + dir * 7);
      } else {
        d.setMonth(d.getMonth() + dir);
      }
      return d;
    });
  }

  function goToday() {
    setCurrentDate(new Date());
  }

  const { days, headerLabel } = useMemo(() => {
    if (view === "week") {
      const start = startOfWeek(currentDate);
      const days: Date[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        days.push(d);
      }
      const startStr = start.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const endDate = days[6];
      const endStr = endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      return { days, headerLabel: `${startStr} – ${endStr}` };
    } else {
      const monthStart = startOfMonth(currentDate);
      const firstDow = monthStart.getDay();
      const days: Date[] = [];
      // Fill leading blanks with days from prev month
      for (let i = firstDow - 1; i >= 0; i--) {
        const d = new Date(monthStart);
        d.setDate(-i);
        days.push(d);
      }
      // Days in this month
      const daysInMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
      for (let i = 1; i <= daysInMonth; i++) {
        days.push(new Date(monthStart.getFullYear(), monthStart.getMonth(), i));
      }
      // Fill trailing to complete grid (multiple of 7)
      while (days.length % 7 !== 0) {
        const last = days[days.length - 1];
        const d = new Date(last);
        d.setDate(last.getDate() + 1);
        days.push(d);
      }
      const label = `${MONTH_NAMES[monthStart.getMonth()]} ${monthStart.getFullYear()}`;
      return { days, headerLabel: label };
    }
  }, [view, currentDate]);

  const currentMonth = view === "month" ? currentDate.getMonth() : null;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-card shrink-0">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="h-8" onClick={goToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-1">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <span className="font-semibold text-sm">{headerLabel}</span>
        </div>

        <div className="flex items-center border rounded-md overflow-hidden">
          <button
            onClick={() => setView("week")}
            className={cn(
              "px-3 py-1.5 text-xs font-medium transition-colors",
              view === "week" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            Week
          </button>
          <button
            onClick={() => setView("month")}
            className={cn(
              "px-3 py-1.5 text-xs font-medium transition-colors border-l",
              view === "month" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            Month
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 border-b bg-muted/40 shrink-0">
        {DAY_NAMES.map((name) => (
          <div key={name} className="text-center text-xs font-medium text-muted-foreground py-2 border-r last:border-r-0">
            {name}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-7 h-full">
          {days.map((d) => {
            const dateStr = toDateStr(d);
            const isCurrentMonth = currentMonth === null || d.getMonth() === currentMonth;
            return (
              <div key={dateStr} className="group">
                <DayCell
                  dateStr={dateStr}
                  isToday={dateStr === today}
                  isCurrentMonth={isCurrentMonth}
                  chores={chores}
                  members={members}
                  completions={completions}
                  onToggleComplete={onToggleComplete}
                  onEditChore={onEditChore}
                  onDeleteChore={onDeleteChore}
                  onAddChore={onAddChore}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
