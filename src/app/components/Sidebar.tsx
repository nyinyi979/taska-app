import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Inbox,
  CheckSquare,
  Settings,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  Circle,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  projects,
  currentUser,
  notifications,
} from "@/features/workspace/model";
import { useSidebarState } from "@/app/providers/SidebarProvider";
import { authToken } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWorkspaceSectionPending } from "@/features/workspace/queries";

export function Sidebar() {
  const { collapsed, setCollapsed, isMobile, mobileOpen, setMobileOpen } =
    useSidebarState();

  if (isMobile) {
    return (
      <>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm animate-in fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
        )}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl transition-transform duration-200 ease-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SidebarInner
            collapsed={false}
            onToggle={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
            mobileClose
          />
        </aside>
      </>
    );
  }

  return (
    <aside
      className={cn(
        "flex h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out",
        collapsed ? "w-[4.5rem]" : "w-[16.5rem]",
      )}
    >
      <SidebarInner
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
    </aside>
  );
}

interface InnerProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  mobileClose?: boolean;
}

function SidebarInner({
  collapsed,
  onToggle,
  onNavigate,
  mobileClose,
}: InnerProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const unreadInbox = notifications.filter((n) => !n.read).length;
  const profilePending = useWorkspaceSectionPending("profile");
  const projectsPending = useWorkspaceSectionPending("projects");

  const isActive = (path: string) =>
    path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(path + "/");

  return (
    <>
      <div className={cn("flex h-16 items-center gap-2.5 px-3", collapsed && "justify-center px-0")}>
        <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-[0_6px_16px_-8px_var(--sidebar-primary)]", collapsed && "hidden")}>
          <span className="text-sm font-bold tracking-[-0.03em]">T</span>
        </div>
        {!collapsed && (
          <span className="truncate text-[15px] font-semibold tracking-[-0.015em]">Taska</span>
        )}
        <button
          onClick={onToggle}
          className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/60 transition hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          aria-label={mobileClose ? "Close sidebar" : "Toggle sidebar"}
        >
          {mobileClose ? (
            <X className="h-4 w-4" />
          ) : collapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <ChevronsLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 pb-4 pt-2">
        <NavItem
          to="/"
          icon={Home}
          label="Home"
          active={isActive("/")}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <NavItem
          to="/my-tasks"
          icon={CheckSquare}
          label="My Tasks"
          active={isActive("/my-tasks")}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <NavItem
          to="/inbox"
          icon={Inbox}
          label="Inbox"
          badge={unreadInbox || undefined}
          active={isActive("/inbox")}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <div className="my-4 border-t border-sidebar-border" />

        {!collapsed && (
          <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/50">
              Projects
            </span>
            <Link
              to="/settings"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              aria-label="Create a project"
            >
              <Plus className="h-3 w-3" />
            </Link>
          </div>
        )}

        {projectsPending &&
          [0, 1, 2].map((item) => (
            <Skeleton
              key={item}
              className={cn("mx-2 h-7", collapsed && "mx-auto w-7")}
            />
          ))}
        {!projectsPending && projects.map((p) => (
          <Link
            key={p.id}
            to="/projects/$id/board"
            params={{ id: p.id }}
            onClick={onNavigate}
            aria-current={isActive(`/projects/${p.id}`) ? "page" : undefined}
            className={cn(
              "group flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              isActive(`/projects/${p.id}`)
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              collapsed && "justify-center",
            )}
            title={p.name}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            {!collapsed && (
              <>
                <span className="truncate">{p.name}</span>
                {p.unread ? (
                  <span className="ml-auto rounded-md bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-primary">
                    {p.unread}
                  </span>
                ) : null}
              </>
            )}
          </Link>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2.5">
        <NavItem
          to="/settings"
          icon={Settings}
          label="Settings"
          active={isActive("/settings")}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <div
          className={cn(
            "mt-2 flex items-center gap-2.5 rounded-xl bg-sidebar-accent/40 p-2",
            collapsed && "justify-center",
          )}
        >
          {profilePending ? (
            <Skeleton className="h-7 w-7 shrink-0 rounded-full bg-sidebar-accent" />
          ) : (
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-medium text-white"
              style={{ backgroundColor: currentUser.avatarColor }}
              role="img"
              aria-label={currentUser.name}
            >
              {currentUser.initials}
            </span>
          )}
          {!collapsed && profilePending ? (
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3 w-24 bg-sidebar-accent" />
              <Skeleton className="h-2.5 w-32 bg-sidebar-accent" />
            </div>
          ) : !collapsed ? (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">
                {currentUser.name}
              </div>
              <div className="truncate text-[10px] text-sidebar-foreground/50">
                {currentUser.email}
              </div>
            </div>
          ) : null}
          {!collapsed && (
            <Link
              to="/login"
              onClick={() => authToken.clear()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/60 transition hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              aria-label="Log out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </>
  );
}

interface NavItemProps {
  to: string;
  icon: typeof Circle;
  label: string;
  badge?: number;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}
function NavItem({
  to,
  icon: Icon,
  label,
  badge,
  active,
  collapsed,
  onNavigate,
}: NavItemProps) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
        collapsed && "justify-center",
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
      {!collapsed && badge ? (
        <span className="ml-auto rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-primary-foreground">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
