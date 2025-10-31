// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { api } from "../api/axios";

// type Project = { id:string; title:string; description?:string; createdAtUtc:string };

// export default function Dashboard() {
//   const [projects, setProjects] = useState<Project[]>([]);
//   const [error, setError] = useState<string | null>(null);

//   async function load() {
//     try { setProjects((await api.get<Project[]>("/projects")).data); }
//     catch (ex:any) { setError(ex?.response?.data?.error ?? "Failed loading projects"); }
//   }
//   useEffect(()=>{ load(); }, []);

//   async function create(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     try {
//       await api.post("/projects", { title: fd.get("title"), description: fd.get("desc") });
//       (e.target as HTMLFormElement).reset();
//       load();
//     } catch (ex:any) { setError(ex?.response?.data?.error ?? "Create failed"); }
//   }

//   async function del(id:string) {
//     await api.delete(`/projects/${id}`);
//     setProjects(p => p.filter(x=>x.id!==id));
//   }

//   return (
//     <div className="container">
//       <h2>Your Projects</h2>
//       {error && <p style={{color:"crimson"}}>{error}</p>}

//       <form onSubmit={create}>
//         <input name="title" placeholder="Project title" required minLength={3} maxLength={100}/>
//         <input name="desc" placeholder="Description (optional)" maxLength={500}/>
//         <button>Create</button>
//       </form>

//       <ul>
//         {projects.map(p=>(
//           <li key={p.id}>
//             <Link to={`/projects/${p.id}`}>{p.title}</Link>
//             <button onClick={()=>del(p.id)} style={{marginLeft:8}}>Delete</button>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }
// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { api } from "../api/axios";
// import Button from "../components/ui/Button";
// import { PlusIcon } from "@heroicons/react/24/solid";
// import Input from "../components/ui/Input";
// import toast from "react-hot-toast";

// type Project = { id: number; title: string; description?: string };

// export default function Dashboard() {
//   const [projects, setProjects] = useState<Project[]>([]);
//   const [title, setTitle] = useState("");
//   const [desc, setDesc]   = useState("");

//   async function fetchProjects() {
//     const res = await api.get("/projects");
//     setProjects(res.data);
//   }

//   useEffect(()=>{ fetchProjects(); },[]);

//   async function createProject(e: React.FormEvent){
//     e.preventDefault();
//     if(!title.trim()) return;
//     const res = await api.post("/projects", { title, description: desc });
//     toast.success("Project created");
//     setTitle(""); setDesc("");
//     setProjects(p => [res.data, ...p]);
//   }

//   return (
//     <div className="space-y-8">
//       <section className="card p-6">
//         <h2 className="section-title mb-4">New Project</h2>
//         <form className="grid grid-cols-1 sm:grid-cols-3 gap-3" onSubmit={createProject}>
//           <Input placeholder="Project title" value={title} onChange={(e)=>setTitle(e.target.value)}/>
//           <Input placeholder="Description (optional)" value={desc} onChange={(e)=>setDesc(e.target.value)}/>
//           <Button className="sm:w-auto"><PlusIcon className="w-5 h-5"/>Create</Button>
//         </form>
//       </section>

//       <section className="space-y-3">
//         <h2 className="section-title">Your Projects</h2>
//         {projects.length===0 ? (
//           <div className="card p-8 text-center muted">No projects yet. Create your first one above.</div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
//             {projects.map(p=>(
//               <Link key={p.id} to={`/projects/${p.id}`}>
//                 <div className="card p-5 hover:shadow-md transition-shadow border-l-4 border-blue-500">
//                   <h3 className="font-semibold text-blue-700">{p.title}</h3>
//                   <p className="text-slate-600 mt-1 line-clamp-2">{p.description || "—"}</p>
//                 </div>
//               </Link>
//             ))}
//           </div>
//         )}
//       </section>
//     </div>
//   );
// }
// src/pages/Dashboard.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { PlusIcon, TrashIcon, ArrowPathIcon } from "@heroicons/react/24/solid";
import { Project, ProjectService } from "../services/ProjectService";

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  async function load() {
    setLoadingList(true);
    try {
      const list = await ProjectService.list();
      setProjects(list);
    } catch {
      toast.error("Failed to load projects");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => { load(); }, []);

  function validate(): string | null {
    const t = title.trim();
    const d = desc.trim();
    if (t.length < 3 || t.length > 100) return "Title must be 3–100 characters.";
    if (d && d.length > 500) return "Description must be ≤ 500 characters.";
    return null;
    // creation date is set by backend automatically
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { toast.error(err); return; }

    setCreating(true);
    try {
      const created = await ProjectService.create({
        title: title.trim(),
        description: desc.trim() || null
      });
      setProjects(prev => [created, ...prev]);
      setTitle(""); setDesc("");
      toast.success("Project created");
    } catch {
      toast.error("Could not create project");
    } finally {
      setCreating(false);
    }
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this project? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await ProjectService.remove(id);
      setProjects(prev => prev.filter(p => p.id !== id));
      toast.success("Project deleted");
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Create new project */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Create Project</h2>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800"
            title="Refresh"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Refresh
          </button>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-3 gap-3" onSubmit={onCreate}>
          <Input
            placeholder="Project title (3–100 chars)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            placeholder="Description (optional, ≤500 chars)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <Button className="md:w-auto" disabled={creating}>
            <PlusIcon className="w-5 h-5" />
            {creating ? "Creating..." : "Create"}
          </Button>
        </form>
      </section>

      {/* List projects */}
      <section className="space-y-3">
        <h2 className="section-title">Your Projects</h2>

        {loadingList ? (
          <div className="card p-8">
            <div className="animate-pulse space-y-3">
              <div className="h-5 bg-slate-200 rounded w-1/2" />
              <div className="h-5 bg-slate-200 rounded w-2/3" />
              <div className="h-5 bg-slate-200 rounded w-1/3" />
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="card p-8 text-center muted">
            No projects yet. Create your first one above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {projects.map((p) => (
              <div
                key={p.id}
                className="card p-5 hover:shadow-md transition-shadow border-l-4 border-blue-500 flex flex-col"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-blue-700">{p.title}</h3>
                    <p className="text-slate-600 mt-1 line-clamp-2">
                      {p.description || "—"}
                    </p>
                    {p.createdAt && (
                      <p className="muted mt-2">
                        Created: {new Date(p.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="danger"
                    onClick={() => onDelete(p.id)}
                    disabled={deletingId === p.id}
                    className="px-3 py-2"
                    title="Delete project"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>

                <Link
                  to={`/projects/${p.id}`}
                  className="mt-4 inline-flex items-center text-blue-600 hover:underline"
                >
                  View details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
