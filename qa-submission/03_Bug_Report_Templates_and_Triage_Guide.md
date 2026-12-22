# 03 — Bug Reports, Triage Guide & Retest Log

> [!CAUTION]
> **Only log defects you personally reproduced in VS Code with `frigga.code0` v2.3.6 and supported with evidence (screenshots/recordings + Output logs).** Do **not** submit unverified templates or report ordinary LLM phrasing variance as a bug.

---

## 1. Classification Guide (Defects vs. Usability vs. Feature Requests)

| Classification | Definition | Example |
| --- | --- | --- |
| **Confirmed Defect (`BUG-xxx`)** | Reproducible behavior that breaks documented functionality, returns factually wrong code citations/relationships contrary to indexed files, freezes/crashes a webview, loses session/state unexpectedly, or mishandles errors/recovery. | E.g., CodeZero freezes on invalid OpenRouter key without showing an error, or edits files in **Planned** mode prior to approval, or crashes when opening `CodeZero: Graph`. |
| **Usability Improvement (`UX-xxx`)** | Feature works as designed, but wording, layout, discoverability, or visual consistency causes friction. | E.g., inconsistent command prefix naming observed in `package.json` (`"CodeZero:"` vs. `"Code Zero:"`) — verify live in `TC-005` before logging! |
| **Feature Request (`FR-xxx`)** | Desired capability that CodeZero v2.3.6 does not currently claim to support. | E.g., exporting `CodeZero: Graph` directly as SVG/PNG, or side-by-side prompt comparison mode. |

### Severity vs. Priority Matrix

- **Severity (Impact):** `Critical` (crash, data loss, security leak, blocks core usage) | `High` (major feature broken, wrong code facts with no warning, unrecoverable error) | `Medium` (partial breakage with workaround) | `Low` (minor visual/text issue)
- **Priority (Fix Urgency):** `P0 - Blocker` | `P1 - High` | `P2 - Medium` | `P3 - Low`

---

## 2. Verified Observation Candidate (Inspect Live Before Submitting)

During static metadata inspection of `frigga.code0-2.3.6/package.json` (lines 71–171), one real **Usability Improvement candidate** was observed. Verify it in the VS Code Command Palette (`TC-005`) before deciding whether to include it as `UX-001`:

- **Candidate `UX-001` — Inconsistent Command Palette Prefix (`"CodeZero:"` vs `"Code Zero:"`):**
  - Observed in `package.json`: Most commands use `"CodeZero:"` (no space), e.g. `"CodeZero: Chat"`, `"CodeZero: Graph"`, `"CodeZero: Sign In"`, while five repository commands (`code0.addRepository`, `code0.shareRepositories`, `code0.removeRepository`, `code0.reindexRepository`, `code0.indexStatus`) use `"Code Zero:"` (with space).
  - Impact: Typing `CodeZero` in VS Code Command Palette may filter or visually split repository commands from the rest of the extension's commands (verify actual Command Palette fuzzy-matching behavior live and attach screenshot `evidence/TC-005_command_palette.png`).
  - Classification: **Usability Improvement** (NOT a functional bug).

---

## 3. Individual Confirmed Defect Report Template (Duplicate per Confirmed Bug)

### `BUG-001`: `[Short, specific defect title]`

- **Classification:** Confirmed Defect
- **Linked Test Case:** `TC-___`
- **Severity:** `[Critical / High / Medium / Low]`
- **Priority:** `[P0 / P1 / P2 / P3]`
- **Reproducibility:** `[Always (3/3) / Intermittent (2/3) / Rare (1/3)]`
- **Status:** `Open`

**Description:**  
`[Concise 2-3 sentence summary of what went wrong and why it matters to a developer using Code0.]`

**Environment Details:**
- OS: Windows 11 (`10.0.26300.0`, x64)
- VS Code: `1.151.1` (`5333c1dd678257d8b3d71cbd683e0923ad2d3d0d`)
- Code0 Extension: `frigga.code0` `2.3.6` (Build `54`, commit `3562187f59cef24b940bb93e81e5eea665f6c9f8`)
- Chat Provider & Model: `[TO FILL]`
- Test Repository: `https://github.com/Tusharjamdade/incidentdesk.git` (`main`, commit `[TO FILL]`)

**Steps to Reproduce:**
1. `[Step 1 — exact starting state]`
2. `[Step 2 — exact command/click/prompt verbatim]`
3. `[Step 3 — exact action triggering defect]`

**Expected Result:**  
`[What should happen according to Code0 documentation or expected IDE behavior.]`

**Actual Result:**  
`[Exact observed result, verbatim error message, or screenshot description.]`

**Evidence:**
- Screenshot / Recording: `evidence/BUG-001_repro.png` (or `.mp4`)
- Output Log Snippet (`View → Output → CodeZero`):
```text
[Paste relevant log lines only — remove any tokens/emails/keys if present]
```

**Suspected Root Cause / Analysis (Optional):**  
`[Brief analytical hypothesis showing QA diagnostic thinking — clearly marked as hypothesis.]`

---

## 4. Usability Improvements & Feature Requests Summary

| ID | Classification | Title | Linked TC | Impact / Rationale | Evidence |
| --- | --- | --- | --- | --- | --- |
| `UX-001` | Usability Improvement | `[Verify live]` Inconsistent `"CodeZero:"` vs `"Code Zero:"` command prefixes | `TC-005` | Minor discoverability friction in Command Palette | `evidence/TC-005_command_palette.png` |
| `UX-002` | Usability Improvement | `[TO FILL if observed]` | `TC-___` | | |
| `FR-001` | Feature Request | `[TO FILL if identified]` | `TC-___` | | |

---

## 5. Retesting & Regression Checklist

Whenever you update Code0, change a provider/setting, or push commits to `incidentdesk`:
1. Repeat the exact original reproduction steps for any logged `BUG-xxx`.
2. Record whether the issue is `Retested - Fixed`, `Retested - Still Open`, or `Cannot Reproduce`.
3. Run quick smoke regression checks across core workflows:
   - `TC-008` (Repository overview accuracy)
   - `TC-011` (SLA/lifecycle investigation)
   - `TC-017` (Cross-file status update trace)
   - `TC-021` (Git Tree status/diff accuracy)
   - `TC-030` or `TC-031` (Error handling/recovery)
4. Update both the `Retest_Regression_Log` sheet and `Test_Cases` sheet in [Code0_QA_Assessment_Tushar_Jamdade.xlsx](file:///d:/Figger/incidentdesk/qa-submission/Code0_QA_Assessment_Tushar_Jamdade.xlsx).
