import { Bell, CheckCheck, LoaderCircle } from "lucide-react";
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
import { EmptyState, Page, PageHeader } from "@/components/ui/Page";
export default function InboxPage() {
  const drawer = useTaskDrawer();
  const refresh = useRefreshNotifications();
  const notificationsPending = useWorkspaceSectionPending("notifications");
  const [readingId, setReadingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const unreadCount = notifications.filter((notification) => !notification.read).length;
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
    <Page narrow>
      <PageHeader
        title="Inbox"
        description={
          unreadCount > 0
            ? `${unreadCount} unread ${unreadCount === 1 ? "update" : "updates"} need your attention.`
            : "Assignments and project updates will appear here."
        }
        actions={<Button
          variant="outline"
          disabled={unreadCount === 0}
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
          <CheckCheck />
          Mark all read
        </Button>}
      />
      <div className="panel overflow-hidden border">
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
              className={`flex w-full gap-3 border-b border-border p-4 text-left transition-colors last:border-0 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none ${notification.read ? "text-muted-foreground" : "bg-primary/[0.035]"}`}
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
                  <span className="font-semibold text-foreground">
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
          <EmptyState
            className="border-0 bg-transparent"
            icon={Bell}
            title="You’re all caught up"
            description="New assignments, comments, and project invitations will appear here."
          />
        )}
      </div>
    </Page>
  );
}
