import { describe, expect, it } from "vite-plus/test";
import { taskRowMetadata } from "./taskRowMetadata";

describe("task row metadata", () => {
  it("uses explicit task areas without guessing from ordinary titles", () => {
    expect(taskRowMetadata("[UI] Glass and navigation", "main")).toEqual({
      title: "Glass and navigation",
      area: "UI",
    });
    expect(taskRowMetadata("[Tooling] Branch naming", "codex/windows-build-42")).toEqual({
      title: "Branch naming",
      area: "Tooling",
    });
    expect(taskRowMetadata("Fix window rendering", "codex/windows-rendering-42")).toEqual({
      title: "Fix window rendering",
      area: "windows",
    });
    expect(taskRowMetadata("Review UI docs", "main")).toEqual({
      title: "Review UI docs",
      area: null,
    });
    expect(taskRowMetadata("[Customer] Support request", null)).toEqual({
      title: "[Customer] Support request",
      area: null,
    });
    expect(taskRowMetadata("[UI]", null)).toEqual({ title: "[UI]", area: "UI" });
  });
});
