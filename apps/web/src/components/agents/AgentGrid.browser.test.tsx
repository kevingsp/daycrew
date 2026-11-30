import { ProjectId, RunId, ThreadId } from "@t3tools/contracts";
import { describe, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { render } from "../../../test/render";
import { useWorkspaceViewStore } from "../../workspaceViewStore";
import { makeThreadFixture } from "../../test-fixtures";
import AgentGrid from "./AgentGrid";
import "../../index.css";

vi.mock("../../state/entities", () => ({
  useProjects: () => projects,
  useQuietThreadShells: () => threads,
  useHiddenThreadKeys: () => new Set(["environment-test\u0000agent-16"]),
  useDelegatedUnderParent: () => new Set(["environment-test\u0000agent-17"]),
  useAllEnvironmentShellsBootstrapped: () => true,
}));
vi.mock("../../state/shell", async () => {
  const { Atom } = await import("effect/reactivity");
  return { liveShellEnvironmentIdsAtom: Atom.make(new Set(["environment-test"])) };
});
vi.mock("../sidebar/providerEntries", async () => {
  const { Atom } = await import("effect/reactivity");
  return { sidebarProviderEntriesAtom: Atom.make(new Map()) };
});

const fixture = makeThreadFixture();
const projects = [
  {
    environmentId: fixture.environmentId,
    id: ProjectId.make("project-test"),
    title: "Daycrew",
    archivedAt: null,
  },
];
const threads = Array.from({ length: 18 }, (_, index) =>
  makeThreadFixture({
    id: ThreadId.make(`agent-${index}`),
    title: `Task ${index}`,
    branch: "codex/mobile",
    hasPendingApprovals: index === 0,
    latestRun:
      index === 1
        ? {
            runId: RunId.make("run-live"),
            status: "running",
            requestedAt: fixture.createdAt,
            startedAt: fixture.createdAt,
            completedAt: null,
            assistantMessageId: null,
          }
        : null,
    runtime:
      index === 1
        ? {
            status: "running",
            activeRunId: RunId.make("run-live"),
            providerInstanceId: fixture.providerInstanceId,
            providerName: null,
            lastError: null,
            updatedAt: fixture.updatedAt,
          }
        : null,
  }),
);

describe("agent grid", () => {
  it("keeps two readable columns on a phone and loads more without listing hidden agents", async () => {
    using _views = isolateViews();
    await page.viewport(390, 844);
    const grid = (
      <div className="flex h-96 flex-col">
        <AgentGrid />
      </div>
    );
    await using screen = await render(grid);
    await expect
      .element(screen.getByRole("heading", { name: "Task 0", exact: true }))
      .toBeVisible();
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(12);
    const [first, second, third] = Array.from(
      document.querySelectorAll<HTMLElement>("[data-agent-card]"),
    );
    expect(first!.getBoundingClientRect().top).toBe(second!.getBoundingClientRect().top);
    expect(third!.getBoundingClientRect().top).toBeGreaterThan(
      first!.getBoundingClientRect().bottom,
    );
    expect(first!.getBoundingClientRect().width).toBeGreaterThan(140);
    expect(first!.getBoundingClientRect().height).toBeLessThanOrEqual(90);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
    await userEvent.click(screen.getByRole("button", { name: "Show more", exact: true }));
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(16);
    await expect
      .element(screen.getByRole("heading", { name: "Task 16", exact: true }))
      .not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("heading", { name: "Task 17", exact: true }))
      .not.toBeInTheDocument();
    const scroller = document.querySelector<HTMLElement>(
      '[data-workspace-scroller="agents:grid"]',
    )!;
    scroller.scrollTo({ top: 180 });
    await vi.waitFor(() =>
      expect(useWorkspaceViewStore.getState().scroll["agents:grid"]).toBe(180),
    );
    await screen.rerender(<div />);
    await screen.rerender(grid);
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(16);
    await vi.waitFor(() =>
      expect(
        document.querySelector<HTMLElement>('[data-workspace-scroller="agents:grid"]')?.scrollTop,
      ).toBe(180),
    );
  });

  it("filters requests, searches branch context, and links to the selected conversation", async () => {
    using _views = isolateViews();
    await page.viewport(1280, 900);
    await using screen = await render(<AgentGrid />);
    await userEvent.click(screen.getByRole("button", { name: "Needs you 1", exact: true }));
    await expect
      .element(screen.getByRole("heading", { name: "Task 0", exact: true }))
      .toBeVisible();
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(1);
    expect(document.querySelector("[data-agent-card]")?.getAttribute("href")).toContain("agent-0");
    await userEvent.click(screen.getByRole("button", { name: "In progress 1", exact: true }));
    await expect
      .element(screen.getByRole("heading", { name: "Task 1", exact: true }))
      .toBeVisible();
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "All 16", exact: true }));
    await userEvent.fill(
      screen.getByRole("searchbox", { name: "Search agents", exact: true }),
      "missing-branch",
    );
    await expect
      .element(screen.getByRole("heading", { name: "No agents to show", exact: true }))
      .toBeVisible();
    await userEvent.fill(
      screen.getByRole("searchbox", { name: "Search agents", exact: true }),
      "codex/mobile",
    );
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(12);
    await userEvent.click(screen.getByRole("button", { name: "Needs you 1", exact: true }));
    await screen.rerender(<div />);
    await screen.rerender(<AgentGrid />);
    await expect
      .element(screen.getByRole("searchbox", { name: "Search agents", exact: true }))
      .toHaveValue("codex/mobile");
    await expect
      .element(screen.getByRole("button", { name: "Needs you 1", exact: true }))
      .toHaveAttribute("aria-pressed", "true");
    expect(document.querySelectorAll("[data-agent-card]")).toHaveLength(1);
  });
});

function isolateViews() {
  const previous = useWorkspaceViewStore.getState();
  useWorkspaceViewStore.setState(useWorkspaceViewStore.getInitialState(), true);
  return { [Symbol.dispose]: () => useWorkspaceViewStore.setState(previous, true) };
}
