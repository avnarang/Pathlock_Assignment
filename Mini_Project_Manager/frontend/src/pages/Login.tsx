// import { FormEvent, useState } from "react";
// import { useAuth } from "../auth/AuthContext";
// import { Link, useNavigate } from "react-router-dom";

// export default function Login() {
//   const { login } = useAuth();
//   const nav = useNavigate();
//   const [err, setErr] = useState<string | null>(null);

//   async function onSubmit(e: FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     try {
//       await login(String(fd.get("username")||""), String(fd.get("password")||""));
//       nav("/");
//     } catch (ex: any) { setErr(ex?.response?.data?.error ?? "Login failed"); }
//   }

//   return (
//     <div className="container">
//       <h2>Login</h2>
//       {err && <p style={{color:"crimson"}}>{err}</p>}
//       <form onSubmit={onSubmit}>
//         <input name="username" placeholder="Username" required />
//         <input name="password" type="password" placeholder="Password" required />
//         <button>Login</button>
//       </form>
//       <p>No account? <Link to="/register">Register</Link></p>
//     </div>
//   );
// }
// import { useState } from "react";
// import { api } from "../api/axios";
// import { Link, useNavigate } from "react-router-dom";

// export default function Login() {
//   const [userName, setUserName] = useState("");
//   const [password, setPassword] = useState("");
//   const navigate = useNavigate();

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       const res = await api.post("/auth/login", { userName, password });
//       localStorage.setItem("token", res.data.token);
//       navigate("/dashboard");
//     } catch {
//       alert("Invalid credentials!");
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
//       <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
//         <h1 className="text-2xl font-bold text-center text-blue-700 mb-6">
//           Welcome Back 👋
//         </h1>
//         <form onSubmit={handleLogin} className="space-y-4">
//           <input
//             type="text"
//             placeholder="Username"
//             value={userName}
//             onChange={(e) => setUserName(e.target.value)}
//             className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
//           />
//           <input
//             type="password"
//             placeholder="Password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
//           />
//           <button
//             type="submit"
//             className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-2 transition duration-200"
//           >
//             Login
//           </button>
//         </form>

//         <p className="text-sm text-gray-600 text-center mt-4">
//           No account?{" "}
//           <Link to="/register" className="text-blue-600 hover:underline">
//             Register
//           </Link>
//         </p>
//       </div>
//     </div>
//   );
// }

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { api } from "../api/axios";
// import Button from "../components/ui/Button";
// import Input from "../components/ui/Input";
// import toast from "react-hot-toast";

// export default function Login() {
//   const [userName, setUserName] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading]   = useState(false);
//   const navigate = useNavigate();

//   async function onSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const res = await api.post("/auth/login", { userName, password });
//       localStorage.setItem("token", res.data.token);
//       toast.success("Logged in!");
//       navigate("/dashboard");
//     } catch {
//       toast.error("Invalid credentials");
//     } finally { setLoading(false); }
//   }

//   return (
//     <div className="grid place-items-center py-10">
//       <div className="card w-full max-w-md p-7">
//         <h1 className="text-2xl font-bold mb-6 text-center">Welcome Back 👋</h1>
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
//             {loading ? "Signing in..." : "Login"}
//           </Button>
//         </form>
//         <p className="muted mt-4 text-center">
//           No account? <Link className="text-blue-600 hover:underline" to="/register">Register</Link>
//         </p>
//       </div>
//     </div>
//   );
// }
// src/pages/Login.tsx
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import toast from "react-hot-toast";

export default function Login() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // redirect to the page user wanted before login OR dashboard
  const redirectTo = (location.state as any)?.from?.pathname ?? "/dashboard";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(userName, password);
      toast.success("Welcome back!");
      navigate(redirectTo, { replace: true });
    } catch {
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid place-items-center py-10">
      <div className="card w-full max-w-md p-7 shadow-md rounded-2xl bg-white">
        <h1 className="text-2xl font-bold mb-6 text-center text-slate-800">
          Welcome Back 👋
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
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>

        <p className="muted mt-4 text-center">
          No account?{" "}
          <Link
            className="text-blue-600 font-medium hover:underline"
            to="/register"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
