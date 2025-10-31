import { useState } from "react";

export default function TaskForm({ onAdd }: { onAdd: (description: string) => Promise<void> | void }) {
  const [description, setDescription] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const desc = description.trim();
    if (!desc) return;
    await onAdd(desc);
    setDescription("");
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
      <input
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Add a new task…"
        aria-label="Task description"
        style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #ccc" }}
      />
      <button type="submit" style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #333", cursor: "pointer" }}>
        Add
      </button>
    </form>
  );
}
