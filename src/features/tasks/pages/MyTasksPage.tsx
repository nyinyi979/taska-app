import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { useAddTask } from "@/features/tasks/components/AddTaskDialog";
import { myTasks, statusMeta, type Status } from "@/features/workspace/model";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWorkspaceSectionPending } from "@/features/workspace/queries";
const groups: Status[] = ["in_progress", "in_review", "todo", "done"];
export default function MyTasksPage() {
  const addTask = useAddTask();
  const tasks = myTasks();
  const tasksPending = useWorkspaceSectionPending("tasks");
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My tasks</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything assigned to you across projects.
          </p>
        </div>
        <Button onClick={() => addTask.open()}>
          <Plus className="mr-2 h-4 w-4" />
          New task
        </Button>
      </div>
      {tasksPending ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-32 w-full" />
          ))}
        </div>
      ) : groups.map((status) => {
        const items = tasks.filter((task) => task.status === status);
        return (
          <section key={status}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {statusMeta[status].label} · {items.length}
            </h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {items.map((task) => (
                <TaskCard key={task.id} task={task} showProject />
              ))}
              {!items.length && (
                <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                  No tasks here.
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
