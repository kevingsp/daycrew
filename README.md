# Daycrew by NYShift

A local workspace for directing coding agents, following their work, and reviewing changes. Daycrew brings a task feed, a crew grid, Git workspaces, and chat into one Windows and macOS desktop app.

[Desktop downloads](https://github.com/kevingsp/daycrew/releases) · [Local development and releases](docs/operations/daycrew.md) · [Provider setup](docs/user/install.md#providers)

![Daycrew Dev in light mode, with the Fused Relay mark, pale sun horizon, eggshell navigation selection, and Agents grid](.github/readme/daycrew-agents-light.png)

## One place for your crew

- **Agents in List or Grid.** The same headline, search, status filters, and counts in both views: All, Needs you, Ready to review, and In progress. Search either view to find a task, project, branch, or linked issue.
- **Reply and review in context.** Scan compact task rows with project, provider, area, and branch context. Expand a row for activity, inline replies, changed files, and linked pull requests.
- **Workspaces across projects.** See sessions grouped by status, with their project, branch, provider, and pending requests. Use a local checkout for quick changes or an isolated Git worktree for parallel work.
- **Your agents and subscriptions.** Connect Codex, Claude Code, Cursor, OpenCode, Grok, Pi, and other supported ACP providers. Local providers can run alongside cloud agents.
- **Fused Relay appearance.** A sky that follows the day, light and dark appearances, translucent reading surfaces, and a curved horizon that identifies the Dev build. Light mode pairs warm eggshell with pale gold; dark mode keeps the midnight and goldenrod palette.
- **Commit when ready.** Make and preview changes locally across several chats, then review and commit a batch. A PR for every chat is not required. Desktop installer builds are a separate release action.

## Light and dark, one workspace

List and Grid share the same status language and page hierarchy. The activity list keeps replies, changed files, and task details close to the conversation; the grid gives each agent its own card. Both follow the same Fused Relay palette.

While the app stays open, Agents and Workspaces remember filters, searches, expanded results, and scroll positions. Settings opens over the current workspace, preserving its view and translucent header. Search fields, project pickers, and navigation selections share the same glass treatment, with reduced-motion and reduced-transparency preferences respected.

![Daycrew Dev Agents grid in dark mode, with the original midnight and goldenrod horizon](.github/readme/daycrew-agents-dark.png)

These screenshots show the local Dev preview, which can include changes ahead of the published desktop installers.

## Desktop and development

Get Windows x64, Apple Silicon Mac, and Intel Mac installers from [Daycrew releases](https://github.com/kevingsp/daycrew/releases). Install a new release to update an installed desktop app.

For local work, see the [Daycrew development workflow](docs/operations/daycrew.md). Source edits refresh the Dev preview; saving source and building installers are separate steps. Chats, credentials, and machine settings stay local.

## Built on T3 Code

Daycrew is a fork of [T3 Code](https://github.com/pingdotgg/t3code), the open-source control plane for coding agents. The provider integrations, remote connections, and core orchestration come from that project. Its original documentation and installation options are retained below for reference.

<details>
<summary>Upstream T3 Code documentation</summary>

## Upstream T3 Code

<p align="center">
  <a href="https://t3.codes">
    <img src="./assets/prod/t3-black-web-icon-192x192.png" width="80" height="80" alt="T3 Code logo" />
  </a>
</p>

<h1 align="center">T3 Code</h1>

<p align="center">The open-source control plane for coding agents.</p>

<p align="center">
  <a href="https://t3.codes/download"><strong>Download</strong></a> ·
  <a href="https://apps.apple.com/us/app/t3-code-remote-claude-more/id6787819824">iOS</a> ·
  <a href="https://play.google.com/store/apps/details?id=com.t3tools.t3code">Android</a> ·
  <a href="https://app.t3.codes">Web</a> ·
  <a href="./docs/README.md">Docs</a> ·
  <a href="https://discord.gg/jn4EGJjrvv">Discord</a>
</p>

<p align="center">
  <a href="https://t3.codes">
    <img src="./.github/readme/hero.webp" width="100%" alt="T3 Code on desktop with a finished Claude thread, next to the phone app asking to approve a command from Codex" />
  </a>
</p>

T3 Code runs the coding agents on your machine and gives them one fast interface. Start a thread at your desk, then approve the next step from your phone.

It works with Claude Code, Codex, Cursor, OpenCode, Grok Build, Antigravity, Kiro, Pi, Muse Code, fx, and any [ACP](./docs/user/providers-acp.md) agent. If an agent is set up on your computer, T3 Code can control it.

## What you get

- **Your subscriptions.** T3 Code does not resell tokens. It drives the agents you are already signed in to.
- **Every agent in one place.** Change models in the middle of a thread. Let Claude hand a task to Codex.
- **Desktop, web, and phone.** One server, and every client shows the same threads. There are apps for iOS and Android.
- **Remote ready.** Run agents on any machine. Connect over your local network, Tailscale, or [T3 Connect](./docs/user/remote-access.md).
- **Git built in.** Each thread can work in its own worktree. Review the diff, then commit, push, and open a pull request with one button.
- **Fast.** Performance is a feature here. We measure it, and we treat a dropped frame as a bug.
- **Open.** MIT licensed. If you don't like something, fork it.

## Install

### Desktop app

[Download T3 Code](https://t3.codes/download) for macOS, Windows, or Linux. You can also use a package manager:

| Platform       | Command                                                              |
| -------------- | -------------------------------------------------------------------- |
| macOS          | `brew install --cask t3-code`                                        |
| Windows        | `winget install T3Tools.T3Code` or `scoop install extras/t3code`     |
| Arch Linux     | `yay -S t3code-bin`                                                  |
| Nix            | `nix profile add github:NixOS/nixpkgs/nixos-unstable#t3code`         |
| Debian, Ubuntu | `.deb` from [Releases](https://github.com/pingdotgg/t3code/releases) |

### Command line

This installs the `t3` command. Run `t3` to start the server and open the web app.

```bash
curl -fsSL https://t3.codes/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://t3.codes/install.ps1 | iex
```

To try it once without an install, run `npx t3@latest`.

### Phone

Get the app from the [App Store](https://apps.apple.com/us/app/t3-code-remote-claude-more/id6787819824) or [Google Play](https://play.google.com/store/apps/details?id=com.t3tools.t3code). Then follow [remote access](./docs/user/remote-access.md) to connect it to your computer.

### Sign in to an agent

T3 Code needs one agent that is installed and signed in. For example, install [Claude Code](https://claude.com/product/claude-code) and run `claude auth login`, or install [Codex CLI](https://developers.openai.com/codex/cli) and run `codex login`.

[Provider setup](./docs/user/install.md#providers) has the steps for each agent. [Install T3 Code](./docs/user/install.md) covers nightly builds, AppImage, WSL, and NixOS.

## "Wait, what are you selling me?"

Nothing. We built T3 Code because we wanted the best possible development experience with agents. We were inspired by existing solutions like the Codex desktop app, Conductor, Claude Desktop and Cursor Glass, but none met our bar.

We wanted something performant, remote-ready, and truly open. If we ever go the wrong direction, we want you to have everything you need to fork and build the tool that you want.

## Documentation

- [Install and first run](./docs/user/install.md)
- [Remote access from a phone or another machine](./docs/user/remote-access.md)
- [Permission modes](./docs/user/permission-modes.md)
- [Source control](./docs/user/source-control.md)
- [Connect outside agents over MCP](./docs/user/outside-agents.md)
- [FAQ](./docs/user/faq.md)

[All docs](./docs/README.md) has the full list.

## Contributing

We have limited review capacity. Small, focused fixes are the most likely to be merged. Features need an approved discussion first.

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) before you report a bug or open a pull request.
- Put feature requests in [Ideas](https://github.com/pingdotgg/t3code/discussions/categories/ideas).
- Build from source with the [development runbook](./docs/operations/development.md#first-checkout). The [architecture overview](./docs/internals/overview.md) explains how it works.
- Get help in [Discord](https://discord.gg/jn4EGJjrvv).

## License

[MIT](./LICENSE)

</details>

Daycrew and T3 Code are [MIT licensed](LICENSE).
