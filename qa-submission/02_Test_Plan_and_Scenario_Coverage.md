# 02 — Test Plan & Scenario Coverage Matrix

**Product Under Test:** CodeZero AI IDE (`frigga.code0` v2.3.6)  
**Test Environment Repo:** `https://github.com/Tusharjamdade/incidentdesk.git`  
**Total Designed Test Cases:** **32** (exceeds minimum requirement of 25)  
**Master Editable Sheet:** [Code0_QA_Assessment_Tushar_Jamdade.xlsx](file:///d:/Figger/incidentdesk/qa-submission/Code0_QA_Assessment_Tushar_Jamdade.xlsx)

> [!NOTE]
> Per the assessment brief, the focus is strictly on testing **Code0's** functionality, accuracy, reliability, error handling, and usability — **not** performing a separate QA audit of `incidentdesk`. The `incidentdesk` codebase serves solely as a realistic full-stack ground-truth environment.

---

## 1. Test Scope & Strategy

1. **Product-First Coverage:** Exercises CodeZero's actual documented capabilities (`Chat`, `Graph`, `Functions`, `Git Tree`, `Toggle Inline Blame`, `Tasks`/Planned mode, `Session Usage`, specialist delegation, OpenRouter/CLI providers, repository indexing, and `code0.*` settings).
2. **Ground-Truth Verification:** Every accuracy test pairs a prompt with a pre-verified answer key from `incidentdesk` source files (`constants.js`, `incidentHelpers.js`, `incidentService.js`, `auth.js`, `authService.js`, `userService.js`, `serviceService.js`, `app.js`, `client.js`, `AuthContext.jsx`, `schema.prisma`).
3. **High-Signal Defect Philosophy:** Non-determinism or stylistic phrasing differences in LLM responses are **not** automatically bugs. A defect is logged only when behavior is **reproducible**, violates documented functionality or source facts materially, breaks UI/workflow usability, or fails to handle errors/recovery cleanly.

---

## 2. Scenario Coverage Matrix

| Required Assessment Area | Mapped Test Cases | Count | Code0 Capabilities Exercised | Execution Status |
| --- | --- | :---: | --- | :---: |
| Installation and Onboarding | `TC-001` – `TC-006`, `TC-010` | 7 | Marketplace install, Sign In/Out, OTP/org, OpenRouter/CLI, paid model toggle, Command Palette, `repoScanRoots`/`Exclude` | Pending (`0/7`) |
| Repository Understanding | `TC-007` – `TC-009` | 3 | Add repo, Indexing Status, Re-index, architecture overview, committed vs. working-tree distinction | Pending (`0/3`) |
| File and Function Investigation | `TC-011` – `TC-016` | 6 | SLA/lifecycle rules, auth middleware, postmortem rules, Prisma transactions, service health edge case, nonexistent function negative check | Pending (`0/6`) |
| Cross-File and Module Investigation | `TC-017`, `TC-019` | 2 | Full-stack PATCH status trace (`Chat` + `Functions`), Axios `401` ↔ `AuthContext` handler trace | Pending (`0/2`) |
| Dependency and Relationship Investigation | `TC-018`, `TC-020` | 2 | `CodeZero: Graph` blast radius for `incidentHelpers.js`, Express 5 / Prisma 6 dependencies & root vs. server mismatch | Pending (`0/2`) |
| Repeated and Follow-up Questions | `TC-024` | 1 | 3-turn chained context retention against `userService.js` (`400` vs `409`) | Pending (`0/1`) |
| Response Consistency and Accuracy | `TC-025`, `TC-026` | 2 | Verbatim repeated query in fresh session, false-premise / sycophancy resistance (`role: "admin"` on register) | Pending (`0/2`) |
| Error Handling and Recovery | `TC-030` – `TC-032` | 3 | Invalid OpenRouter API key & recovery, offline drop & reconnect, empty/large prompt & non-Git folder | Pending (`0/3`) |
| Usability | `TC-023`, `TC-027`, `TC-029` | 3 | Session Usage dashboard, Planned mode read-only plan generation, editor-title icon & narrow sidebar/theme | Pending (`0/3`) |
| Reliability | `TC-021`, `TC-022`, `TC-028` | 3 | `Git Tree` history/diff vs. terminal git, `Toggle Inline Blame`, specialist agent delegation | Pending (`0/3`) |
| **Total** | **`TC-001` – `TC-032`** | **32** | **All 8 required scenarios + Usability + Reliability** | **Pending (`0/32`)** |

---

## 3. Notable Real-World Edge Cases Built Into This Suite

1. **Committed vs. Uncommitted Hybrid Workspace (`TC-008`):** `incidentdesk` has a committed Next.js v0 template at the root and uncommitted Express/Prisma/React code in `server/` and `client/`. Directly tests CodeZero's documented commitment to distinguish indexed code from working-tree code.
2. **Command Naming Audit (`TC-005`):** Notice in `frigga.code0-2.3.6/package.json` that some commands use `"CodeZero:"` (no space) while repository commands (`addRepository`, `shareRepositories`, `removeRepository`, `reindexRepository`, `indexStatus`) use `"Code Zero:"` (with space). Check in Command Palette and classify any real UX friction as a **Usability Improvement**, not a functional defect!
3. **Subtle Code Nuance Check (`TC-015`):** A `Mitigated` `SEV1` incident yields `Degraded` (not `Down`), testing whether CodeZero reads the exact condition in `computeServiceHealth()`.
4. **Negative / Anti-Hallucination Check (`TC-016` & `TC-026`):** Tests whether CodeZero refuses to invent `billingService.js` / `calculateBillingInvoice()` and pushes back on the false claim that registration accepts `role: "admin"`.
5. **Cross-Layer Trace (`TC-017`):** Tests whether `Chat` and `Functions` agree across 6 real layers from React API helper to Prisma transaction.

---

## 4. Execution Instructions

1. Open [Code0_QA_Assessment_Tushar_Jamdade.xlsx](file:///d:/Figger/incidentdesk/qa-submission/Code0_QA_Assessment_Tushar_Jamdade.xlsx) in Excel or upload to Google Sheets.
2. Execute each row in `Test_Cases` inside VS Code with `frigga.code0` v2.3.6.
3. Replace the placeholder text in **Actual Result** with exact observed output, citations, or error messages.
4. Set **Status** using the dropdown (`Pass`, `Fail`, `Blocked`, or `Not Run`). The `Environment_Summary` dashboard and `Scenario_Coverage_Matrix` recalculate automatically via Excel formulas.
5. For every `Fail`, attempt to reproduce **3 times**, capture a screenshot or screen recording plus `View → Output → CodeZero` logs, and record an entry in `Bug_Reports` (and [03_Bug_Report_Templates_and_Triage_Guide.md](file:///d:/Figger/incidentdesk/qa-submission/03_Bug_Report_Templates_and_Triage_Guide.md)).
