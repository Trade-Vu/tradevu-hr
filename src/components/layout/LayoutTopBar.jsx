import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import NotificationBell from "./NotificationBell";

export default function LayoutTopBar({
  currentParentItem,
  currentSubItem,
  extraBreadcrumb,
  canSwitchViews,
  canSeeAdminViews,
  onResetBreadcrumb,
}) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/80 px-4 md:px-6 backdrop-blur-md shrink-0 box-border">
      <div className="flex items-center gap-3 min-w-0">
        <SidebarTrigger className="text-slate-500 hover:text-slate-900 rounded-lg p-1.5 hover:bg-slate-100 transition-colors" />
        <Separator orientation="vertical" className="h-4 bg-slate-200/80" />

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs truncate">
          {currentParentItem?.url ? (
            <Link
              to={currentParentItem.url}
              className="font-medium text-slate-400 hover:text-slate-700 transition-colors"
            >
              {currentParentItem.title}
            </Link>
          ) : (
            <span className="font-medium text-slate-400">
              {currentParentItem?.title || "Dashboard"}
            </span>
          )}

          {currentSubItem && (
            <>
              <span className="text-slate-300">/</span>
              {extraBreadcrumb ? (
                <button
                  type="button"
                  onClick={() => onResetBreadcrumb(currentSubItem.url)}
                  className="font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  {currentSubItem.title}
                </button>
              ) : (
                <Link
                  to={currentSubItem.url}
                  className="font-semibold text-slate-800 hover:text-slate-900 transition-colors"
                >
                  {currentSubItem.title}
                </Link>
              )}
            </>
          )}

          {extraBreadcrumb && (
            <>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-800 truncate">{extraBreadcrumb}</span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <NotificationBell />
        {canSwitchViews && (
          <Badge
            variant="outline"
            className="hidden sm:inline-flex text-[11px] font-medium px-2.5 py-0.5 bg-blue-50 text-blue-700 border-blue-200/70 rounded-full"
          >
            {canSeeAdminViews ? "Admin View" : "Employee View"}
          </Badge>
        )}
      </div>
    </header>
  );
}
