import { TaskItem } from "../types";

export default function TaskItemRow({
  task,
  onToggle,
  onDelete
}: {
  task: TaskItem;
  onToggle: () => Promise<void> | void;
  onDelete: () => Promise<void> | void;
}) {
  return (
    <li
      style={{
        padding: "10px 12px",
        border: "1px solid #ddd",
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8
      }}
    >
      <label style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
        <input type="checkbox" checked={task.isCompleted} onChange={onToggle} />
        <span style={{ textDecoration: task.isCompleted ? "line-through" : "none" }}>{task.description}</span>
      </label>
      <small title={new Date(task.createdAt).toLocaleString()}>
        {new Date(task.createdAt).toLocaleDateString()}
      </small>
      <button
        onClick={onDelete}
        aria-label="Delete task"
        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #c00", color: "#c00", cursor: "pointer" }}
      >
        Delete
      </button>
    </li>
  );
}
