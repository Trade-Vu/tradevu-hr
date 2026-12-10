import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function SidebarSubLink({ to, title, icon: Icon, badge, isActive }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <Link
      to={to}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative w-full h-8 px-2.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center justify-between overflow-hidden outline-none",
        isActive
          ? "bg-[#0f172a] text-white shadow-xs font-semibold"
          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
      )}
    >
      {hovered && (
        <span
          className="pointer-events-none absolute -inset-px rounded-lg opacity-100 transition-opacity duration-200 z-0"
          style={{
            background: isActive
              ? `radial-gradient(90px circle at ${pos.x}px ${pos.y}px, rgba(99, 102, 241, 0.45), transparent 80%)`
              : `radial-gradient(90px circle at ${pos.x}px ${pos.y}px, rgba(79, 70, 229, 0.08), transparent 80%)`,
          }}
        />
      )}

      <span className="flex items-center gap-2 truncate relative z-10">
        <Icon
          className={cn(
            "w-3.5 h-3.5 shrink-0 transition-colors",
            isActive ? "text-white" : "text-slate-400 group-hover:text-slate-700"
          )}
        />
        <span className="truncate">{title}</span>
      </span>

      {badge && (
        <span
          className={cn(
            "px-1.5 py-0.2 rounded-full text-[10px] font-bold ml-1 relative z-10",
            isActive
              ? "bg-rose-500 text-white"
              : "bg-rose-50 text-rose-700 border border-rose-200/60"
          )}
        >
          {badge}
        </span>
      )}
    </Link>
  );
}

const CollapsedMenuButton = React.forwardRef(({ item, hasActiveChild, tooltip, ...props }, ref) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const Icon = item.icon;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <SidebarMenuButton
      ref={ref}
      tooltip={tooltip}
      isActive={hasActiveChild}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all duration-200 outline-none overflow-hidden",
        hasActiveChild
          ? "!bg-[#0f172a] !text-white shadow-sm font-semibold data-[active=true]:!bg-[#0f172a] data-[active=true]:!text-white"
          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
      )}
      {...props}
    >
      {hovered && (
        <span
          className="pointer-events-none absolute -inset-px rounded-xl opacity-100 transition-opacity duration-200 z-0"
          style={{
            background: hasActiveChild
              ? `radial-gradient(70px circle at ${pos.x}px ${pos.y}px, rgba(99, 102, 241, 0.45), transparent 80%)`
              : `radial-gradient(70px circle at ${pos.x}px ${pos.y}px, rgba(79, 70, 229, 0.12), transparent 80%)`,
          }}
        />
      )}

      <Icon
        className={cn(
          "w-5 h-5 shrink-0 relative z-10 transition-colors",
          hasActiveChild ? "!text-white" : "text-slate-600"
        )}
      />

      {item.badge && (
        <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-xs z-20">
          {item.badge}
        </span>
      )}
    </SidebarMenuButton>
  );
});
CollapsedMenuButton.displayName = "CollapsedMenuButton";

export default function SidebarNavItems({
  navItems,
  isCollapsed,
  openGroups,
  onToggleGroup,
  isRouteActive,
}) {
  return (
    <SidebarMenu className="gap-1.5 group-data-[collapsible=icon]:gap-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const hasActiveChild = item.children?.some((c) => isRouteActive(c.url));
        const isOpen = Boolean(openGroups[item.title]);

        if (isCollapsed) {
          return (
            <SidebarMenuItem key={item.title} className="w-full flex items-center justify-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <CollapsedMenuButton
                    item={item}
                    hasActiveChild={hasActiveChild}
                    tooltip={item.title}
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="right"
                  align="start"
                  sideOffset={14}
                  className="w-56 p-1.5 shadow-xl border border-slate-200/80 bg-white rounded-2xl z-50 font-sans"
                >
                  <div className="px-3 py-2 text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                    <span>{item.title}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <DropdownMenuSeparator className="my-1 bg-slate-100" />
                  {item.children?.map((child) => {
                    const isChildActive = isRouteActive(child.url);
                    const ChildIcon = child.icon;
                    return (
                      <DropdownMenuItem key={child.title} asChild className="cursor-pointer">
                        <Link
                          to={child.url}
                          className={cn(
                            "flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                            isChildActive
                              ? "bg-[#0f172a] text-white font-semibold shadow-2xs"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          )}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <ChildIcon
                              className={cn(
                                "w-4 h-4 shrink-0",
                                isChildActive ? "text-white" : "text-slate-400"
                              )}
                            />
                            <span className="truncate">{child.title}</span>
                          </span>
                          {child.badge && (
                            <span
                              className={cn(
                                "ml-auto px-1.5 py-0.2 rounded-full text-[10px] font-bold",
                                isChildActive
                                  ? "bg-rose-500 text-white"
                                  : "bg-rose-50 text-rose-700 border border-rose-200/60"
                              )}
                            >
                              {child.badge}
                            </span>
                          )}
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          );
        }

        return (
          <Collapsible
            key={item.title}
            open={isOpen}
            onOpenChange={() => onToggleGroup(item.title)}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  isActive={hasActiveChild && !isOpen}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold tracking-tight transition-all duration-150",
                    hasActiveChild && !isOpen
                      ? "bg-slate-100/90 text-slate-900 font-bold"
                      : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        hasActiveChild ? "text-slate-900" : "text-slate-400 group-hover:text-slate-600"
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 ml-auto shrink-0">
                    {item.badge && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight
                      className={cn(
                        "w-3.5 h-3.5 text-slate-400 transition-transform duration-200",
                        isOpen && "rotate-90 text-slate-600"
                      )}
                    />
                  </div>
                </SidebarMenuButton>
              </CollapsibleTrigger>

              <CollapsibleContent className="transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <SidebarMenuSub className="ml-4 pl-2.5 my-1 space-y-0.5 border-l border-slate-200/80">
                  {item.children?.map((child) => {
                    const isChildActive = isRouteActive(child.url);
                    return (
                      <SidebarMenuSubItem key={child.title}>
                        <SidebarMenuSubButton asChild isActive={isChildActive} className="p-0 h-auto">
                          <SidebarSubLink
                            to={child.url}
                            title={child.title}
                            icon={child.icon}
                            badge={child.badge}
                            isActive={isChildActive}
                          />
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        );
      })}
    </SidebarMenu>
  );
}
