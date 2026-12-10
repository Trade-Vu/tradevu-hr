import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authApi } from "@/api";
import { useAuth } from "@/lib/AuthContext";
import { PAGE_ROUTES } from "@/constants/pageRoutes";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, checkAppState } = useAuth();
  const token = searchParams.get("token") || "";

  const [status, setStatus] = useState(token ? "verifying" : "error");
  const [message, setMessage] = useState(
    token ? "Confirming your email address..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    (async () => {
      try {
        await authApi.verifyEmail(token);
        if (!active) return;
        setStatus("success");
        setMessage("Your email address has been verified. All workspace actions are now unlocked.");
        if (typeof checkAppState === "function") {
          await checkAppState();
        }
      } catch (err) {
        if (!active) return;
        const msg =
          err?.raw?.response?.data?.message ||
          err?.response?.data?.message ||
          err?.message ||
          "This verification link is invalid or has expired.";
        setStatus("error");
        setMessage(Array.isArray(msg) ? msg.join(", ") : msg);
      }
    })();

    return () => {
      active = false;
    };
  }, [token, checkAppState]);

  const handleContinue = () => {
    navigate(isAuthenticated ? PAGE_ROUTES.DASHBOARD : PAGE_ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 sm:p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
          {status === "verifying" && <Loader2 className="h-6 w-6 text-slate-700 animate-spin" />}
          {status === "success" && <CheckCircle2 className="h-6 w-6 text-emerald-600" />}
          {status === "error" && <AlertCircle className="h-6 w-6 text-rose-600" />}
        </div>

        <h1 className="font-heading text-xl font-bold text-slate-900">
          {status === "verifying"
            ? "Verifying your email"
            : status === "success"
              ? "Email verified"
              : "Verification failed"}
        </h1>

        <p className="mt-2 text-sm text-slate-500 leading-relaxed">{message}</p>

        {status !== "verifying" && (
          <Button
            onClick={handleContinue}
            className="mt-6 w-full bg-slate-900 hover:bg-slate-800 text-white"
          >
            <span>{isAuthenticated ? "Continue to Workspace" : "Go to Sign In"}</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
