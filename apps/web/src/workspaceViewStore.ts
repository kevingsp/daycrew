import { create } from "zustand";

import type {
  WorkspaceFilter,
  WorkspaceStatus,
} from "./components/workspaces/workspaceOverview.logic";

export type AgentStatusFilter = "all" | "attention" | "review" | "progress";
export type WorkspaceScrollKey = "agents:list" | "agents:grid" | "workspaces";

interface WorkspaceViewState {
  agents: { filter: AgentStatusFilter; query: string; gridLimit: number; listLimit: number };
  workspaces: {
    projectKey: string;
    filter: WorkspaceFilter;
    query: string;
    collapsed: ReadonlySet<WorkspaceStatus>;
    visibleDone: number;
  };
  scroll: Record<WorkspaceScrollKey, number>;
  expandedAgentRows: ReadonlySet<string>;
  actions: {
    setAgentRowExpanded: (key: string, expanded: boolean) => void;
    setAgentFilter: (filter: AgentStatusFilter) => void;
    setAgentQuery: (query: string) => void;
    setAgentLimit: (view: "gridLimit" | "listLimit", limit: number) => void;
    updateWorkspaces: (patch: Partial<WorkspaceViewState["workspaces"]>) => void;
    rememberScroll: (view: WorkspaceScrollKey, top: number) => void;
  };
}

export const useWorkspaceViewStore = create<WorkspaceViewState>((set) => ({
  agents: { filter: "all", query: "", gridLimit: 12, listLimit: 20 },
  workspaces: {
    projectKey: "",
    filter: "all",
    query: "",
    collapsed: new Set(["done"]),
    visibleDone: 50,
  },
  scroll: { "agents:list": 0, "agents:grid": 0, workspaces: 0 },
  expandedAgentRows: new Set(),
  actions: {
    setAgentRowExpanded: (key, expanded) =>
      set((state) => {
        if (state.expandedAgentRows.has(key) === expanded) return state;
        const next = new Set(state.expandedAgentRows);
        if (expanded) next.add(key);
        else next.delete(key);
        return { expandedAgentRows: next };
      }),
    setAgentFilter: (filter) =>
      set((state) => ({
        agents: { ...state.agents, filter, gridLimit: 12, listLimit: 20 },
        scroll: { ...state.scroll, "agents:list": 0, "agents:grid": 0 },
      })),
    setAgentQuery: (query) =>
      set((state) => ({
        agents: { ...state.agents, query, gridLimit: 12, listLimit: 20 },
        scroll: { ...state.scroll, "agents:list": 0, "agents:grid": 0 },
      })),
    setAgentLimit: (view, limit) =>
      set((state) => ({ agents: { ...state.agents, [view]: limit } })),
    updateWorkspaces: (patch) =>
      set((state) => ({
        workspaces: { ...state.workspaces, ...patch },
        ...(patch.projectKey !== undefined ||
        patch.filter !== undefined ||
        patch.query !== undefined
          ? { scroll: { ...state.scroll, workspaces: 0 } }
          : {}),
      })),
    rememberScroll: (view, top) =>
      set((state) =>
        state.scroll[view] === top ? state : { scroll: { ...state.scroll, [view]: top } },
      ),
  },
}));
