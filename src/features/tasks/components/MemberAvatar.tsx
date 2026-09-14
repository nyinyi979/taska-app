import { getMember } from "@/features/workspace/model";
import { cn } from "@/lib/utils";

interface AvatarProps {
  memberId: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  xs: "h-5 w-5 text-[10px]",
  sm: "h-6 w-6 text-[11px]",
  md: "h-8 w-8 text-xs",
  lg: "h-12 w-12 text-sm",
};

export function MemberAvatar({
  memberId,
  size = "sm",
  className,
}: AvatarProps) {
  const m = getMember(memberId);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-medium text-white ring-2 ring-background",
        sizes[size],
        className,
      )}
      style={{ backgroundColor: m.avatarColor }}
      title={m.name}
      role="img"
      aria-label={m.name}
    >
      {m.initials}
    </span>
  );
}

export function AvatarStack({
  memberIds,
  max = 3,
}: {
  memberIds: string[];
  max?: number;
}) {
  const shown = memberIds.slice(0, max);
  const extra = memberIds.length - shown.length;
  return (
    <div className="flex -space-x-1.5">
      {shown.map((id) => (
        <MemberAvatar key={id} memberId={id} />
      ))}
      {extra > 0 && (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground ring-2 ring-background">
          +{extra}
        </span>
      )}
    </div>
  );
}
