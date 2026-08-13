import { CheckCircle2, Clock3, FolderKanban, ListTodo } from "lucide-react";
import {
  activities,
  currentUser,
  formatRelative,
  getMember,
  getProject,
  myTasks,
  tasks,
} from "@/features/workspace/model";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWorkspaceSectionPending } from "@/features/workspace/queries";

export default function HomePage() {
  const profilePending = useWorkspaceSectionPending("profile");
  const tasksPending = useWorkspaceSectionPending("tasks");
  const activitiesPending = useWorkspaceSectionPending("activities");
  const mine = myTasks();
  const dueSoon = mine.filter(
    (task) =>
      task.status !== "done" &&
      task.dueDate &&
      new Date(task.dueDate).getTime() < Date.now() + 7 * 86400000,
  );
  const stats = [
    {
      label: "My open tasks",
      value: mine.filter((task) => task.status !== "done").length,
      icon: ListTodo,
    },
    { label: "Due this week", value: dueSoon.length, icon: Clock3 },
    {
      label: "Completed",
      value: mine.filter((task) => task.status === "done").length,
      icon: CheckCircle2,
    },
    {
      label: "Active projects",
      value: new Set(tasks.map((task) => task.projectId)).size,
      icon: FolderKanban,
    },
  ];
  return (
    <div className="space-y-6">
      <div>
        {profilePending ? (
          <Skeleton className="h-8 w-64" />
        ) : (
          <h1 className="text-2xl font-semibold tracking-tight">
            Good to see you, {currentUser.name.split(" ")[0]}
          </h1>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          Here is what needs your attention.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-lg border border-border bg-card p-4"
          >
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{label}</span>
              <Icon className="h-4 w-4" />
            </div>
            {tasksPending ? (
              <Skeleton className="mt-2 h-9 w-12" />
            ) : (
              <div className="mt-2 text-3xl font-semibold">{value}</div>
            )}
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section>
          <h2 className="mb-3 text-sm font-semibold">Upcoming tasks</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {tasksPending &&
              [0, 1].map((item) => (
                <Skeleton key={item} className="h-32 w-full" />
              ))}
            {!tasksPending && dueSoon.slice(0, 6).map((task) => (
              <TaskCard key={task.id} task={task} showProject />
            ))}
            {!tasksPending && !dueSoon.length && (
              <Empty text="You have no tasks due this week." />
            )}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-sm font-semibold">Recent activity</h2>
          <div className="rounded-lg border border-border bg-card">
            {activitiesPending &&
              [0, 1, 2, 3].map((item) => (
                <div key={item} className="space-y-2 border-b p-3 last:border-0">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
              ))}
            {!activitiesPending && activities.slice(0, 8).map((activity) => (
              <div
                key={activity.id}
                className="border-b border-border p-3 last:border-0"
              >
                <p className="text-sm">
                  <span className="font-medium">
                    {getMember(activity.actorId).name}
                  </span>{" "}
                  {activity.text}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {getProject(activity.projectId)?.name} ·{" "}
                  {formatRelative(activity.createdAt)}
                </p>
              </div>
            ))}
            {!activitiesPending && !activities.length && (
              <Empty text="Activity will appear here." />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}
