// import { FormEvent, useState } from "react";
// import { useAuth } from "../auth/AuthContext";
// import { Link, useNavigate } from "react-router-dom";

// export default function Register() {
//   const { register } = useAuth();
//   const nav = useNavigate();
//   const [err, setErr] = useState<string | null>(null);

//   async function onSubmit(e: FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     const UserName = String(fd.get("username") || "");
//     const Password = String(fd.get("password") || "");
//     if (UserName.length < 3) { setErr("Username must be ≥ 3 chars"); return; }
//     if (Password.length < 6) { setErr("Password must be ≥ 6 chars"); return; }
//     try { await register(UserName, Password); nav("/"); }
//     catch (ex: any) { setErr(ex?.response?.data?.error ?? "Failed"); }
//   }

//   return (
//     <div className="container">
//       <h2>Register</h2>
//       {err && <p style={{color:"crimson"}}>{err}</p>}
//       <form onSubmit={onSubmit}>
//         <input name="username" placeholder="Username" required minLength={3} />
//         <input name="password" type="password" placeholder="Password" required minLength={6} />
//         <button type="submit">Create account</button>
//       </form>
//       <p>Already have an account? <Link to="/login">Log in</Link></p>
//     </div>
//   );
// }
// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { api } from "../api/axios";
// import Button from "../components/ui/Button";
// import Input from "../components/ui/Input";
// import toast from "react-hot-toast";

// export default function Register() {
//   const [userName, setUserName] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading]   = useState(false);
//   const navigate = useNavigate();

//   async function onSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const res = await api.post("/auth/register", { userName, password });
//       localStorage.setItem("token", res.data.token);
//       toast.success("Account created");
//       navigate("/dashboard");
//     } catch {
//       toast.error("Failed to register");
//     } finally { setLoading(false); }
//   }

//   return (
//     <div className="grid place-items-center py-10">
//       <div className="card w-full max-w-md p-7">
//         <h1 className="text-2xl font-bold mb-6 text-center">Create your account ✨</h1>
//         <form className="space-y-4" onSubmit={onSubmit}>
//           <div>
//             <label className="label">Username</label>
//             <Input value={userName} onChange={(e)=>setUserName(e.target.value)} placeholder="e.g. alex" />
//           </div>
//           <div>
//             <label className="label">Password</label>
//             <Input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••" />
//           </div>
//           <Button disabled={loading} className="w-full">
//             {loading ? "Creating..." : "Register"}
//           </Button>
//         </form>
//         <p className="muted mt-4 text-center">
//           Already have an account? <Link className="text-blue-600 hover:underline" to="/login">Login</Link>
//         </p>
//       </div>
//     </div>
//   );
// }
// src/pages/Register.tsx
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import toast from "react-hot-toast";

export default function Register() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to the page user originally wanted OR dashboard
  const redirectTo = (location.state as any)?.from?.pathname ?? "/dashboard";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await register(userName, password);
      toast.success("Account created successfully!");
      navigate(redirectTo, { replace: true });
    } catch {
      toast.error("Failed to register. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid place-items-center py-10">
      <div className="card w-full max-w-md p-7 shadow-md rounded-2xl bg-white">
        <h1 className="text-2xl font-bold mb-6 text-center text-slate-800">
          Create your account ✨
        </h1>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="label">Username</label>
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. alex"
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <Button
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
          >
            {loading ? "Creating..." : "Register"}
          </Button>
        </form>

        <p className="muted mt-4 text-center">
          Already have an account?{" "}
          <Link
            className="text-blue-600 font-medium hover:underline"
            to="/login"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
