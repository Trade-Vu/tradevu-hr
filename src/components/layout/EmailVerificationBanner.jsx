import React, { useState } from "react";
import { MailWarning, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authApi } from "@/api";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

export default function EmailVerificationBanner() {
  const { user, checkAppState } = useAuth();
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!user || user.isEmailVerified !== false) return null;

  const handleResend = async () => {
    setSending(true);
    try {
      const res = await authApi.resendVerification();
      if (res?.alreadyVerified) {
        toast.success("Your email is already verified!");
        if (typeof checkAppState === "function") await checkAppState();
      } else {
        toast.success(`Verification email sent to ${user.email}`);
      }
    } catch (err) {
      const msg =
        err?.raw?.response?.data?.message ||
        err?.response?.data?.message ||
        err?.message ||
        "Could not send verification email";
      toast.error(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (typeof checkAppState === "function") {
        await checkAppState();
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="border-b border-amber-200/80 bg-amber-50/90 px-4 py-2.5 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-amber-900">
          <MailWarning className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Verify your email (<span className="font-medium">{user.email}</span>) to invite employees and unlock all workspace actions.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleResend}
            disabled={sending}
            className="h-7 px-2.5 text-xs bg-white border-amber-300 text-amber-900 hover:bg-amber-100/60"
          >
            <Send className="w-3 h-3 mr-1.5" />
            {sending ? "Sending..." : "Resend email"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleRefresh}
            disabled={refreshing}
            className="h-7 px-2 text-xs text-amber-800 hover:bg-amber-100/60"
            title="Check verification status"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>
    </div>
  );
}
