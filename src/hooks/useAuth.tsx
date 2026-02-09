import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface Profile {
  steam_id: string;
  display_name: string | null;
  avatar_url: string | null;
  trade_url: string | null;
  balance: number;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInWithSteam: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("steam_id, display_name, avatar_url, trade_url, balance")
      .eq("user_id", userId)
      .maybeSingle();

    if (data && !error) {
      setProfile({
        steam_id: data.steam_id,
        display_name: data.display_name,
        avatar_url: data.avatar_url,
        trade_url: data.trade_url,
        balance: Number(data.balance),
      });
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        // Defer Supabase call to prevent deadlock
        setTimeout(() => fetchProfile(session.user.id), 0);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        fetchProfile(session.user.id);
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const signInWithSteam = () => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const redirectUrl = encodeURIComponent(window.location.origin);
    const authUrl = `${supabaseUrl}/functions/v1/steam-auth?redirect_url=${redirectUrl}`;
    
    // Open in a popup window to avoid iframe restrictions from Steam
    const width = 800;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const popup = window.open(
      authUrl,
      "steam_login",
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no`
    );

    // Listen for the popup to send tokens back
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "steam-auth-callback") {
        const { access_token, refresh_token } = event.data;
        if (access_token && refresh_token) {
          supabase.auth
            .setSession({ access_token, refresh_token })
            .then(({ error }) => {
              if (error) {
                console.error("Error setting session:", error);
              }
            });
        }
        window.removeEventListener("message", handleMessage);
      }
    };
    window.addEventListener("message", handleMessage);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signOut,
        signInWithSteam,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
