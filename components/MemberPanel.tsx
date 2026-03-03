"use client";

import { useState } from "react";
import { Trash2, Plus, Users } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Member, Chore } from "@/lib/types";

const PRESET_COLORS = [
  "#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c",
  "#4ecdc4", "#74c0fc", "#cc5de8", "#f783ac",
];

interface MemberPanelProps {
  members: Member[];
  chores: Chore[];
  onAddMember: (name: string, color: string) => void;
  onRemoveMember: (id: string) => void;
}

export function MemberPanel({
  members,
  chores,
  onAddMember,
  onRemoveMember,
}: MemberPanelProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[members.length % PRESET_COLORS.length]);
  const [showForm, setShowForm] = useState(false);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember(name.trim(), color);
    setName("");
    setColor(PRESET_COLORS[(members.length + 1) % PRESET_COLORS.length]);
    setShowForm(false);
  }

  function handleRemove(member: Member) {
    const hasChores = chores.some((c) => c.memberId === member.id);
    const msg = hasChores
      ? `Remove ${member.name}? Their chores will become unassigned.`
      : `Remove ${member.name}?`;
    if (confirm(msg)) {
      onRemoveMember(member.id);
    }
  }

  return (
    <aside className="w-56 shrink-0 border-l bg-card flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b">
        <Users className="h-4 w-4 text-muted-foreground" />
        <h2 className="font-semibold text-sm">Team Members</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {members.length === 0 && (
          <p className="text-xs text-muted-foreground py-2 text-center">
            No members yet
          </p>
        )}
        {members.map((member) => (
          <div
            key={member.id}
            className="group flex items-center gap-2 py-1.5 px-1 rounded-md hover:bg-muted"
          >
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarFallback
                className="text-xs font-semibold"
                style={{ backgroundColor: member.color, color: "#fff" }}
              >
                {member.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="flex-1 text-sm truncate">{member.name}</span>
            <button
              onClick={() => handleRemove(member)}
              className="hidden group-hover:flex p-0.5 rounded hover:bg-red-100 text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <Separator />

      <div className="px-3 py-3">
        {!showForm ? (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setShowForm(true)}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Member
          </Button>
        ) : (
          <form onSubmit={handleAdd} className="space-y-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="h-8 text-sm"
              autoFocus
            />
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Color:</span>
              <div className="flex gap-1 flex-wrap flex-1">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="h-5 w-5 rounded-full border-2 transition-transform"
                    style={{
                      backgroundColor: c,
                      borderColor: color === c ? "#000" : "transparent",
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-1">
              <Button type="submit" size="sm" className="flex-1 h-7 text-xs">
                Add
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 h-7 text-xs"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </aside>
  );
}
