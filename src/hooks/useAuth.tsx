import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface AuthContextType {
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{error: Error | null}>;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({children}: {children: ReactNode}) {
  const [isAdmin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/admin/session").then(r=>r.json()).then(data=>setAdmin(data.authenticated === true))
      .catch(()=>setAdmin(false)).finally(()=>setLoading(false));
  }, []);
  async function signIn(email: string, password: string) {
    try {
      const r = await fetch("/api/admin/login",{method:"POST", headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      if (!r.ok || !(await r.json()).ok) throw new Error("Ошибка входа");
      setAdmin(true);
      return {error:null};
    } catch { return {error:new Error("Ошибка входа")}; }
  }
  async function signOut() {
    const r = await fetch("/api/admin/logout",{method:"POST"});
    if (r.ok) setAdmin(false);
  }
  return <AuthContext.Provider value={{isAdmin,loading,signIn,signOut}}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx=useContext(AuthContext);
  if (!ctx) throw new Error("Missing AuthProvider");
  return ctx;
}
