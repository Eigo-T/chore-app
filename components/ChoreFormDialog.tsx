"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Chore, Member, RecurrenceType } from "@/lib/types";

const WEEKDAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

const PRESET_COLORS = [
  "#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c",
  "#4ecdc4", "#74c0fc", "#cc5de8", "#f783ac",
];

interface ChoreFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: Member[];
  chore?: Chore | null;
  defaultDate?: string;
  onSave: (chore: Omit<Chore, "id"> & { id?: string }) => void;
}

export function ChoreFormDialog({
  open,
  onOpenChange,
  members,
  chore,
  defaultDate,
  onSave,
}: ChoreFormDialogProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [memberId, setMemberId] = useState<string>("none");
  const [startDate, setStartDate] = useState(defaultDate ?? today);
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>("none");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [weeklyDay, setWeeklyDay] = useState<string>("1");

  useEffect(() => {
    if (chore) {
      setTitle(chore.title);
      setDescription(chore.description);
      setMemberId(chore.memberId ?? "none");
      setStartDate(chore.startDate);
      setColor(chore.color);
      setRecurrenceType(chore.recurrence.type);
      if (chore.recurrence.type === "daily") {
        setSelectedDays(chore.recurrence.days);
      } else if (chore.recurrence.type === "weekly") {
        setWeeklyDay(String(chore.recurrence.days[0] ?? 1));
      }
    } else {
      setTitle("");
      setDescription("");
      setMemberId("none");
      setStartDate(defaultDate ?? today);
      setColor(PRESET_COLORS[0]);
      setRecurrenceType("none");
      setSelectedDays([]);
      setWeeklyDay("1");
    }
  }, [chore, open, defaultDate, today]);

  function toggleDay(day: number) {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const days =
      recurrenceType === "daily"
        ? selectedDays
        : recurrenceType === "weekly"
        ? [parseInt(weeklyDay)]
        : [];

    onSave({
      ...(chore?.id ? { id: chore.id } : {}),
      title: title.trim(),
      description: description.trim(),
      memberId: memberId === "none" ? null : memberId,
      startDate,
      color,
      recurrence: { type: recurrenceType, days },
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{chore ? "Edit Chore" : "Add Chore"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Clean kitchen"
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Assign to</Label>
              <Select value={memberId} onValueChange={setMemberId}>
                <SelectTrigger>
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="startDate">Start date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-7 w-7 rounded-full border-2 transition-transform"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? "#000" : "transparent",
                    transform: color === c ? "scale(1.2)" : "scale(1)",
                  }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-7 w-7 rounded-full cursor-pointer border-0 p-0"
                title="Custom color"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Recurrence</Label>
            <Select
              value={recurrenceType}
              onValueChange={(v) => setRecurrenceType(v as RecurrenceType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">One-time</SelectItem>
                <SelectItem value="daily">Daily (select days)</SelectItem>
                <SelectItem value="weekly">Weekly (one day)</SelectItem>
              </SelectContent>
            </Select>

            {recurrenceType === "daily" && (
              <div className="flex gap-2 flex-wrap pt-1">
                {WEEKDAYS.map((d) => (
                  <label key={d.value} className="flex items-center gap-1 cursor-pointer">
                    <Checkbox
                      checked={selectedDays.includes(d.value)}
                      onCheckedChange={() => toggleDay(d.value)}
                    />
                    <span className="text-sm">{d.label}</span>
                  </label>
                ))}
              </div>
            )}

            {recurrenceType === "weekly" && (
              <Select value={weeklyDay} onValueChange={setWeeklyDay}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEEKDAYS.map((d) => (
                    <SelectItem key={d.value} value={String(d.value)}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{chore ? "Save changes" : "Add chore"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
