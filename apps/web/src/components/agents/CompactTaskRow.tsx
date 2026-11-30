/* oxlint-disable shadcn/no-unknown-classes -- Row styles live in agentFeed.css. */
import { Bot, ChevronRight, FileDiff, GitBranch } from "lucide-react";
import { useGT, useLocale, useMessages } from "gt-react";
import type { ReactNode } from "react";

import { useNowMinute } from "../../hooks/useNowMinute";
import { formatRelativeTimeLabel } from "../../timestampFormat";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../ui/collapsible";
import { taskRowMetadata } from "./taskRowMetadata";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";

export function CompactTaskRow({
  title,
  project,
  provider,
  providerIcon,
  branch,
  status,
  state,
  updatedAt,
  fileCount,
  open,
  onOpenChange,
  selected,
  children,
}: {
  readonly title: string;
  readonly project: string;
  readonly provider: string;
  readonly providerIcon?: ReactNode;
  readonly branch: string | null;
  readonly status: string;
  readonly state: string;
  readonly updatedAt: string;
  readonly fileCount?: number | undefined;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly selected?: boolean;
  readonly children: ReactNode;
}) {
  const gt = useGT();
  const messages = useMessages();
  const locale = useLocale();
  const absoluteTime = new Date(updatedAt).toLocaleString(locale);
  const now = Date.parse(useNowMinute() + ":00Z");
  const meta = taskRowMetadata(title, branch);
  const filesLabel =
    fileCount === undefined
      ? undefined
      : gt("{count, plural, one {{count} file changed} other {{count} files changed}}", {
          count: fileCount,
        });
  return (
    <article className="feed-task-row" data-state={state} data-selected={selected}>
      <Collapsible open={open} onOpenChange={onOpenChange}>
        <header className="feed-row-head">
          <h2 aria-label={title}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <CollapsibleTrigger
                    render={<button className="feed-row-toggle" />}
                    aria-label={title}
                  />
                }
              >
                <ChevronRight className="feed-row-chevron" aria-hidden="true" />
                <span className="feed-row-copy">
                  <span className="feed-row-title">{meta.title}</span>
                  <span className="feed-row-caption">
                    <span>{project}</span>
                    <span aria-hidden="true">·</span>
                    {providerIcon ?? <Bot size={11} aria-hidden="true" />}
                    <span>{provider}</span>
                  </span>
                </span>
              </TooltipTrigger>
              <TooltipPopup>{title}</TooltipPopup>
            </Tooltip>
          </h2>
          <div className="feed-row-meta">
            <Tooltip>
              <TooltipTrigger tabIndex={-1} render={<span className="feed-row-status" />}>
                <span className="feed-state" role="img" aria-label={status} />
                <span className="feed-row-status-label" aria-hidden="true">
                  {status}
                </span>
              </TooltipTrigger>
              <TooltipPopup>{status}</TooltipPopup>
            </Tooltip>
            {meta.area && <span className="feed-meta-chip feed-meta-area">{meta.area}</span>}
            {branch && (
              <Tooltip>
                <TooltipTrigger
                  tabIndex={-1}
                  render={<span className="feed-meta-chip feed-meta-branch" />}
                >
                  <GitBranch size={11} aria-hidden="true" />
                  <span>{branch}</span>
                </TooltipTrigger>
                <TooltipPopup>{branch}</TooltipPopup>
              </Tooltip>
            )}
            {fileCount !== undefined && (
              <Tooltip>
                <TooltipTrigger
                  tabIndex={-1}
                  render={
                    <span
                      className="feed-meta-chip feed-meta-files"
                      role="img"
                      aria-label={filesLabel}
                    />
                  }
                >
                  <FileDiff size={11} aria-hidden="true" />
                  <span>{fileCount}</span>
                </TooltipTrigger>
                <TooltipPopup>{filesLabel}</TooltipPopup>
              </Tooltip>
            )}
          </div>
          <Tooltip>
            <TooltipTrigger
              tabIndex={-1}
              render={<time dateTime={updatedAt} aria-label={absoluteTime} />}
            >
              {formatRelativeTimeLabel(updatedAt, now, messages)}
            </TooltipTrigger>
            <TooltipPopup>{absoluteTime}</TooltipPopup>
          </Tooltip>
        </header>
        <CollapsiblePanel keepMounted>
          <div className="feed-row-details">{children}</div>
        </CollapsiblePanel>
      </Collapsible>
    </article>
  );
}
