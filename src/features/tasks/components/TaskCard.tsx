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

  return (
    <button
      onClick={() => open(task.id)}
      className="group w-full rounded-md border border-border bg-card p-3 text-left transition hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex items-start gap-2">
        <span
          className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", p.dot)}
        />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium leading-snug text-foreground group-hover:text-primary">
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
      </div>

      {task.labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.labels.map((lid) => {
            const l = getLabel(lid);
            if (!l) return null;
            return (
              <span
                key={lid}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{ backgroundColor: `${l.color}18`, color: l.color }}
              >
                {l.name}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-2.5 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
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
