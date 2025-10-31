import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { TaskItem } from "./types";
import TaskForm from "./components/task_form";
import TaskList from "./components/task_list";

type Filter = "all" | "active" | "completed";

export default function App() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "active") return tasks.filter(t => !t.isCompleted);
    if (filter === "completed") return tasks.filter(t => t.isCompleted);
    return tasks;
  }, [tasks, filter]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<TaskItem[]>("/tasks/");
      setTasks(data);
      localStorage.setItem("tasks-cache", JSON.stringify(data)); // simple enhancement
    } catch (e: any) {
      setError("Failed to load tasks.");
      // fall back to cache
      const cached = localStorage.getItem("tasks-cache");
      if (cached) setTasks(JSON.parse(cached));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addTask(description: string) {
    const { data } = await api.post<TaskItem>("/tasks/", { description });
    setTasks(prev => [data, ...prev]);
  }

  async function toggleTask(id: string) {
    const { data } = await api.patch<TaskItem>(`/tasks/${id}/toggle`);
    setTasks(prev => prev.map(t => (t.id === id ? data : t)));
  }

  async function deleteTask(id: string) {
    await api.delete(`/tasks/${id}`);
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  return (
    <div style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Task Manager</h1>
      <TaskForm onAdd={addTask} />

      <div style={{ display: "flex", gap: 8, margin: "12px 0" }}>
        <FilterButton label="All" active={filter === "all"} onClick={() => setFilter("all")} />
        <FilterButton label="Active" active={filter === "active"} onClick={() => setFilter("active")} />
        <FilterButton label="Completed" active={filter === "completed"} onClick={() => setFilter("completed")} />
      </div>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {!loading && <TaskList tasks={filtered} onToggle={toggleTask} onDelete={deleteTask} />}
    </div>
  );
}

function FilterButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "6px 10px",
        borderRadius: 8,
        border: active ? "2px solid black" : "1px solid #ccc",
        background: active ? "#eee" : "white",
        cursor: "pointer"
      }}
    >
      {label}
    </button>
  );
}
