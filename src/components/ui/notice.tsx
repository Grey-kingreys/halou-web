import type { ReactNode } from "react";

type NoticeProps = {
  tone: "danger" | "info";
  title: string;
  children?: ReactNode;
  /** What the user can do about it (retry, go back, sign in again). */
  action?: ReactNode;
};

const tones = {
  danger: { frame: "border-danger", title: "text-danger", role: "alert" },
  info: { frame: "border-border-control", title: "text-text", role: "status" },
} as const;

/** Inline message, delimited by its border only. */
export function Notice({ tone, title, children, action }: NoticeProps) {
  const style = tones[tone];
  return (
    <div
      role={style.role}
      className={`flex flex-col items-start gap-3 rounded-card border p-4 ${style.frame}`}
    >
      <p className={`font-semibold ${style.title}`}>{title}</p>
      {children ? <div className="text-text">{children}</div> : null}
      {action}
    </div>
  );
}
