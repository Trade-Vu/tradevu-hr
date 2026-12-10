import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Info, PartyPopper, Calendar, FileText, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { notificationsApi } from "@/api";
import { useAuth } from "@/lib/AuthContext";

function getNotificationIcon(type) {
  switch (String(type || "").toUpperCase()) {
    case "PROMOTION":
      return { Icon: PartyPopper, className: "bg-purple-50 text-purple-600" };
    case "STATUS_CHANGE":
      return { Icon: Info, className: "bg-blue-50 text-blue-600" };
    case "LEAVE":
    case "LEAVE_APPROVED":
    case "LEAVE_REJECTED":
    case "LEAVE_REQUEST":
      return { Icon: Calendar, className: "bg-emerald-50 text-emerald-600" };
    case "DOCUMENT":
      return { Icon: FileText, className: "bg-amber-50 text-amber-600" };
    default:
      return { Icon: Bell, className: "bg-slate-100 text-slate-600" };
  }
}

export default function NotificationBell() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications", user?.id || user?._id],
    queryFn: async () => {
      const res = await notificationsApi.getMy({ limit: 20 });
      const list = Array.isArray(res) ? res : res?.data || [];
      return (Array.isArray(list) ? list : []).map((n) => ({
        ...n,
        id: n._id || n.id,
      }));
    },
    enabled: Boolean(user),
    refetchInterval: 60000,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markOneMutation = useMutation({
    mutationFn: (id) => notificationsApi.markOneRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const formatTime = (dateVal) => {
    if (!dateVal) return "";
    try {
      return formatDistanceToNow(new Date(dateVal), { addSuffix: true });
    } catch {
      return "";
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-semibold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-80 sm:w-96 p-0 rounded-xl border border-slate-200/80 bg-white shadow-lg overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900 font-heading">Notifications</h3>
            {unreadCount > 0 && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {unreadCount} new
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => markAllMutation.mutate()}
              disabled={markAllMutation.isPending}
              className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900"
            >
              <CheckCheck className="w-3.5 h-3.5 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-6 text-center text-xs text-slate-400">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-700">All caught up</p>
              <p className="mt-0.5 text-[11px] text-slate-400">No notifications right now.</p>
            </div>
          ) : (
            notifications.map((item) => {
              const { Icon, className: iconClass } = getNotificationIcon(item.type);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!item.isRead) markOneMutation.mutate(item.id);
                  }}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50/80 ${
                    !item.isRead ? "bg-slate-50/60" : "bg-white"
                  }`}
                >
                  <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-xs leading-snug ${!item.isRead ? "font-semibold text-slate-900" : "font-medium text-slate-700"}`}>
                        {item.title}
                      </p>
                      {!item.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                    </div>
                    {item.message && (
                      <p className="mt-0.5 text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {item.message}
                      </p>
                    )}
                    {item.createdAt && (
                      <p className="mt-1 text-[10px] text-slate-400">{formatTime(item.createdAt)}</p>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
