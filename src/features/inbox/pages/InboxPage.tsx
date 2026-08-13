import { CheckCheck, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useTaskDrawer } from "@/features/tasks/TaskDrawerProvider";
import { useRefreshNotifications } from "@/features/workspace/queries";
import { workspaceApi } from "@/features/workspace/api";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWorkspaceSectionPending } from "@/features/workspace/queries";
import {
  formatRelative,
  getMember,
  getProject,
  getTask,
  notifications,
} from "@/features/workspace/model";
export default function InboxPage() {
  const drawer = useTaskDrawer();
  const refresh = useRefreshNotifications();
  const notificationsPending = useWorkspaceSectionPending("notifications");
  const [readingId, setReadingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const read = async (id: string, taskId?: string | null) => {
    if (readingId) return;
    setReadingId(id);
    try {
      await workspaceApi.readNotification(id);
      await refresh();
      if (taskId) drawer.open(taskId);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not open notification",
      );
    } finally {
      setReadingId(null);
    }
  };
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Inbox</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Assignments and updates that need your attention.
          </p>
        </div>
        <Button
          variant="outline"
          loading={markingAll}
          loadingText="Marking read…"
          onClick={async () => {
            setMarkingAll(true);
            try {
              await workspaceApi.readAllNotifications();
              await refresh();
            } catch (error) {
              toast.error(
                error instanceof Error
                  ? error.message
                  : "Could not mark notifications as read",
              );
            } finally {
              setMarkingAll(false);
            }
          }}
        >
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all read
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {notificationsPending &&
          [0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-2 border-b p-4 last:border-0">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        {!notificationsPending &&
          notifications.map((notification) => (
            <button
              key={notification.id}
              disabled={readingId !== null}
              aria-busy={readingId === notification.id || undefined}
              onClick={() => read(notification.id, notification.taskId)}
              className={`flex w-full gap-3 border-b border-border p-4 text-left last:border-0 hover:bg-muted/50 disabled:pointer-events-none ${notification.read ? "opacity-65" : ""}`}
            >
              {readingId === notification.id ? (
                <LoaderCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
              ) : (
                <span
                  className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary"
                  style={{
                    visibility: notification.read ? "hidden" : "visible",
                  }}
                />
              )}
              <div>
                <p className="text-sm">
                  <span className="font-medium">
                    {getMember(notification.actorId).name}
                  </span>{" "}
                  {notification.text}{" "}
                  <span className="font-medium">
                    {notification.taskId
                      ? getTask(notification.taskId)?.title
                      : (getProject(notification.projectId)?.name ??
                        "a project")}
                  </span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatRelative(notification.createdAt)}
                </p>
              </div>
            </button>
          ))}
        {!notificationsPending && !notifications.length && (
          <div className="p-10 text-center text-sm text-muted-foreground">
            You are all caught up.
          </div>
        )}
      </div>
    </div>
  );
}
