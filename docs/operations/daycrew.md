# Daycrew development and desktop releases

Local Dev runs the source checkout and refreshes as you edit. Installed Windows and Mac apps keep the source packaged in their last release. You can save and integrate many source changes before building another installer.

## Save your work

New Daycrew chats use **Local** in the regular `pilot4-dev` checkout. Several chats can improve the same running Dev app before you commit a batch. UI changes refresh through Vite. Server changes need only a local server bundle refresh with `vp run --filter t3 build:bundle`; this does not build installers. Coordinate concurrent chats that edit the same files.

Changes stay on disk, uncommitted, until you ask to save a batch. Automatic GitHub uploads and commits on settle are disabled. Local chat history and checkpoints stay available. Closing or settling a chat does not publish its source.

Use a separate worktree for an experiment or concurrent work that needs isolation. Its edits appear in that worktree's preview until brought into the regular checkout. Existing worktrees and chats are preserved. Optional task branches use `codex/<area>-<task>-<id>`, with `ui` for shared interface work and `windows`/`macos` for operating-system-specific changes.

When ready, ask the agent to review and commit the batch, use **Save & push changes** in the project's Actions menu, or run:

```sh
vp run daycrew:save -- --message "feat(ui): improve workspace navigation"
```

This checks, commits, and pushes source to the current branch. A failed check still allows a WIP checkpoint to be saved; fix it before merging into `main`. Edits made directly on `main` are saved on a new checkpoint branch. A repeated save does nothing when the branch is already saved. Chats, local settings, credentials, and Dev data are excluded.

This action is manual. Agents leave changes local after each chat unless you ask them to commit or upload. Ordinary source pushes run checks and never build desktop installers.

## Integrate ready changes

A commit or PR can cover a batch of related chats; a PR for every chat is not required. If working on a task branch, integrate the ready batch into `main` independently of desktop releases.

Use **Sync Dev from main** after integration, or `vp run daycrew:sync`, from the regular local checkout to update the regular Dev app. It fetches and fast-forwards that chat's checkout. It stops if edits or divergent commits need review; it never resets or stashes them. A worktree's own Dev action can preview isolated changes earlier.

Use **Source & release status** or `vp run daycrew:status` to see local edits and the commits on `main` waiting for the next installer release.

## Publish a batch of changes

When ready, use **Publish Windows + Mac installers** or run:

```sh
vp run daycrew:release
```

This selects the next pilot version and starts **Publish Daycrew desktop** on GitHub from the synced `main` commit. To validate the plan without building anything, use `vp run daycrew:release -- --check`.

The release builds Windows x64 and both Apple Silicon and Intel Mac installers from the same commit. It runs source, installation, upgrade, and launch checks, verifies every checksum, then publishes all downloads together. The Windows upgrade check uses the current published predecessor. Later source commits wait for a subsequent release.

The GitHub workflow also has a manual form with a version and a **publish** checkbox. With that checkbox off, it validates only. The individual Windows/Mac workflows are diagnostic build entry points and do not publish releases.

Published installers remain on the existing private pilot channel. Install the new download to update a production desktop app; saving source does not update an installed app automatically.
