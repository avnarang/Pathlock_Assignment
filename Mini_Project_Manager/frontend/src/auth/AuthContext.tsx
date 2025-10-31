// import { createContext, useContext, useState, ReactNode } from "react";
// import { api } from "../api/axios";

// type AuthCtx = {
//   userName: string | null;
//   login: (u: string, p: string) => Promise<void>;
//   register: (u: string, p: string) => Promise<void>;
//   logout: () => void;
// };
// const Ctx = createContext<AuthCtx>(null!);

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [userName, setUserName] = useState<string | null>(localStorage.getItem("userName"));

//   async function login(UserName: string, Password: string) {
//     const res = await api.post("/auth/login", { UserName, Password });
//     localStorage.setItem("token", res.data.token);
//     localStorage.setItem("userName", res.data.userName);
//     setUserName(res.data.userName);
//   }
//   async function register(UserName: string, Password: string) {
//     const res = await api.post("/auth/register", { UserName, Password });
//     localStorage.setItem("token", res.data.token);
//     localStorage.setItem("userName", res.data.userName);
//     setUserName(res.data.userName);
//   }
//   function logout() {
//     localStorage.removeItem("token");
//     localStorage.removeItem("userName");
//     setUserName(null);
//   }

//   return <Ctx.Provider value={{ userName, login, register, logout }}>{children}</Ctx.Provider>;
// }

// export const useAuth = () => useContext(Ctx);

// src/auth/AuthContext.tsx
// import { createContext, useContext, useEffect, useState } from "react";
// import { api } from "../api/axios";

// type AuthCtx = {
//   userName: string | null;
//   isAuthenticated: boolean;
//   loading: boolean;
//   login: (userName: string, password: string) => Promise<void>;
//   register: (userName: string, password: string) => Promise<void>;
//   logout: () => void;
// };

// const Ctx = createContext<AuthCtx>({} as AuthCtx);

// export function AuthProvider({ children }: { children: React.ReactNode }) {
//   const [userName, setUserName] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   // ---- rehydrate on page load
//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     if (!token) {
//       setLoading(false);
//       return;
//     }

//     // Optional: verify token & fetch current user
//     (async () => {
//       try {
//         const { data } = await api.get<{ userName: string }>("/auth/me");
//         setUserName(data.userName ?? "User");
//       } catch {
//         // token invalid -> clear it
//         localStorage.removeItem("token");
//         setUserName(null);
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, []);

//   const login = async (user: string, password: string) => {
//     const { data } = await api.post<{ token: string; userName: string }>("/auth/login", {
//       userName: user,
//       password,
//     });
//     localStorage.setItem("token", data.token);
//     setUserName(data.userName ?? user);
//   };

//   const register = async (user: string, password: string) => {
//     const { data } = await api.post<{ token: string; userName: string }>("/auth/register", {
//       userName: user,
//       password,
//     });
//     localStorage.setItem("token", data.token);
//     setUserName(data.userName ?? user);
//   };

//   const logout = () => {
//     localStorage.removeItem("token");
//     setUserName(null);
//   };

//   return (
//     <Ctx.Provider
//       value={{
//         userName,
//         isAuthenticated: !!userName,
//         loading,
//         login,
//         register,
//         logout,
//       }}
//     >
//       {children}
//     </Ctx.Provider>
//   );
// }

// export const useAuth = () => useContext(Ctx);
// src/auth/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/axios";

type AuthCtx = {
  userName: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (userName: string, password: string) => Promise<void>;
  register: (userName: string, password: string) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Dev-only: always start from login page
    const FORCE_FRESH_LOGIN = import.meta.env.DEV;
    if (FORCE_FRESH_LOGIN) {
      localStorage.removeItem("token");
      setUserName(null);
      setLoading(false);
      return;
    }

    // Normal rehydration (prod or when FORCE_FRESH_LOGIN is false)
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        // Optional: verify token and fetch current user
        const { data } = await api.get<{ userName: string }>("/auth/me");
        setUserName(data.userName ?? "User");
      } catch {
        // Token invalid/expired → clear and require login
        localStorage.removeItem("token");
        setUserName(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (user: string, password: string) => {
    const { data } = await api.post<{ token: string; userName: string }>(
      "/auth/login",
      { userName: user, password }
    );
    localStorage.setItem("token", data.token);
    setUserName(data.userName ?? user);
  };

  const register = async (user: string, password: string) => {
    const { data } = await api.post<{ token: string; userName: string }>(
      "/auth/register",
      { userName: user, password }
    );
    localStorage.setItem("token", data.token);
    setUserName(data.userName ?? user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUserName(null);
  };

  return (
    <Ctx.Provider
      value={{
        userName,
        isAuthenticated: !!userName,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
