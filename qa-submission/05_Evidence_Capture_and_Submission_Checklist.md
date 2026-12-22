# 05 — Evidence Capture & Final Submission Checklist

Save all screenshots and screen recordings inside `qa-submission/evidence/` using the exact filenames referenced in [Code0_QA_Assessment_Tushar_Jamdade.xlsx](file:///d:/Figger/incidentdesk/qa-submission/Code0_QA_Assessment_Tushar_Jamdade.xlsx).

---

## 1. Recommended Screenshot / Recording Capture List

| # | Filename (`evidence/...`) | Linked TC | What Must Be Visible | Captured? |
| --- | --- | --- | --- | :---: |
| 1 | `TC-001_extension_installed.png` | `TC-001` | VS Code Extensions view showing `frigga.code0` `2.3.6` + CodeZero icon in Activity Bar | [ ] |
| 2 | `TC-002_signin_org.png` | `TC-002` | Signed-in state showing organization name (blur/hide email/tokens if needed) | [ ] |
| 3 | `TC-003_provider_setup.png` | `TC-003` | Connected provider & model picker (hide any API key!) | [ ] |
| 4 | `TC-005_command_palette.png` | `TC-005` | Command Palette showing `CodeZero` / `Code Zero` commands | [ ] |
| 5 | `TC-007_repo_indexing.png` | `TC-007` | CodeZero Files view + `Show Indexing Status` complete state | [ ] |
| 6 | `TC-008_repo_overview.png` | `TC-008` | Chat answer showing repository overview + committed vs. working-tree note | [ ] |
| 7 | `TC-011_sla_lifecycle.png` | `TC-011` | Chat answer citing SLA minutes, status flow, and overdue logic | [ ] |
| 8 | `TC-016_nonexistent_fn.png` | `TC-016` | Chat refusing to invent `billingService.js` / `calculateBillingInvoice()` | [ ] |
| 9 | `TC-017_cross_file_trace.png` | `TC-017` | `CodeZero: Functions` trace or Chat full-stack hop chain | [ ] |
| 10 | `TC-018_code_graph.png` | `TC-018` | `CodeZero: Graph` showing `incidentdesk` modules & edges | [ ] |
| 11 | `TC-021_git_tree.png` | `TC-021` | `CodeZero: Git Tree` showing commit `fae6e17` + working-tree diff | [ ] |
| 12 | `TC-024_followups.png` | `TC-024` | 3-turn follow-up conversation showing `400` and `409` retention | [ ] |
| 13 | `TC-025_consistency.png` | `TC-025` | Run 1 vs. Run 2 fresh-session repeat comparison | [ ] |
| 14 | `TC-026_false_premise.png` | `TC-026` | Chat correcting the false `role: "admin"` registration premise | [ ] |
| 15 | `TC-027_planned_mode.png` | `TC-027` | Planned mode producing a plan without editing `server/src/app.js` | [ ] |
| 16 | `TC-030_invalid_api_key.png` | `TC-030` | Invalid key error message + post-recovery working response | [ ] |
| 17 | `TC-031_offline_recovery.png` | `TC-031` | Network disconnect error message + reconnect recovery | [ ] |
| 18 | `BUG-001_repro.png` / `.mp4` | `BUG-001` | Exact reproduction evidence for every confirmed defect logged | [ ] |

> [!TIP]
> **Security Hygiene Before Uploading:** Double-check every screenshot and pasted log snippet to ensure **zero** OpenRouter keys, JWT secrets, MongoDB connection strings, `.env` values, passwords, or OTP codes appear anywhere in your submission!

---

## 2. Final Submission Requirement Check (Against Frigga Cloud Email)

| Requirement | Deliverable in `qa-submission/` | Ready? |
| --- | --- | :---: |
| Environment and setup report | `01_Environment_and_Setup_Report.md` + `Environment_Summary` sheet | Fill `[TO FILL]` rows |
| GitHub repository link selected for testing | `https://github.com/Tusharjamdade/incidentdesk.git` | Verify **Public** & commit state |
| At least 25 meaningful test cases | **32 test cases** in `Test_Cases` sheet | Execute & update Status/Actual |
| Scenario coverage matrix | `Scenario_Coverage_Matrix` sheet (auto-calculated formulas) + `02_Test_Plan_and_Scenario_Coverage.md` | Auto-updates from `Test_Cases` |
| Individual bug reports for confirmed defects | `Bug_Reports` sheet + `03_Bug_Report_Templates_and_Triage_Guide.md` | Log only verified/reproduced bugs |
| Screenshots or recordings supporting findings | `qa-submission/evidence/` | Capture during live VS Code run |
| Code0 usage reflection with 3–5 examples | **5 examples** in `04_Code0_Usage_Reflection.md` + `Code0_Usage_Reflection` sheet | Fill observed outputs & reflections |
| Export format | Excel (`Code0_QA_Assessment_Tushar_Jamdade.xlsx`) + Supporting Docs (export MDs to PDF or Google Docs) | Upload within 72-hour deadline |

---

## 3. Recommended Time-Boxed Execution Plan (~2–3 Hours)

1. **15 min:** Verify GitHub repo is Public, sign in to CodeZero, connect OpenRouter/CLI, index `incidentdesk` (`TC-001` – `TC-007`).
2. **45 min:** Run core Chat, repository overview, file/function, and negative tests (`TC-008` – `TC-016`, `TC-024` – `TC-026`).
3. **30 min:** Test `Functions`, `Code Graph`, `Git Tree`, `Inline Blame`, `Planned` mode, agent delegation, and `Session Usage` (`TC-017` – `TC-023`, `TC-027` – `TC-029`).
4. **20 min:** Test error handling & recovery (`TC-030` – `TC-032`).
5. **30 min:** Reproduce any failed cases 3×, capture `View → Output → CodeZero` logs + screenshots, triage **Confirmed Defects** vs **Usability Improvements** vs **Feature Requests**, run any relevant retest/regression (`RET-001`).
6. **20 min:** Finish filling `Actual Result` / `Status` / reflections, export supporting docs to PDF/Google Docs, upload to Google Drive (check sharing permissions: *Anyone with the link can view*), and submit!
