import { TaskItem } from "../types";
import TaskItemRow from "./task_item_row";

export default function TaskList({
  tasks,
  onToggle,
  onDelete
}: {
  tasks: TaskItem[];
  onToggle: (id: string) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
}) {
  if (!tasks.length) return <p>No tasks yet.</p>;

  return (
    <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 8 }}>
      {tasks.map(t => (
        <TaskItemRow key={t.id} task={t} onToggle={() => onToggle(t.id)} onDelete={() => onDelete(t.id)} />
      ))}
    </ul>
  );
}
