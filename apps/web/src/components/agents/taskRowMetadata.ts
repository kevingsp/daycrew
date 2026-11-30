export function taskRowMetadata(title: string, branch: string | null) {
  const prefix = title.match(/^\[(ui|backend|windows|macos|mobile|docs|tooling|feature)\]\s*/i);
  const branchArea = branch?.match(
    /^(?:codex\/)?(ui|backend|windows|macos|mobile|docs|tooling|feature)(?=[/-])/i,
  );
  return {
    title: prefix ? title.slice(prefix[0].length) || title : title,
    area: prefix?.[1] ?? branchArea?.[1] ?? null,
  };
}
