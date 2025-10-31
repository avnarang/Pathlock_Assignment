// App.tsx
// import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
// import { AuthProvider, useAuth } from "./auth/AuthContext";
// import ProtectedRoute from "./routes/ProtectedRoute";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard";
// import ProjectDetails from "./pages/ProjectDetails";

// function Nav(){
//   const { userName, logout } = useAuth();
//   return (
//     <nav style={{display:"flex", gap:12, padding:8, borderBottom:"1px solid #ddd"}}>
//       <Link to="/">Dashboard</Link>
//       <div style={{marginLeft:"auto"}}>
//         {userName ? (<>
//           <span>Hi, {userName}</span>
//           <button onClick={logout} style={{marginLeft:8}}>Logout</button>
//         </>) : (<>
//           <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
//         </>)}
//       </div>
//     </nav>
//   );
// }

// export default function App(){
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Nav/>
//         <Routes>
//           <Route path="/" element={<ProtectedRoute><Dashboard/></ProtectedRoute>} />
//           <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetails/></ProtectedRoute>} />
//           <Route path="/login" element={<Login/>} />
//           <Route path="/register" element={<Register/>} />
//         </Routes>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectDetails from "./pages/ProjectDetails";
import { Navigate } from "react-router-dom";
/** Top navigation */
function Nav() {
  const { userName, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Mini Project Manager
        </Link>

        <nav className="flex items-center gap-2">
          {userName ? (
            <>
              <span className="hidden sm:inline text-sm text-slate-600 mr-2">
                Hi, <span className="font-semibold text-slate-800">{userName}</span>
              </span>
              <button
                onClick={logout}
                className="inline-flex items-center rounded-xl px-3 py-2 text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center rounded-xl px-3 py-2 text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
          <Nav />

          {/* Page content */}
          <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full grow">
            {/* <Routes>
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/:id"
                element={
                  <ProtectedRoute>
                    <ProjectDetails />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
            </Routes> */}
            <Routes>
                <Route
                    path="/"
                    element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                    }
                />
                {/* alias */}
                <Route path="/dashboard" element={<Navigate to="/" replace />} />

                <Route
                    path="/projects/:id"
                    element={
                    <ProtectedRoute>
                        <ProjectDetails />
                    </ProtectedRoute>
                    }
                />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                {/* optional catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
          </main>

          {/* Toasts for success/error messages used across pages */}
          <Toaster toastOptions={{ className: "text-sm" }} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
