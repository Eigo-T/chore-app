"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CalendarView } from "@/components/CalendarView";
import { ChoreFormDialog } from "@/components/ChoreFormDialog";
import { MemberPanel } from "@/components/MemberPanel";
import type { Chore, Member, Completion } from "@/lib/types";

export default function Home() {
  const [chores, setChores] = useState<Chore[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | undefined>();

  const fetchAll = useCallback(async () => {
    const [choresRes, membersRes, completionsRes] = await Promise.all([
      fetch("/api/chores"),
      fetch("/api/members"),
      fetch("/api/completions"),
    ]);
    setChores(await choresRes.json());
    setMembers(await membersRes.json());
    setCompletions(await completionsRes.json());
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  function openAddDialog(date?: string) {
    setEditingChore(null);
    setDefaultDate(date);
    setDialogOpen(true);
  }

  function openEditDialog(chore: Chore) {
    setEditingChore(chore);
    setDefaultDate(undefined);
    setDialogOpen(true);
  }

  async function handleSaveChore(data: Omit<Chore, "id"> & { id?: string }) {
    if (data.id) {
      await fetch(`/api/chores/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else {
      await fetch("/api/chores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    }
    fetchAll();
  }

  async function handleDeleteChore(choreId: string) {
    if (!confirm("Delete this chore?")) return;
    await fetch(`/api/chores/${choreId}`, { method: "DELETE" });
    fetchAll();
  }

  async function handleToggleComplete(choreId: string, date: string, done: boolean) {
    await fetch("/api/completions", {
      method: done ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choreId, date }),
    });
    setCompletions((prev) =>
      done
        ? [...prev, { choreId, date }]
        : prev.filter((c) => !(c.choreId === choreId && c.date === date))
    );
  }

  async function handleAddMember(name: string, color: string) {
    await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    fetchAll();
  }

  async function handleRemoveMember(id: string) {
    await fetch(`/api/members/${id}`, { method: "DELETE" });
    fetchAll();
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b bg-card shrink-0">
        <h1 className="text-lg font-bold tracking-tight">Chore Calendar</h1>
        <Button size="sm" onClick={() => openAddDialog()}>
          <Plus className="h-4 w-4 mr-1" />
          Add Chore
        </Button>
      </header>

      {/* Main content */}
      <div className="flex flex-1 min-h-0">
        <CalendarView
          chores={chores}
          members={members}
          completions={completions}
          onToggleComplete={handleToggleComplete}
          onEditChore={openEditDialog}
          onDeleteChore={handleDeleteChore}
          onAddChore={openAddDialog}
        />
        <MemberPanel
          members={members}
          chores={chores}
          onAddMember={handleAddMember}
          onRemoveMember={handleRemoveMember}
        />
      </div>

      <ChoreFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        members={members}
        chore={editingChore}
        defaultDate={defaultDate}
        onSave={handleSaveChore}
      />
    </div>
  );
}
