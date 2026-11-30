/* oxlint-disable shadcn/no-unknown-classes -- The fixture uses the imported feed stylesheet. */
import { describe, expect, it } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "../../../test/render";
import "../../index.css";
import "../agentFeed.css";
import { CompactTaskRow } from "./CompactTaskRow";
import { useWorkspaceViewStore } from "../../workspaceViewStore";

function RowFixture() {
  const open = useWorkspaceViewStore((state) => state.expandedAgentRows.has("task-row"));
  const setOpen = (open: boolean) =>
    useWorkspaceViewStore.getState().actions.setAgentRowExpanded("task-row", open);
  return (
    <div className="feed-task-list">
      <CompactTaskRow
        title="[UI] Glass and navigation"
        project="Daycrew"
        provider="Codex"
        branch="codex/ui-glass-42"
        status="Ready to review"
        state="review"
        updatedAt="2026-11-23T16:00:00Z"
        fileCount={3}
        open={open}
        onOpenChange={setOpen}
      >
        <textarea aria-label="Reply draft" defaultValue="" />
        <a href="#changes">Review diff</a>
      </CompactTaskRow>
    </div>
  );
}

describe("compact task rows", () => {
  it("opens with the keyboard and preserves a reply draft when collapsed", async () => {
    const previous = useWorkspaceViewStore.getState();
    useWorkspaceViewStore.setState(useWorkspaceViewStore.getInitialState(), true);
    using _views = { [Symbol.dispose]: () => useWorkspaceViewStore.setState(previous, true) };
    await page.viewport(390, 844);
    await using screen = await render(<RowFixture />);
    const trigger = screen.getByRole("button", { name: "[UI] Glass and navigation", exact: true });
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    await expect
      .element(screen.container.querySelector<HTMLAnchorElement>('a[href="#changes"]'))
      .not.toBeVisible();
    await userEvent.click(trigger);
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.fill(
      screen.getByRole("textbox", { name: "Reply draft" }),
      "Keep this reply draft",
    );
    const replyField = screen.getByRole("textbox", { name: "Reply draft" }).element();
    await userEvent.click(trigger);
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    await expect.element(replyField).not.toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    await expect
      .element(screen.getByRole("textbox", { name: "Reply draft" }))
      .toHaveValue("Keep this reply draft");
    await expect.element(screen.getByRole("link", { name: "Review diff" })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
    await screen.rerender(<div />);
    await screen.rerender(<RowFixture />);
    await expect
      .element(screen.getByRole("button", { name: "[UI] Glass and navigation", exact: true }))
      .toHaveAttribute("aria-expanded", "true");
  });
});
