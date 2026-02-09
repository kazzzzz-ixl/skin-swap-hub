import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, AlertCircle } from "lucide-react";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      const errorMessages: Record<string, string> = {
        steam_verification_failed: "Steam login could not be verified. Please try again.",
        invalid_steam_id: "Could not retrieve your Steam ID. Please try again.",
        server_config: "Server configuration error. Please contact support.",
        user_creation_failed: "Failed to create your account. Please try again.",
        sign_in_failed: "Failed to sign you in. Please try again.",
      };
      setError(errorMessages[errorParam] || "An unknown error occurred.");
      return;
    }

    // Extract tokens from URL hash
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");

    if (accessToken && refreshToken) {
      // If opened as a popup, send tokens back to the opener window
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(
          {
            type: "steam-auth-callback",
            access_token: accessToken,
            refresh_token: refreshToken,
          },
          window.location.origin
        );
        window.close();
        return;
      }

      // Fallback: set session directly (if not in a popup)
      supabase.auth
        .setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
        .then(({ error }) => {
          if (error) {
            console.error("Error setting session:", error);
            setError("Failed to complete sign in. Please try again.");
          } else {
            navigate("/trade", { replace: true });
          }
        });
    } else {
      setError("No authentication tokens received. Please try again.");
    }
  }, [navigate, searchParams]);

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-display font-bold text-foreground mb-2">
            Authentication Failed
          </h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <button
            onClick={() => navigate("/", { replace: true })}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground font-medium">
          Signing you in with Steam...
        </p>
      </div>
    </div>
  );
};

export default AuthCallback;
