import { msg, T, useGT, useMessages } from "gt-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import type { AgentStatusFilter } from "../../workspaceViewStore";

export const agentStatusLabels = {
  all: msg("All"),
  attention: msg("Needs you"),
  review: msg("Ready to review"),
  progress: msg("In progress"),
  idle: msg("Idle"),
  done: msg("Done"),
};

export function AgentWorkspaceHeader({
  filter,
  counts,
  onFilter,
  query,
  onQuery,
}: {
  readonly filter: AgentStatusFilter;
  readonly counts: Record<AgentStatusFilter, number>;
  readonly onFilter: (filter: AgentStatusFilter) => void;
  readonly query: string;
  readonly onQuery: (query: string) => void;
}) {
  const gt = useGT();
  const messages = useMessages();
  return (
    <header data-agent-workspace-header="" className="mb-6 flex flex-col gap-4 sm:gap-6">
      <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,40%)]">
        <h1 data-workspace-title="">
          <T>Your crew</T>
        </h1>
        <div className="w-full min-w-0 sm:max-w-64 sm:justify-self-end">
          <Input
            type="search"
            surface="glass"
            aria-label={gt("Search agents")}
            placeholder={gt("Search agents")}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
        </div>
      </div>
      <div
        data-workspace-glass=""
        role="group"
        aria-label={gt("Filter by status")}
        className="flex w-fit max-w-full gap-1 overflow-x-auto overflow-y-hidden rounded-xl p-1 [scrollbar-width:none]"
      >
        {(["all", "attention", "review", "progress"] as const).map((status) => (
          <Button
            key={status}
            size="sm"
            variant={filter === status ? "secondary" : "ghost-muted"}
            aria-pressed={filter === status}
            onClick={() => onFilter(status)}
          >
            {messages(agentStatusLabels[status])}
            <span className="tabular-nums">{counts[status]}</span>
          </Button>
        ))}
      </div>
    </header>
  );
}
