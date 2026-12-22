# 01 — Environment & Setup Report

**Assessment:** Frigga Cloud — Software Test Engineer Intern QA Challenge  
**Candidate:** Tushar Jamdade  
**Product Under Test:** CodeZero AI IDE (`frigga.code0`)  
**Marketplace Link:** https://marketplace.visualstudio.com/items?itemName=frigga.code0  
**Target Test Repository:** https://github.com/Tusharjamdade/incidentdesk.git

> [!IMPORTANT]
> The system, VS Code, extension, and repository metadata below were **directly inspected and verified locally** on 2026-12-22. Items marked `[TO FILL]` require completion during your interactive VS Code session with CodeZero (never include passwords, OTP codes, session tokens, or API keys).

---

## 1. Local Environment Details

| Parameter | Verified Value | Source |
| --- | --- | --- |
| Operating System | Microsoft Windows NT `10.0.26300.0` (Windows 11, x64) | `[System.Environment]::OSVersion` |
| Visual Studio Code Version | `1.151.1` (commit `5333c1dd678257d8b3d71cbd683e0923ad2d3d0d`, `x64`) | `code --version` |
| Code0 Extension Display Name | CodeZero AI IDE | `frigga.code0-2.3.6/package.json` |
| Code0 Extension Identifier | `frigga.code0` | `frigga.code0-2.3.6/package.json` |
| Code0 Extension Version | `2.3.6` (Build `54`, commit `3562187f59cef24b940bb93e81e5eea665f6c9f8`) | `frigga.code0-2.3.6/package.json` |
| Extension Build Timestamp | `2026-12-21T12:50:34.468Z` | `frigga.code0-2.3.6/package.json` |
| Minimum VS Code Engine | `^1.90.0` (satisfied by `1.151.1`) | `frigga.code0-2.3.6/package.json` |
| Node.js Version | `v22.5.1` | `node --version` |
| Python Version | `3.10.11` | `python --version` |
| Frigga Account Email / Org | `[TO FILL: email + organization name]` | CodeZero Settings view |
| Chat Provider / Model Used | `[TO FILL: e.g., OpenRouter Auto (free) / Claude Code / Codex / Copilot CLI / Cursor]` | CodeZero Chat header |
| Custom `code0.*` Settings | `[TO FILL: Default / list overrides in settings.json]` | VS Code Settings |
| Test Execution Window | `[TO FILL: YYYY-MM-DD HH:MM to YYYY-MM-DD HH:MM IST]` | Tester log |

---

## 2. Testing Repository Details

- **Repository URL:** `https://github.com/Tusharjamdade/incidentdesk.git`
- **Local Checkout Path:** `d:\Figger\incidentdesk`
- **Branch:** `main`
- **Current HEAD Commit:** `fae6e17` (`Initial commit from v0`)
- **AI Tool Used to Build the System:** Code0 (`frigga.code0`) exclusively (no other AI coding tools were used to build `incidentdesk`).

> [!WARNING]
> **Critical Pre-Submission Check (Git State & Visibility):**
> 1. Confirm that `https://github.com/Tusharjamdade/incidentdesk` is set to **Public** on GitHub so Frigga Cloud reviewers can open the repository link.
> 2. At the time of environment inspection, commit `fae6e17` on `main` contained the initial Next.js/v0 template (`app/`, `components/`, `lib/`, `public/`, root `package.json`), while the full MERN/Prisma IncidentDesk application (`server/` and `client/`) existed as **local uncommitted/untracked changes** in the working tree.
> 3. **Why this matters for CodeZero testing:** CodeZero's documentation explicitly states that *"the index is a snapshot of committed code, so uncommitted work and the branch you are on are read from your working tree. Answers say which of the two they came from."*
>    - **Recommended Option A:** Run `TC-008` first while `server/` and `client/` are uncommitted to test CodeZero's committed-vs-working-tree reporting, then document clearly whether you later committed and pushed them and re-indexed (`RET-001`).
>    - **Option B:** Commit and push `server/` and `client/` before running tests so reviewers cloning the GitHub URL see the exact same indexed files referenced in your report (and note the new commit hash here).

---

## 3. Product Architecture Summary (from `frigga.code0` v2.3.6 metadata)

Understanding the product's documented capabilities avoids misreporting expected design choices as bugs:

- **Core Activity Bar Views:** `Files` (`codezero.files`), `Settings` (`codezero.settings`, collapsed by default), `Session Usage` (`codezero.sessionUsage`, collapsed by default).
- **Primary Tools / Views:**
  - `CodeZero: Chat` (`codezero.tool.chat`) — modes: **Normal**, **Auto**, **Planned**, **Coffee**; specialist sub-agents (PR Reviewer, Security Reviewer, Git Helper, Bug Hunter, Test Writer).
  - `CodeZero: Graph` (`codezero.tool.codegraph`) — cross-module / repository dependency graph.
  - `CodeZero: Functions` (`codezero.tool.tracing`) — function and request flow tracing.
  - `CodeZero: Git Tree` (`codezero.tool.graph`) — visual Git client + `Toggle Inline Blame`.
  - `CodeZero: Tasks` (`codezero.tool.tasks`) — plans, tasks, questions, approvals.
- **Supported Chat Providers:** OpenRouter (free models by default; `code0.openrouter.showPaidModels: false`) or local CLIs (`claude`, `codex`, `copilot`, `cursor-agent`).
- **Key Configuration Settings Tested:** `code0.autoUpdate`, `code0.repoScanRoots`, `code0.repoScanDepth`, `code0.repoScanExclude`, `code0.openrouter.showPaidModels`, `code0.providerPaths`.
- **Logs Location for Bug Evidence:** `View → Output → CodeZero`.

---

## 4. Setup Verification Checklist

- [x] VS Code installed and meets minimum version (`1.151.1 >= 1.90.0`).
- [x] `frigga.code0` extension installed (`2.3.6`, build `54`).
- [x] Target GitHub repository cloned locally at `d:\Figger\incidentdesk`.
- [x] Environment details recorded accurately from local machine.
- [ ] Confirm GitHub repository visibility is **Public**.
- [ ] Complete Frigga account sign-in & organization selection in VS Code (`TC-002`).
- [ ] Connect OpenRouter or local CLI provider (`TC-003`).
- [ ] Add `incidentdesk` repository to CodeZero graph and confirm indexing completes (`TC-007`).
- [ ] Capture setup evidence screenshots (`TC-001`, `TC-002`, `TC-003`, `TC-007`).

---

## 5. Observed Setup Notes (Fill After Live Onboarding)

- **Onboarding experience:** `[TO FILL — smooth / friction points / time taken]`
- **Indexing time & status:** `[TO FILL — seconds/minutes, any warnings in Output > CodeZero]`
- **Unexpected warnings or errors during setup:** `[TO FILL — None / exact message + screenshot filename]`
