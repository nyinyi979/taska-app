import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Sidebar } from "@/app/components/Sidebar";
import { TopBar } from "@/app/components/Header";
import { CommandPalette } from "@/app/components/CommandPalette";
import { TaskDrawer } from "@/features/tasks/components/TaskDrawer";
import { AddTaskProvider } from "@/features/tasks/components/AddTaskDialog";
import { SidebarProvider } from "@/app/providers/SidebarProvider";
import { CommandPaletteProvider } from "@/app/providers/CommandPaletteProvider";
import { TaskDrawerProvider } from "@/features/tasks/TaskDrawerProvider";
import {
  useNotificationEvents,
  useWorkspace,
} from "@/features/workspace/queries";
import { authToken } from "@/lib/api-client";
export default function Layout({ children }: { children: ReactNode }) {
  const workspace = useWorkspace();
  useNotificationEvents();
  if (workspace.isError)
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="max-w-md rounded-lg border bg-card p-6 text-center">
          <h1 className="font-semibold">Could not load Taska</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {workspace.error?.message ?? "The workspace request failed."}
          </p>
          <Link
            to="/login"
            onClick={() => authToken.clear()}
            className="mt-4 inline-block text-sm font-medium text-primary"
          >
            Return to sign in
          </Link>
        </div>
      </div>
    );
  return (
    <SidebarProvider>
      <CommandPaletteProvider>
        <TaskDrawerProvider>
          <AddTaskProvider>
            <div className="flex h-screen overflow-hidden bg-background">
              <Sidebar />
              <div className="flex min-w-0 flex-1 flex-col">
                <TopBar />
                <main className="flex-1 overflow-y-auto p-4 sm:p-6">
                  {children}
                </main>
              </div>
            </div>
            <CommandPalette />
            <TaskDrawer />
          </AddTaskProvider>
        </TaskDrawerProvider>
      </CommandPaletteProvider>
    </SidebarProvider>
  );
}
