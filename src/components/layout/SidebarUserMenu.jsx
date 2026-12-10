import React from "react";
import { Briefcase, ChevronsUpDown, LogOut, Settings, UserCircle, Users } from "lucide-react";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { SidebarFooter } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function SidebarUserMenu({
  user,
  isCollapsed,
  userIsSuperAdmin,
  userIsHrAdmin,
  canSwitchViews,
  canSeeAdminViews,
  onSwitchViewMode,
  onNavigate,
  onLogout,
}) {
  const displayName = user?.full_name || user?.fullName || "User";
  const avatarSrc = user?.avatar_url || user?.avatarUrl;
  const roleLabel = userIsSuperAdmin
    ? "Super Admin"
    : userIsHrAdmin
      ? "HR Admin"
      : user?.role || "User";

  return (
    <SidebarFooter className="p-2 border-t border-slate-100 bg-white">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "w-full flex items-center gap-2.5 rounded-xl transition-colors text-left outline-none hover:bg-slate-50 cursor-pointer",
              isCollapsed ? "p-1.5 justify-center" : "p-2"
            )}
          >
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
              ) : (
                <UserCircle className="w-5 h-5" />
              )}
            </div>
            {!isCollapsed && (
              <>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-semibold truncate leading-tight text-slate-900">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate">{user?.email}</span>
                </div>
                <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 ml-auto shrink-0" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align={isCollapsed ? "start" : "end"}
          side={isCollapsed ? "right" : "top"}
          sideOffset={14}
          className="w-56 p-2 rounded-2xl shadow-xl border border-slate-200/80 bg-white z-50 text-xs font-sans"
        >
          <div className="px-2 py-1.5">
            <p className="font-semibold text-slate-900 truncate">{displayName}</p>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">{user?.email}</p>
            <Badge
              variant="outline"
              className="mt-1.5 text-[9px] px-1.5 py-0 bg-slate-50 text-slate-600 border-slate-200"
            >
              {roleLabel}
            </Badge>
          </div>

          <DropdownMenuSeparator className="my-1 bg-slate-100" />

          {userIsSuperAdmin && (
            <DropdownMenuItem
              onClick={() => onNavigate(PAGE_ROUTES.SETTINGS)}
              className="cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 mr-2 text-slate-500" />
              Settings
            </DropdownMenuItem>
          )}

          {canSwitchViews && (
            <DropdownMenuItem onClick={onSwitchViewMode} className="cursor-pointer">
              {canSeeAdminViews ? (
                <Briefcase className="w-3.5 h-3.5 mr-2 text-slate-500" />
              ) : (
                <Users className="w-3.5 h-3.5 mr-2 text-slate-500" />
              )}
              Switch to {canSeeAdminViews ? "Employee Portal" : "Admin Panel"}
            </DropdownMenuItem>
          )}

          {(userIsSuperAdmin || canSwitchViews) && (
            <DropdownMenuSeparator className="my-1 bg-slate-100" />
          )}

          <DropdownMenuItem
            onClick={onLogout}
            className="text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 mr-2 text-rose-500" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarFooter>
  );
}
