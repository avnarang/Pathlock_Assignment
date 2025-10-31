import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Project, ProjectService } from "../services/ProjectService";
import { Task, TaskService } from "../services/TaskService";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { CheckIcon, TrashIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import toast from "react-hot-toast";

export default function ProjectDetails() {
  const params = useParams();
  const projectId = Number(params.id);

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");

  async function load() {
    try {
      const [p, t] = await Promise.all([
        ProjectService.get(projectId),
        TaskService.list(projectId),
      ]);
      setProject(p);
      setTasks(t);
    } catch {
      toast.error("Failed to load project");
    }
  }

  useEffect(() => { if (!Number.isNaN(projectId)) load(); }, [projectId]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return toast.error("Task title is required");
    try {
      const task = await TaskService.create(projectId, { title: title.trim(), dueDate: due || null });
      setTasks(xs => [task, ...xs]);
      setTitle(""); setDue("");
      toast.success("Task added");
    } catch {
      toast.error("Failed to add task");
    }
  }

  async function toggle(t: Task) {
    try {
      const updated = await TaskService.toggle(projectId, t.id);
      setTasks(xs => xs.map(x => x.id === t.id ? updated : x));
    } catch {
      toast.error("Failed to toggle");
    }
  }

  async function remove(taskId: number) {
    try {
      await TaskService.remove(projectId, taskId);
      setTasks(xs => xs.filter(x => x.id !== taskId));
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  }

  if (!project) return <div className="muted">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{project.title}</h1>
          <p className="muted">{project.description || "—"}</p>
        </div>
        <Link to="/" className="btn-ghost px-3 py-2 inline-flex items-center gap-2">
          <ArrowLeftIcon className="h-4 w-4" /> Back
        </Link>
      </div>

      <section className="card p-6">
        <h2 className="section-title mb-4">Add Task</h2>
        <form className="grid grid-cols-1 md:grid-cols-5 gap-3" onSubmit={addTask}>
          <div className="md:col-span-3">
            <Input placeholder="Task title" value={title} onChange={e=>setTitle(e.target.value)} />
          </div>
          <Input type="date" value={due} onChange={e=>setDue(e.target.value)} />
          <Button className="md:col-span-1">Add</Button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Tasks</h2>
        {tasks.length === 0 ? (
          <div className="card p-6 muted">No tasks yet.</div>
        ) : (
          <ul className="space-y-3">
            {tasks.map(t => (
              <li key={t.id} className="card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggle(t)}
                    className={clsx(
                      "h-5 w-5 rounded-full border flex items-center justify-center transition-colors",
                      t.isCompleted ? "bg-green-500 border-green-500 text-white" : "border-slate-300"
                    )}
                    title="Toggle complete"
                  >
                    {t.isCompleted && <CheckIcon className="h-4 w-4" />}
                  </button>
                  <div>
                    <p className={clsx("font-medium", t.isCompleted && "line-through text-slate-500")}>
                      {t.title}
                    </p>
                    {t.dueDate && <p className="muted">Due: {new Date(t.dueDate).toLocaleDateString()}</p>}
                  </div>
                </div>
                <Button variant="danger" onClick={() => remove(t.id)}>
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
