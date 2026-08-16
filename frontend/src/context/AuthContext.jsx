import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { getMe } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async (session) => {
    if (!session) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      console.log("Session found, calling /auth/me...");
      const res = await getMe();
      console.log("Auth me response:", res.data);
      setUser(res.data.data);
      setProfile(res.data.data.profile);
    } catch (err) {
      console.error("Failed to load user:", err);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      console.log("Initial session:", data.session ? "found" : "none");
      loadUser(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        console.log("Auth state changed:", _event);
        loadUser(session);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    try {
      const res = await getMe();
      setProfile(res.data.data.profile);
    } catch (err) {
      console.error("Failed to refresh profile:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
