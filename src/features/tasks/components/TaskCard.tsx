import { Calendar, MessageSquare, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { AvatarStack } from "@/features/tasks/components/MemberAvatar";
import {
  getLabel,
  getProject,
  priorityMeta,
  formatDate,
  type Task,
} from "@/features/workspace/model";
import { useTaskDrawer } from "@/features/tasks/TaskDrawerProvider";

interface Props {
  task: Task;
  showProject?: boolean;
}

export function TaskCard({ task, showProject }: Props) {
  const { open } = useTaskDrawer();
  const p = priorityMeta[task.priority];
  const project = getProject(task.projectId);
  const overdue =
    task.status !== "done" &&
    task.dueDate &&
    new Date(task.dueDate).getTime() < Date.now();

  return (
    <button
      onClick={() => open(task.id)}
      className="group panel w-full border p-3.5 text-left transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-[0_8px_24px_-18px_var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="flex items-start gap-2">
        <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", p.dot)} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
            {task.title}
          </div>
          {showProject && project && (
            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              {project.name}
            </div>
          )}
        </div>
        <span className={cn("shrink-0 text-[10px] font-semibold", p.color)}>
          {p.label}
        </span>
      </div>

      {task.labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.labels.map((lid) => {
            const l = getLabel(lid);
            if (!l) return null;
            return (
              <span
                key={lid}
                className="inline-flex max-w-full items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: `${l.color}18`, color: l.color }}
              >
                {l.name}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className={cn("flex items-center gap-1", overdue && "font-semibold text-destructive")}>
          <Calendar className="h-3 w-3" />
          {formatDate(task.dueDate)}
        </span>
        {(task.commentCount ?? 0) > 0 && (
          <span className="flex items-center gap-1">
            <MessageSquare className="h-3 w-3" />
            {task.commentCount}
          </span>
        )}
        {(task.attachmentCount ?? 0) > 0 && (
          <span className="flex items-center gap-1">
            <Paperclip className="h-3 w-3" />
            {task.attachmentCount}
          </span>
        )}
        <div className="ml-auto">
          <AvatarStack memberIds={task.assignees} />
        </div>
      </div>
    </button>
  );
}
