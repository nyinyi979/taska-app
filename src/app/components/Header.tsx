import { Link, useRouterState } from "@tanstack/react-router";
import { Search, Bell, Menu, PanelLeft } from "lucide-react";
import {
  currentUser,
  projects,
  getTask,
  notifications,
} from "@/features/workspace/model";
import { useCommandPalette } from "@/app/providers/CommandPaletteProvider";
import { useSidebarState } from "@/app/providers/SidebarProvider";
import { ThemeToggle } from "@/app/components/ThemeToggle";

export function TopBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setOpen } = useCommandPalette();
  const { toggle, isMobile } = useSidebarState();

  const crumbs = buildCrumbs(pathname);

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4">
      <button
        onClick={toggle}
        aria-label="Toggle sidebar"
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
      >
        {isMobile ? (
          <Menu className="h-4 w-4" />
        ) : (
          <PanelLeft className="h-4 w-4" />
        )}
      </button>

      <nav className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((c, i) => (
          <div key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground/60">/</span>}
            {c.to ? (
              <Link
                to={c.to}
                params={c.params as never}
                className="truncate text-muted-foreground transition hover:text-foreground"
              >
                {c.label}
              </Link>
            ) : (
              <span className="truncate font-medium text-foreground">
                {c.label}
              </span>
            )}
          </div>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-1">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-muted-foreground transition hover:bg-muted"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden rounded border border-border bg-background px-1 font-mono text-[10px] sm:inline">
            ⌘K
          </kbd>
        </button>
        <ThemeToggle />
        <Link
          to="/inbox"
          className="relative rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {notifications.some((notification) => !notification.read) && (
            <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
          )}
        </Link>
        <span
          className="ml-1 grid h-7 w-7 place-items-center rounded-full text-[11px] font-medium text-white"
          style={{ backgroundColor: currentUser.avatarColor }}
        >
          {currentUser.initials}
        </span>
      </div>
    </header>
  );
}

interface Crumb {
  label: string;
  to?: string;
  params?: Record<string, string>;
}

function buildCrumbs(pathname: string): Crumb[] {
  if (pathname === "/") return [{ label: "Home" }];
  if (pathname.startsWith("/inbox")) return [{ label: "Inbox" }];
  if (pathname.startsWith("/my-tasks")) return [{ label: "My Tasks" }];
  if (pathname.startsWith("/settings")) return [{ label: "Settings" }];
  if (pathname.startsWith("/search")) return [{ label: "Search" }];
  if (pathname.startsWith("/projects/")) {
    const parts = pathname.split("/").filter(Boolean);
    const id = parts[1];
    const project = projects.find((p) => p.id === id);
    const view = parts[2] ?? "board";
    return [
      { label: "Projects" },
      { label: project?.name ?? id, to: "/projects/$id/board", params: { id } },
      { label: view[0]?.toUpperCase() + view.slice(1) },
    ];
  }
  if (pathname.startsWith("/tasks/")) {
    const id = pathname.split("/")[2];
    const t = id ? getTask(id) : null;
    return [{ label: "Tasks" }, { label: t?.title ?? "Task" }];
  }
  return [{ label: "Home" }];
}
