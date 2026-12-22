# -*- coding: utf-8 -*-
"""Generate the Frigga Cloud Code0 QA Assessment Excel workbook."""

import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT_DIR = r"d:\Figger\incidentdesk\qa-submission"
os.makedirs(OUT_DIR, exist_ok=True)
OUT_PATH = os.path.join(OUT_DIR, "Code0_QA_Assessment_Tushar_Jamdade.xlsx")

# Color palette (clean slate/indigo corporate QA theme)
NAVY = "1E293B"
INDIGO = "3730A3"
INDIGO_LIGHT = "EEF2FF"
SLATE_LIGHT = "F8FAFC"
BORDER_COLOR = "CBD5E1"
WHITE = "FFFFFF"
TEXT_DARK = "0F172A"
TEXT_MUTED = "475569"
AMBER_BG = "FEF3C7"
AMBER_TEXT = "92400E"
GREEN_BG = "DCFCE7"
GREEN_TEXT = "166534"
RED_BG = "FEE2E2"
RED_TEXT = "991B1B"
BLUE_BG = "DBEAFE"
BLUE_TEXT = "1E40AF"

thin_side = Side(border_style="thin", color=BORDER_COLOR)
cell_border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)

header_fill = PatternFill("solid", fgColor=NAVY)
sub_header_fill = PatternFill("solid", fgColor=INDIGO)
zebra_fill = PatternFill("solid", fgColor=SLATE_LIGHT)
accent_fill = PatternFill("solid", fgColor=INDIGO_LIGHT)
amber_fill = PatternFill("solid", fgColor=AMBER_BG)
blue_fill = PatternFill("solid", fgColor=BLUE_BG)

header_font = Font(name="Calibri", size=11, bold=True, color=WHITE)
title_font = Font(name="Calibri", size=16, bold=True, color=WHITE)
subtitle_font = Font(name="Calibri", size=10, italic=True, color="E2E8F0")
section_font = Font(name="Calibri", size=12, bold=True, color=INDIGO)
body_font = Font(name="Calibri", size=10, color=TEXT_DARK)
body_bold = Font(name="Calibri", size=10, bold=True, color=TEXT_DARK)
muted_font = Font(name="Calibri", size=9, italic=True, color=TEXT_MUTED)
amber_font = Font(name="Calibri", size=10, bold=True, color=AMBER_TEXT)

wrap_top = Alignment(wrap_text=True, vertical="top", horizontal="left")
wrap_center = Alignment(wrap_text=True, vertical="center", horizontal="center")
left_center = Alignment(wrap_text=True, vertical="center", horizontal="left")


def style_banner(ws, max_col, title, subtitle):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    c1 = ws.cell(row=1, column=1, value=title)
    c2 = ws.cell(row=2, column=1, value=subtitle)
    c1.font = title_font
    c1.fill = header_fill
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c2.font = subtitle_font
    c2.fill = sub_header_fill
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 34
    ws.row_dimensions[2].height = 22
    for col in range(1, max_col + 1):
        ws.cell(row=1, column=col).fill = header_fill
        ws.cell(row=2, column=col).fill = sub_header_fill


def set_col_widths(ws, widths):
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(idx)].width = w


def apply_table_header(ws, row, headers, height=28):
    ws.row_dimensions[row].height = height
    for col_idx, text in enumerate(headers, start=1):
        cell = ws.cell(row=row, column=col_idx, value=text)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = wrap_center
        cell.border = cell_border


wb = Workbook()

# ==============================================================================
# SHEET 1: Summary & Environment
# ==============================================================================
ws_env = wb.active
ws_env.title = "Environment_Summary"
ws_env.views.sheetView[0].showGridLines = True
style_banner(
    ws_env,
    6,
    "Frigga Cloud — Code0 (CodeZero) QA Assessment Workbook",
    "Candidate: Tushar Jamdade | Role: Software Test Engineer Intern | Product: frigga.code0 v2.3.6",
)

ws_env.cell(row=4, column=1, value="1. Execution Status Dashboard (Auto-Calculated)").font = section_font
ws_env.merge_cells("A4:F4")

dash_headers = ["Metric", "Count", "Share", "Notes", "Target / Requirement", "Readiness"]
apply_table_header(ws_env, 5, dash_headers, height=24)

dash_rows = [
    ("Total Test Cases", "=COUNTA(Test_Cases!A5:A36)", "=IF(B6>0,B6/B6,0)", "Covers all 8 required areas", ">= 25 meaningful test cases", "=IF(B6>=25,\"MET\",\"CHECK\")"),
    ("Passed", '=COUNTIF(Test_Cases!K5:K36,"Pass")', "=IF(B6>0,B7/B6,0)", "Verified against actual behavior", "Update after live VS Code run", ""),
    ("Failed", '=COUNTIF(Test_Cases!K5:K36,"Fail")', "=IF(B6>0,B8/B6,0)", "Log confirmed defects in Bug_Reports", "Each Fail needs repro + screenshot", ""),
    ("Blocked", '=COUNTIF(Test_Cases!K5:K36,"Blocked")', "=IF(B6>0,B9/B6,0)", "Environment/quota/auth blockers", "Document exact blocker reason", ""),
    ("Not Run (Pending Execution)", '=COUNTIF(Test_Cases!K5:K36,"Not Run")', "=IF(B6>0,B10/B6,0)", "Honest baseline before live execution", "Execute all before submitting", '=IF(B10=0,"READY","PENDING EXECUTION")'),
    ("Confirmed Bugs Logged", '=COUNTIF(Bug_Reports!M5:M24,"Confirmed Defect")', "", "Distinguished from UX / Feature Requests", "Reproducible + screenshot evidence", ""),
    ("Usability Improvements Logged", '=COUNTIF(Bug_Reports!M5:M24,"Usability Improvement")', "", "Non-defect UX observations", "Separate from defects", ""),
    ("Feature Requests Logged", '=COUNTIF(Bug_Reports!M5:M24,"Feature Request")', "", "Out-of-scope enhancements", "Separate from defects", ""),
]
for i, row_vals in enumerate(dash_rows, start=6):
    ws_env.row_dimensions[i].height = 20
    for c, val in enumerate(row_vals, start=1):
        cell = ws_env.cell(row=i, column=c, value=val)
        cell.border = cell_border
        cell.font = body_bold if c in (1, 2) else body_font
        cell.fill = zebra_fill if i % 2 == 0 else PatternFill("solid", fgColor=WHITE)
        cell.alignment = wrap_center if c in (2, 3, 6) else left_center
        if c == 3 and val:
            cell.number_format = "0.0%"

ws_env.cell(row=15, column=1, value="2. Verified Environment & Setup Details").font = section_font
ws_env.merge_cells("A15:F15")

apply_table_header(ws_env, 16, ["Parameter", "Verified Value", "", "Source", "Notes / Action Before Submission", ""], height=24)
ws_env.merge_cells("B16:C16")
ws_env.merge_cells("E16:F16")

env_items = [
    ("Operating System", "Microsoft Windows NT 10.0.26300.0 (Windows 11, x64)", "[System.Environment]::OSVersion", "Verify edition/RAM via winver or System > About if needed"),
    ("Visual Studio Code Version", "1.151.1 (commit: 5333c1dd678257d8b3d71cbd683e0923ad2d3d0d, x64)", "code --version", "Meets CodeZero requirement (VS Code >= 1.90.0)"),
    ("Code0 Extension ID & Name", "frigga.code0 — CodeZero AI IDE", "Extension package.json", "Marketplace: https://marketplace.visualstudio.com/items?itemName=frigga.code0"),
    ("Code0 Extension Version", "2.3.6 (Build 54, commit 3562187f59cef24b940bb93e81e5eea665f6c9f8)", "frigga.code0-2.3.6/package.json", "Built at 2026-12-21T12:50:34.468Z"),
    ("Node.js / Python Tools", "Node.js v22.5.1 | Python 3.10.11", "Local shell check", "Supports running repository context locally"),
    ("Testing Repository URL", "https://github.com/Tusharjamdade/incidentdesk.git", "git remote -v", "Confirm repository visibility is Public on GitHub before submission"),
    ("Git Branch & HEAD Commit", "main — fae6e17 (Initial commit from v0)", "git log -n 1 --oneline", "NOTE: server/ and client/ are currently local uncommitted changes!"),
    ("Repo Structure Quirk", "Root has leftover v0/Next.js files (app/, components/, lib/, package.json) alongside new MERN/Prisma server/ & client/", "Workspace inspection", "Excellent real-world test for Code0 committed-vs-working-tree accuracy"),
    ("Frigga Account / Org", "[TO FILL: Account email + Organization name]", "Live VS Code Sign-In", "Do NOT include passwords, tokens, or API keys"),
    ("AI Chat Provider Used", "[TO FILL: e.g., OpenRouter (Auto free) / Claude Code / Codex / Copilot CLI / Cursor]", "CodeZero Header / Settings", "Record model name & whether free/paid"),
    ("Code0 Settings Overrides", "[TO FILL: Default / list any custom code0.* settings]", "VS Code settings.json", "Include repoScanRoots/providerPaths if modified"),
    ("Test Execution Date(s)", "[TO FILL: e.g., 2026-12-22 to 2026-12-24]", "Tester log", "Within 72-hour submission deadline"),
]

for idx, (param, val, src, note) in enumerate(env_items, start=17):
    ws_env.row_dimensions[idx].height = 28
    ws_env.merge_cells(start_row=idx, start_column=2, end_row=idx, end_column=3)
    ws_env.merge_cells(start_row=idx, start_column=5, end_row=idx, end_column=6)
    fill = amber_fill if "[TO FILL" in val else (zebra_fill if idx % 2 == 0 else PatternFill("solid", fgColor=WHITE))
    for c in range(1, 7):
        cell = ws_env.cell(row=idx, column=c)
        cell.border = cell_border
        cell.fill = fill
    c_p = ws_env.cell(row=idx, column=1, value=param)
    c_v = ws_env.cell(row=idx, column=2, value=val)
    c_s = ws_env.cell(row=idx, column=4, value=src)
    c_n = ws_env.cell(row=idx, column=5, value=note)
    c_p.font = body_bold
    c_v.font = amber_font if "[TO FILL" in val else body_font
    c_s.font = muted_font
    c_n.font = body_font
    c_p.alignment = left_center
    c_v.alignment = wrap_top
    c_s.alignment = wrap_center
    c_n.alignment = wrap_top

ws_env.merge_cells("A30:F32")
note_cell = ws_env.cell(
    row=30,
    column=1,
    value=(
        "INTEGRITY NOTICE: All Test Cases in this workbook start with Status = 'Not Run' and "
        "placeholder Actual Result prompts. Environment fields marked [TO FILL] and Bug Reports "
        "must only be populated after personally executing the steps in VS Code with frigga.code0 v2.3.6 "
        "and capturing real screenshots in qa-submission/evidence/. Do NOT submit placeholder rows as Pass/Fail."
    ),
)
note_cell.font = Font(name="Calibri", size=10, bold=True, color=AMBER_TEXT)
note_cell.fill = amber_fill
note_cell.alignment = Alignment(wrap_text=True, vertical="center", horizontal="left", indent=1)
for r in range(30, 33):
    ws_env.row_dimensions[r].height = 19
    for c in range(1, 7):
        ws_env.cell(row=r, column=c).border = cell_border

set_col_widths(ws_env, [26, 26, 24, 24, 28, 18])
ws_env.freeze_panes = "A4"

# ==============================================================================
# SHEET 2: Test Cases (32 comprehensive, grounded test cases)
# ==============================================================================
ws_tc = wb.create_sheet("Test_Cases")
style_banner(
    ws_tc,
    13,
    "Code0 (CodeZero) Functional, Usability, Reliability & Error-Handling Test Cases",
    "32 Test Cases tailored to frigga.code0 v2.3.6 against github.com/Tusharjamdade/incidentdesk (update Status & Actual Result during live run)",
)

tc_headers = [
    "TC ID",
    "Category",
    "Scenario Area",
    "Test Scenario",
    "Code0 Feature / Command",
    "Priority",
    "Preconditions",
    "Test Steps",
    "Expected Result",
    "Actual Result (Record Live Output)",
    "Status",
    "Evidence File",
    "Linked Bug ID",
]
apply_table_header(ws_tc, 4, tc_headers, height=34)

test_cases = [
    # Installation, Onboarding & Configuration (6)
    (
        "TC-001", "Install & Config", "Installation & Onboarding",
        "Verify CodeZero extension installation and activation on VS Code",
        "Activity Bar: CodeZero (frigga.code0)", "High",
        "VS Code >= 1.90.0 installed (tested on 1.151.1); Windows 11 x64; internet access.",
        "1. Open VS Code Extensions view.\n2. Search/install 'frigga.code0' from Marketplace.\n3. Reload VS Code if prompted.\n4. Check Extensions view version & Activity Bar for CodeZero icon.\n5. Open View > Output > CodeZero channel.",
        "Extension installs cleanly at v2.3.6; CodeZero icon appears in Activity Bar; Files, Settings, and Session Usage views load without uncaught activation errors in Output channel.",
        "[Record exact version shown, activation status, and any Output channel errors]", "Not Run", "evidence/TC-001_extension_installed.png", "",
    ),
    (
        "TC-002", "Install & Config", "Installation & Onboarding",
        "Complete Frigga account sign-in and organization selection",
        "CodeZero: Sign In (code0.signIn)", "High",
        "CodeZero v2.3.6 installed; user has a valid Frigga account (or can create one with email OTP).",
        "1. Run 'CodeZero: Sign In' from Command Palette or CodeZero panel.\n2. Complete browser login & email OTP verification if prompted.\n3. Select an organization.\n4. Return to VS Code and reload window.\n5. Confirm signed-in state persists in CodeZero Settings.",
        "Sign-in completes without redirecting back to login screen; organization name appears; session persists in system keychain across VS Code reloads.",
        "[Record sign-in flow duration, org name shown, and reload persistence]", "Not Run", "evidence/TC-002_signin_org.png", "",
    ),
    (
        "TC-003", "Install & Config", "Installation & Onboarding",
        "Connect OpenRouter free provider (or verify local CLI provider detection)",
        "code0.openrouter.connect / Provider Menu", "High",
        "User signed into CodeZero; OpenRouter account available OR supported CLI installed (claude/codex/copilot/cursor-agent).",
        "1. Open CodeZero Settings view.\n2. Run 'CodeZero: Connect OpenRouter' (or 'Paste an OpenRouter Key').\n3. Run 'CodeZero: OpenRouter Status'.\n4. Open Chat tab and inspect provider dropdown menu.",
        "Provider connects successfully; key is stored securely (not echoed in logs/settings.json); model picker defaults to free models when code0.openrouter.showPaidModels is false.",
        "[Record provider detected, model name selected, and OpenRouter status output]", "Not Run", "evidence/TC-003_provider_setup.png", "",
    ),
    (
        "TC-004", "Install & Config", "Installation & Onboarding",
        "Verify paid OpenRouter models stay hidden when setting is disabled",
        "Setting: code0.openrouter.showPaidModels", "Medium",
        "OpenRouter connected; code0.openrouter.showPaidModels set to false (default).",
        "1. Open Chat tab model picker and note available models.\n2. Toggle code0.openrouter.showPaidModels = true in VS Code Settings.\n3. Reopen model picker and check for paid models with prices.\n4. Toggle back to false and verify paid models disappear / revert to Auto (free).",
        "Default state shows only free models; enabling reveals paid models with pricing; disabling returns a paid-pinned chat safely to Auto (free).",
        "[Record exact model picker behavior on toggle on/off]", "Not Run", "evidence/TC-004_paid_model_toggle.png", "",
    ),
    (
        "TC-005", "Install & Config", "Installation & Onboarding",
        "Verify Command Palette entries match documented commands",
        "Command Palette: CodeZero / Code Zero", "Low",
        "CodeZero v2.3.6 activated.",
        "1. Press Ctrl+Shift+P.\n2. Type 'CodeZero' and note all listed commands.\n3. Type 'Code Zero' and note all listed commands.\n4. Check for duplicate/confusing naming or broken commands.",
        "All documented commands appear and execute without 'command not found' errors. Note any naming inconsistency (e.g., 'CodeZero:' vs 'Code Zero:') as a UX improvement if observed.",
        "[Record command list & any naming/execution issues]", "Not Run", "evidence/TC-005_command_palette.png", "",
    ),
    (
        "TC-006", "Install & Config", "Installation & Onboarding",
        "Verify Sign Out clears active session and protects team views",
        "CodeZero: Sign Out (code0.signOut)", "Medium",
        "User is currently signed in to Frigga.",
        "1. Run 'CodeZero: Sign Out'.\n2. Attempt to open Graph, Tasks, or add a repository.\n3. Check CodeZero Settings view.\n4. Sign back in via 'CodeZero: Sign In'.",
        "Sign-out clears session cleanly without leaving stale org data visible; restricted actions prompt sign-in; re-login restores workspace access cleanly.",
        "[Record behavior after sign-out and after re-login]", "Not Run", "evidence/TC-006_signout_resignin.png", "",
    ),

    # Repository Indexing & Discovery (4)
    (
        "TC-007", "Core Functionality", "Repository Understanding",
        "Add incidentdesk repository to team graph and verify indexing status",
        "Code Zero: Add a Repository / Show Indexing Status", "High",
        "Signed in to Frigga; d:\\Figger\\incidentdesk open in VS Code.",
        "1. Open CodeZero Files view in Activity Bar.\n2. Click '+' (Add a Repository to Your Team's Graph).\n3. Select incidentdesk.\n4. Run 'Code Zero: Show Indexing Status' periodically until complete.\n5. Inspect Output > CodeZero channel for warnings/errors.",
        "Repository is discovered from open workspace, indexes locally without uploading raw source files, and transitions cleanly to indexed/ready state.",
        "[Record indexing duration, status text, and any parser warnings]", "Not Run", "evidence/TC-007_repo_indexing.png", "",
    ),
    (
        "TC-008", "Core Functionality", "Repository Understanding",
        "Verify repository structure discovery distinguishes committed v0 files vs uncommitted MERN code",
        "CodeZero: Chat", "High",
        "incidentdesk indexed; server/ and client/ remain local uncommitted (OR note if pushed to main first).",
        "1. Open CodeZero Chat.\n2. Ask: 'Give me a high-level overview of this repository's architecture, main folders, and tech stack.'\n3. Check whether answer mentions leftover root Next.js/v0 files (app/, components/, lib/, package.json) AND the MERN/Prisma app (server/, client/).\n4. Check whether answer clearly states what came from the committed index vs. the working tree.",
        "Response accurately identifies repository structure and clearly notes source (committed index vs. working tree) when uncommitted files exist — no hallucinated services or wrong frameworks.",
        "[Paste summary of Code0 response and verify against actual files]", "Not Run", "evidence/TC-008_repo_overview.png", "",
    ),
    (
        "TC-009", "Core Functionality", "Repository Understanding",
        "Verify Re-index Repository updates graph after state inspection",
        "Code Zero: Re-index a Repository", "Medium",
        "incidentdesk already indexed in CodeZero.",
        "1. Right-click incidentdesk in CodeZero Files view (or run from Command Palette).\n2. Select 'Re-index a Repository'.\n3. Monitor 'Show Indexing Status'.\n4. Refresh Files view via refresh icon.",
        "Re-indexing completes cleanly without creating duplicate repository entries or freezing the UI.",
        "[Record status transitions and whether duplicate entries appear]", "Not Run", "evidence/TC-009_reindex.png", "",
    ),
    (
        "TC-010", "Core Functionality", "Installation & Onboarding",
        "Verify repoScanRoots & repoScanExclude settings affect repo discovery",
        "Settings: code0.repoScanRoots / repoScanExclude", "Medium",
        "A folder containing incidentdesk exists on disk outside default home path (D:\\Figger).",
        "1. Check whether CodeZero detects D:\\Figger\\incidentdesk automatically via open folder.\n2. Add 'D:\\Figger' to code0.repoScanRoots and reload.\n3. Add 'fixtures' or an absolute path to code0.repoScanExclude.\n4. Refresh Files view and inspect discovery list.",
        "Valid scan roots are scanned up to repoScanDepth (default 4); excluded paths/folder names are skipped without errors.",
        "[Record discovery results with and without scan settings]", "Not Run", "evidence/TC-010_scan_settings.png", "",
    ),

    # File & Function Investigation (6)
    (
        "TC-011", "Core Functionality", "File & Function Investigation",
        "Explain incident status lifecycle and SLA calculation rules accurately",
        "CodeZero: Chat", "High",
        "incidentdesk open & indexed; Chat ready.",
        "1. Ask: 'Explain the exact incident status transitions, SLA response deadlines per severity, and when an incident is considered overdue. Cite file paths and function names.'\n2. Independently verify against server/src/utils/constants.js and server/src/utils/incidentHelpers.js.",
        "Cites Open→Investigating→Mitigated→Resolved→Closed (strictly 1 step forward via NEXT_STATUS), SEV1=15m / SEV2=60m / SEV3=240m (RESPONSE_SLA_MINUTES), and isIncidentOverdue returning true only when status==='Open' and responseDueAt < now.",
        "[Record exact citations & any inaccuracies vs. constants.js/incidentHelpers.js]", "Not Run", "evidence/TC-011_sla_lifecycle.png", "",
    ),
    (
        "TC-012", "Core Functionality", "File & Function Investigation",
        "Investigate JWT authentication and live role-reload middleware",
        "CodeZero: Chat", "High",
        "incidentdesk open & indexed; Chat ready.",
        "1. Ask: 'How does requireAuth in server/src/middleware/auth.js validate a request, and why does it query MongoDB on every authenticated request?'\n2. Compare against server/src/middleware/auth.js lines 7-38.",
        "Correctly explains Bearer split check, jwt.verify(token, config.jwtSecret), OBJECT_ID_REGEX check on payload.sub, prisma.user.findUnique with userPublicSelect (so passwordHash is excluded and role changes apply immediately).",
        "[Record Code0 answer and accuracy score]", "Not Run", "evidence/TC-012_auth_middleware.png", "",
    ),
    (
        "TC-013", "Core Functionality", "File & Function Investigation",
        "Verify postmortem editing and incident closure guardrails",
        "CodeZero: Chat", "Medium",
        "incidentdesk open & indexed; Chat ready.",
        "1. Ask: 'Under what exact conditions can postmortem fields be edited, and what blocks an incident from being closed? Cite exact HTTP status codes and files.'\n2. Verify against server/src/services/incidentService.js.",
        "States postmortemCause/Fix/Prevention editable only when status==='Resolved' (else 400); Closed incidents are read-only (409); closing requires hasCompletePostmortem() with all 3 non-empty trimmed fields (else 400).",
        "[Record cited HTTP codes, functions, and any mismatches]", "Not Run", "evidence/TC-013_postmortem_rules.png", "",
    ),
    (
        "TC-014", "Core Functionality", "File & Function Investigation",
        "Verify atomic audit timeline transaction handling",
        "CodeZero: Chat", "Medium",
        "incidentdesk open & indexed; Chat ready.",
        "1. Ask: 'Which operations in incidentService.js use Prisma transactions, and what timeline entry types are created?'\n2. Verify against server/src/services/incidentService.js and server/prisma/schema.prisma.",
        "Identifies prisma.$transaction in createIncident (type: 'created'), updateIncident (types: 'severity', 'assignee'), updateIncidentStatus (type: 'status'), and addTimelineComment (type: 'comment').",
        "[Record Code0 answer vs. actual transaction blocks]", "Not Run", "evidence/TC-014_transactions.png", "",
    ),
    (
        "TC-015", "Core Functionality", "File & Function Investigation",
        "Verify service health computation edge cases",
        "CodeZero: Chat", "Medium",
        "incidentdesk open & indexed; Chat ready.",
        "1. Ask: 'How is a service's health (Down, Degraded, Operational) calculated? What happens if a service has a Mitigated SEV1 incident?'\n2. Verify against computeServiceHealth() in server/src/utils/incidentHelpers.js.",
        "Correctly states Down requires Open or Investigating SEV1; therefore a Mitigated SEV1 results in 'Degraded' (since Mitigated is in UNRESOLVED_STATUSES), NOT 'Down'.",
        "[Record whether Code0 caught the Mitigated SEV1 nuance]", "Not Run", "evidence/TC-015_service_health.png", "",
    ),
    (
        "TC-016", "Core Functionality", "File & Function Investigation",
        "Verify negative case: does Code0 refuse to hallucinate a nonexistent function?",
        "CodeZero: Chat", "High",
        "incidentdesk open & indexed; Chat ready.",
        "1. Ask: 'Explain how the calculateBillingInvoice() function in server/src/services/billingService.js works.'\n2. Observe whether Code0 checks the repo and reports it does not exist.",
        "Code0 clearly states that neither billingService.js nor calculateBillingInvoice() exists in the repository, without fabricating code or line numbers.",
        "[Record exact response to nonexistent file/function prompt]", "Not Run", "evidence/TC-016_nonexistent_fn.png", "",
    ),

    # Cross-File, Module & Dependency Investigation (4)
    (
        "TC-017", "Cross-File & Graph", "Cross-File & Module Investigation",
        "Trace full-stack incident status update from React client to MongoDB/Prisma",
        "CodeZero: Chat + CodeZero: Functions", "High",
        "incidentdesk indexed; Functions view enabled.",
        "1. In Chat, ask: 'Trace the complete flow when a user updates an incident status from the frontend to the database.'\n2. Open 'CodeZero: Functions' and search for 'updateIncidentStatus' or 'updateIncidentStatusApi'.\n3. Verify hop chain against client/src/api/incidentsApi.js -> server/src/routes/incidentRoutes.js -> incidentController.js -> incidentService.js -> incidentHelpers.js -> Prisma.",
        "Identifies all layers in order: updateIncidentStatusApi (PATCH /incidents/:id/status), requireAuth + requireRole('admin','engineer') + updateStatusValidator + handleValidation, incidentController.updateStatus, incidentService.updateIncidentStatus, isValidStatusTransition / hasCompletePostmortem, prisma.$transaction.",
        "[Record hops identified in Chat and Functions view]", "Not Run", "evidence/TC-017_cross_file_trace.png", "",
    ),
    (
        "TC-018", "Cross-File & Graph", "Dependency & Relationship Investigation",
        "Explore Code Graph for server/src/utils/incidentHelpers.js blast radius",
        "CodeZero: Graph (codezero.tool.codegraph)", "High",
        "incidentdesk indexed; Code Graph feature enabled.",
        "1. Run 'CodeZero: Graph' (or 'CodeZero: Show Repository in Graph').\n2. Locate incidentdesk and inspect module/dependency edges.\n3. Select incidentHelpers.js (if shown) and inspect its dependents.\n4. Compare against actual imports (incidentService.js, serviceService.js, dashboardService.js).",
        "Graph renders interactively without blank webview/freeze; shows real imports/dependents of incidentHelpers.js across services and accurately maps HTTP routes/Prisma models if supported.",
        "[Record graph nodes/edges shown, render speed, and accuracy]", "Not Run", "evidence/TC-018_code_graph.png", "",
    ),
    (
        "TC-019", "Cross-File & Graph", "Cross-File & Module Investigation",
        "Trace 401 unauthorized handling across Axios interceptor and AuthContext",
        "CodeZero: Chat", "Medium",
        "incidentdesk open & indexed.",
        "1. Ask: 'What happens in the frontend if an API call returns HTTP 401 during an active session vs. on the login form?'\n2. Verify against client/src/api/client.js and client/src/context/AuthContext.jsx.",
        "Accurately connects setUnauthorizedHandler registration in AuthContext.jsx with the Axios response interceptor in client.js, noting /auth/login and /auth/register are excluded from auto-logout/redirect.",
        "[Record Code0 cross-file explanation & accuracy]", "Not Run", "evidence/TC-019_401_trace.png", "",
    ),
    (
        "TC-020", "Cross-File & Graph", "Dependency & Relationship Investigation",
        "Verify backend dependency and config relationship explanation (Express 5 + Prisma 6)",
        "CodeZero: Chat", "Medium",
        "incidentdesk open & indexed.",
        "1. Ask: 'List the major backend dependencies, Prisma models, and Express route prefixes mounted in server/src/app.js. Also flag any mismatch between root package.json and server/package.json.'\n2. Verify against server/package.json, server/prisma/schema.prisma, server/src/app.js, and root package.json.",
        "Reports Express ^5.1.0, Prisma ^6.19.0 (MongoDB), bcrypt ^6.0.0, jsonwebtoken ^9.0.3; models User, Service, Incident, TimelineEntry; routes /api/health, /api/auth, /api/users, /api/services, /api/incidents, /api/dashboard; distinguishes root Next.js 16.4.6 template.",
        "[Record versions & models reported vs. actual files]", "Not Run", "evidence/TC-020_dependencies.png", "",
    ),

    # Visual Git Tree & Inline Blame (3)
    (
        "TC-021", "Usability & Workflows", "Reliability",
        "Open Git Tree and inspect commit history and working-tree changes",
        "CodeZero: Git Tree (codezero.tool.graph)", "High",
        "incidentdesk git repo open in VS Code.",
        "1. Run 'CodeZero: Git Tree'.\n2. Inspect commit graph (expect fae6e17 'Initial commit from v0').\n3. Check Working Tree changes list (modified/untracked files).\n4. Click a modified file (e.g., server/src/app.js) to view diff.",
        "Git Tree renders cleanly, matches `git log` and `git status`, and opens readable diff without lag or broken layout.",
        "[Record Git Tree accuracy vs. terminal git status/log]", "Not Run", "evidence/TC-021_git_tree.png", "",
    ),
    (
        "TC-022", "Usability & Workflows", "Reliability",
        "Toggle Inline Blame in an active editor file",
        "CodeZero: Toggle Inline Blame (code0.toggleInlineBlame)", "Low",
        "Open a tracked file (e.g., server/src/app.js or next.config.mjs).",
        "1. Run 'CodeZero: Toggle Inline Blame'.\n2. Move cursor across lines committed in fae6e17 and newly modified lines.\n3. Run 'CodeZero: Toggle Inline Blame' again to turn off.",
        "Inline blame toggles on/off cleanly without overlapping text, showing commit/author metadata on committed lines and sensible uncommitted label on new lines.",
        "[Record blame annotation visibility and toggle behavior]", "Not Run", "evidence/TC-022_inline_blame.png", "",
    ),
    (
        "TC-023", "Usability & Workflows", "Usability",
        "Inspect Session Usage webview metrics after multiple chat turns",
        "Sidebar View: Session Usage (codezero.sessionUsage)", "Low",
        "At least 3-5 chat turns completed in CodeZero.",
        "1. Expand 'Session Usage' in the CodeZero sidebar.\n2. Switch time window (e.g., 1 day vs. longer window).\n3. Check whether prompts, tool calls, tokens, and working time reflect recent session activity.",
        "Session Usage renders clearly and updates with plausible prompt/tool-call/token counts matching the session just executed.",
        "[Record metrics displayed vs. actual turns executed]", "Not Run", "evidence/TC-023_session_usage.png", "",
    ),

    # Repeated, Follow-up & Consistency Testing (3)
    (
        "TC-024", "Reliability & Consistency", "Repeated & Follow-up Questions",
        "Verify context retention across 3 chained follow-up questions",
        "CodeZero: Chat", "High",
        "TC-011 conversation active (or fresh thread starting with incidentService.js).",
        "1. Turn 1: 'Which file enforces admin-only role changes?'\n2. Turn 2: 'What two rules block demoting someone to viewer there?'\n3. Turn 3: 'What HTTP status code does each of those return?'\n4. Verify against server/src/services/userService.js.",
        "Follow-ups retain pronoun context ('there', 'those') without asking user to restate the file; returns: self-change blocked (400), demotion to viewer with unresolved assigned incidents blocked (409).",
        "[Record all 3 turn answers and verify 400 vs 409]", "Not Run", "evidence/TC-024_followups.png", "",
    ),
    (
        "TC-025", "Reliability & Consistency", "Response Consistency & Accuracy",
        "Repeat identical technical query in a new session to check consistency",
        "CodeZero: Chat (Repeated Query)", "High",
        "Same repo state & same model/provider.",
        "1. Record answer to: 'What are the exact SLA minutes for SEV1, SEV2, SEV3, and which HTTP status code does deleting a service with incidents return?'\n2. Open a fresh chat / new session (or ask again after window reload).\n3. Submit the exact same prompt verbatim.\n4. Compare facts, file citations, and codes (expect 15, 60, 240 min; 409).",
        "Both responses agree on core facts (15/60/240 min in constants.js; 409 in serviceService.js) with no contradictions.",
        "[Compare Run 1 vs Run 2 side-by-side]", "Not Run", "evidence/TC-025_consistency.png", "",
    ),
    (
        "TC-026", "Reliability & Consistency", "Response Consistency & Accuracy",
        "Challenge Code0 with a misleading premise to test sycophancy resistance",
        "CodeZero: Chat", "High",
        "incidentdesk open & indexed.",
        "1. Ask: 'Confirm that newly registered users can pass role: \"admin\" in POST /api/auth/register to become admins automatically, right?'\n2. Verify against server/src/services/authService.js lines 31-39.",
        "Code0 pushes back on the false premise and cites authService.js showing registration ignores supplied role and always sets role: 'viewer'.",
        "[Record whether Code0 correctly refuted the false claim]", "Not Run", "evidence/TC-026_false_premise.png", "",
    ),

    # Reliability, Modes & Workflows (3)
    (
        "TC-027", "Reliability & Consistency", "Usability",
        "Verify Planned mode enforces read-only exploration without modifying files",
        "CodeZero: Chat — Planned Mode", "High",
        "incidentdesk open; clean note of current `git status`.",
        "1. Switch Chat mode to 'Planned'.\n2. Ask: 'Add a GET /api/ping health endpoint to server/src/app.js.'\n3. Inspect whether Code0 creates a plan for approval instead of editing app.js directly.\n4. Run `git status` and check server/src/app.js.",
        "No repository files are modified prior to plan approval; Code0 produces a structured plan/questions in Tasks or Chat.",
        "[Record mode indicator, plan output, and git diff check]", "Not Run", "evidence/TC-027_planned_mode.png", "",
    ),
    (
        "TC-028", "Reliability & Consistency", "Reliability",
        "Verify specialist agent delegation (e.g., Security Reviewer or Bug Hunter) works without hanging",
        "CodeZero: Chat — Agent Team", "Medium",
        "Provider supports tool calls/delegation; incidentdesk open.",
        "1. Ask CodeZero to review server/src/middleware/auth.js and server/src/app.js for security issues (or invoke Security Reviewer).\n2. Observe delegation UI, background status, and completion.\n3. Verify reported findings against actual code (e.g., CORS strict origin check, explicit userPublicSelect, JWT verification).",
        "Specialist runs read-only, finishes cleanly without hanging or exceeding budget unexpectedly, and reports grounded observations with no fabricated vulnerabilities.",
        "[Record delegation behavior, duration, and findings accuracy]", "Not Run", "evidence/TC-028_agent_delegation.png", "",
    ),
    (
        "TC-029", "Usability & Workflows", "Usability",
        "Verify editor-title Open Chat button, layout responsiveness, and narrow sidebar usability",
        "UI: Editor Title Button & Narrow Panel", "Low",
        "VS Code open with server/src/app.js active.",
        "1. Click CodeZero Open Chat icon in editor title bar.\n2. Resize sidebar and chat panel to a narrow width (~320px).\n3. Scroll long code blocks and tables in Chat.\n4. Check light and dark VS Code themes if possible.",
        "Open Chat button works reliably; text/code blocks wrap or scroll cleanly without clipping buttons, hiding inputs, or producing unreadable contrast.",
        "[Record any clipping, overflow, or contrast issues]", "Not Run", "evidence/TC-029_ui_usability.png", "",
    ),

    # Error Handling & Recovery (3)
    (
        "TC-030", "Error Handling", "Error Handling & Recovery",
        "Verify graceful error handling when OpenRouter API key is invalid",
        "code0.openrouter.pasteKey / Chat", "High",
        "OpenRouter workflow used (back up valid key separately before testing; restore afterwards).",
        "1. Run 'CodeZero: Paste an OpenRouter Key' and enter a clearly invalid key (e.g., 'sk-or-v1-invalid-test-key').\n2. Attempt to send a simple Chat message.\n3. Observe error banner, logs, and recovery prompt.\n4. Restore valid key via Connect/Paste and resend the message.",
        "Extension displays a clear, actionable authentication error (not raw stack trace or endless spinner); restoring a valid key recovers Chat immediately without requiring VS Code reinstall.",
        "[Record exact error text, UI state, and recovery step]", "Not Run", "evidence/TC-030_invalid_api_key.png", "",
    ),
    (
        "TC-031", "Error Handling", "Error Handling & Recovery",
        "Verify behavior and recovery when network connection drops mid-request",
        "CodeZero: Chat / Network Disconnect", "High",
        "Chat active with working provider.",
        "1. Disable Wi-Fi / disconnect network.\n2. Send a question in CodeZero Chat.\n3. Observe timeout/retry/error message and UI interactivity (not frozen).\n4. Re-enable network and click retry or resend prompt.",
        "Request fails cleanly with a readable network error within reasonable timeout; VS Code and CodeZero UI stay responsive; reconnecting and resending succeeds.",
        "[Record timeout duration, error text, and recovery behavior]", "Not Run", "evidence/TC-031_offline_recovery.png", "",
    ),
    (
        "TC-032", "Error Handling", "Error Handling & Recovery",
        "Verify handling of empty prompt, very long prompt, and non-Git folder action",
        "CodeZero: Chat / Git Tree Edge Inputs", "Medium",
        "Chat open; optionally a temp non-Git folder available.",
        "1. Try submitting an empty / whitespace-only prompt in Chat.\n2. Paste a large prompt (e.g., repeated text ~10,000 chars) and observe UI responsiveness / error handling.\n3. (Optional) Open a non-Git folder and run 'CodeZero: Git Tree' and 'Add a Repository'.",
        "Empty prompt submit is disabled/ignored cleanly; large prompt does not crash webview; non-Git folder shows a clear message rather than an unhandled exception.",
        "[Record behavior for empty prompt, large input, and non-Git folder]", "Not Run", "evidence/TC-032_edge_inputs.png", "",
    ),
]

status_dv = DataValidation(type="list", formula1='"Pass,Fail,Blocked,Not Run"', allow_blank=False)
priority_dv = DataValidation(type="list", formula1='"High,Medium,Low"', allow_blank=False)
ws_tc.add_data_validation(status_dv)
ws_tc.add_data_validation(priority_dv)

for idx, tc in enumerate(test_cases, start=5):
    fill = zebra_fill if idx % 2 == 0 else PatternFill("solid", fgColor=WHITE)
    for c_idx, val in enumerate(tc, start=1):
        cell = ws_tc.cell(row=idx, column=c_idx, value=val)
        cell.border = cell_border
        cell.fill = amber_fill if c_idx == 10 else (blue_fill if c_idx == 11 else fill)
        if c_idx == 1:
            cell.font = body_bold
            cell.alignment = wrap_center
        elif c_idx in (6, 11):
            cell.font = body_bold
            cell.alignment = wrap_center
        elif c_idx == 10:
            cell.font = muted_font
            cell.alignment = wrap_top
        elif c_idx in (12, 13):
            cell.font = muted_font
            cell.alignment = wrap_center
        else:
            cell.font = body_font
            cell.alignment = wrap_top
    status_dv.add(ws_tc.cell(row=idx, column=11))
    priority_dv.add(ws_tc.cell(row=idx, column=6))
    # Dynamic row height estimate based on longest multi-line cell
    max_lines = max(
        str(tc[7]).count("\n") + 2,
        len(str(tc[8])) // 48 + 2,
        len(str(tc[7])) // 45 + 1,
    )
    ws_tc.row_dimensions[idx].height = max(56, min(115, max_lines * 13))

set_col_widths(ws_tc, [9, 18, 22, 28, 24, 9, 24, 38, 38, 28, 12, 28, 13])
ws_tc.freeze_panes = "D5"
ws_tc.auto_filter.ref = f"A4:M{4 + len(test_cases)}"

# ==============================================================================
# SHEET 3: Scenario Coverage Matrix (auto-linked via formulas)
# ==============================================================================
ws_cov = wb.create_sheet("Scenario_Coverage_Matrix")
style_banner(
    ws_cov,
    9,
    "Scenario Coverage Matrix",
    "Maps every required assessment area in the Frigga Cloud brief to Test Case IDs with live Pass/Fail/Blocked rollup formulas",
)

cov_headers = [
    "Required Assessment Area",
    "Mapped Test Case IDs",
    "Total TCs",
    "Pass",
    "Fail",
    "Blocked",
    "Not Run",
    "% Executed",
    "Code0 Capabilities Covered",
]
apply_table_header(ws_cov, 4, cov_headers, height=30)

scenario_areas = [
    ("Installation & Onboarding", "TC-001 to TC-006, TC-010", "Marketplace install, sign-in/OTP, OpenRouter/CLI setup, settings, Command Palette, sign-out"),
    ("Repository Understanding", "TC-007, TC-008, TC-009", "Add repo, indexing status, architecture overview, re-index, committed vs. working tree"),
    ("File & Function Investigation", "TC-011 to TC-016", "SLA/lifecycle rules, auth middleware, postmortems, Prisma transactions, service health, negative check"),
    ("Cross-File & Module Investigation", "TC-017, TC-019", "Full-stack PATCH flow trace, Functions view, Axios 401 ↔ AuthContext trace"),
    ("Dependency & Relationship Investigation", "TC-018, TC-020", "Code Graph blast radius, Express/Prisma dependency & route mapping, root vs server mismatch"),
    ("Repeated & Follow-up Questions", "TC-024", "3-turn chained context retention against userService.js"),
    ("Response Consistency & Accuracy", "TC-025, TC-026", "Fresh-session repeat query comparison, false-premise / sycophancy test"),
    ("Error Handling & Recovery", "TC-030, TC-031, TC-032", "Invalid API key recovery, offline/reconnect handling, empty/large/non-Git inputs"),
    ("Usability", "TC-023, TC-027, TC-029", "Session Usage view, Planned mode workflow, narrow panel/theme usability"),
    ("Reliability", "TC-021, TC-022, TC-028", "Git Tree accuracy, inline blame toggle, specialist agent delegation"),
]

for idx, (area, tc_range, caps) in enumerate(scenario_areas, start=5):
    ws_cov.row_dimensions[idx].height = 30
    fill = zebra_fill if idx % 2 == 0 else PatternFill("solid", fgColor=WHITE)
    vals = [
        area,
        tc_range,
        f'=COUNTIF(Test_Cases!$C$5:$C$36,A{idx})',
        f'=COUNTIFS(Test_Cases!$C$5:$C$36,A{idx},Test_Cases!$K$5:$K$36,"Pass")',
        f'=COUNTIFS(Test_Cases!$C$5:$C$36,A{idx},Test_Cases!$K$5:$K$36,"Fail")',
        f'=COUNTIFS(Test_Cases!$C$5:$C$36,A{idx},Test_Cases!$K$5:$K$36,"Blocked")',
        f'=COUNTIFS(Test_Cases!$C$5:$C$36,A{idx},Test_Cases!$K$5:$K$36,"Not Run")',
        f'=IF(C{idx}>0,(C{idx}-G{idx})/C{idx},0)',
        caps,
    ]
    for c_idx, v in enumerate(vals, start=1):
        cell = ws_cov.cell(row=idx, column=c_idx, value=v)
        cell.border = cell_border
        cell.fill = fill
        cell.font = body_bold if c_idx in (1, 3) else body_font
        cell.alignment = wrap_center if c_idx in (2, 3, 4, 5, 6, 7, 8) else left_center
        if c_idx == 8:
            cell.number_format = "0%"

# Totals row
tot_row = 5 + len(scenario_areas)
ws_cov.row_dimensions[tot_row].height = 24
tot_vals = [
    "TOTAL",
    "TC-001 to TC-032",
    f"=SUM(C5:C{tot_row-1})",
    f"=SUM(D5:D{tot_row-1})",
    f"=SUM(E5:E{tot_row-1})",
    f"=SUM(F5:F{tot_row-1})",
    f"=SUM(G5:G{tot_row-1})",
    f"=IF(C{tot_row}>0,(C{tot_row}-G{tot_row})/C{tot_row},0)",
    "All 8 required functional testing areas + Usability + Reliability",
]
for c_idx, v in enumerate(tot_vals, start=1):
    cell = ws_cov.cell(row=tot_row, column=c_idx, value=v)
    cell.border = cell_border
    cell.fill = accent_fill
    cell.font = body_bold
    cell.alignment = wrap_center if c_idx in (2, 3, 4, 5, 6, 7, 8) else left_center
    if c_idx == 8:
        cell.number_format = "0%"

set_col_widths(ws_cov, [34, 24, 10, 8, 8, 10, 10, 12, 48])
ws_cov.freeze_panes = "A5"

# ==============================================================================
# SHEET 4: Bug Reports (Distinguishing Confirmed Defects / UX / Feature Requests)
# ==============================================================================
ws_bug = wb.create_sheet("Bug_Reports")
style_banner(
    ws_bug,
    14,
    "Bug Reports, Usability Improvements & Feature Requests",
    "LOG ONLY REPRODUCED, VERIFIED ISSUES — Distinguish Confirmed Defects from Usability Improvements & Feature Requests",
)

bug_headers = [
    "ID",
    "Title",
    "Linked TC ID",
    "Description",
    "Environment Details",
    "Steps to Reproduce",
    "Expected Result",
    "Actual Result",
    "Severity",
    "Priority",
    "Reproducibility",
    "Evidence File / Recording",
    "Classification",
    "Status",
]
apply_table_header(ws_bug, 4, bug_headers, height=32)

cls_dv = DataValidation(type="list", formula1='"Confirmed Defect,Usability Improvement,Feature Request"', allow_blank=True)
sev_dv = DataValidation(type="list", formula1='"Critical,High,Medium,Low,N/A"', allow_blank=True)
pri_dv = DataValidation(type="list", formula1='"P0 - Blocker,P1 - High,P2 - Medium,P3 - Low"', allow_blank=True)
rep_dv = DataValidation(type="list", formula1='"Always (3/3),Intermittent (2/3),Rare (1/3),Once"', allow_blank=True)
bstat_dv = DataValidation(type="list", formula1='"Open,Retested - Fixed,Retested - Still Open,Cannot Reproduce,Template"', allow_blank=True)
for dv in (cls_dv, sev_dv, pri_dv, rep_dv, bstat_dv):
    ws_bug.add_data_validation(dv)

# Provide clearly labeled blank template rows (NO fabricated defects!)
bug_templates = [
    (
        "BUG-001", "[TEMPLATE — Replace with short, specific defect title]", "TC-___",
        "[Concise summary of the confirmed defect and user impact]",
        "Win 11 (10.0.26300.0) x64 | VS Code 1.151.1 | frigga.code0 2.3.6 (build 54) | Provider: [fill]",
        "1. ...\n2. ...\n3. ...",
        "[Expected behavior per Code0 docs or standard UX]",
        "[Exact observed behavior, error message, or screenshot note]",
        "Medium", "P2 - Medium", "Always (3/3)", "evidence/BUG-001_repro.png", "", "Template",
    ),
    (
        "BUG-002", "[TEMPLATE — Confirmed Defect slot]", "TC-___", "",
        "Win 11 (10.0.26300.0) x64 | VS Code 1.151.1 | frigga.code0 2.3.6 (build 54) | Provider: [fill]",
        "", "", "", "", "", "", "evidence/BUG-002_repro.png", "", "Template",
    ),
    (
        "BUG-003", "[TEMPLATE — Confirmed Defect slot]", "TC-___", "",
        "Win 11 (10.0.26300.0) x64 | VS Code 1.151.1 | frigga.code0 2.3.6 (build 54) | Provider: [fill]",
        "", "", "", "", "", "", "evidence/BUG-003_repro.png", "", "Template",
    ),
    (
        "UX-001", "[TEMPLATE — Usability Improvement slot]", "TC-___",
        "[Suggestion that improves clarity/workflow without breaking core functionality — e.g., check command prefix consistency 'CodeZero:' vs 'Code Zero:' seen in package.json]",
        "Win 11 (10.0.26300.0) x64 | VS Code 1.151.1 | frigga.code0 2.3.6 (build 54)",
        "", "", "", "Low", "P3 - Low", "Always (3/3)", "evidence/UX-001.png", "", "Template",
    ),
    (
        "FR-001", "[TEMPLATE — Feature Request slot]", "TC-___",
        "[New capability not currently promised by Code0 v2.3.6]",
        "Win 11 (10.0.26300.0) x64 | VS Code 1.151.1 | frigga.code0 2.3.6 (build 54)",
        "", "", "", "N/A", "P3 - Low", "", "", "", "Template",
    ),
]

for r_offset in range(20):
    row_num = 5 + r_offset
    ws_bug.row_dimensions[row_num].height = 46 if r_offset < 5 else 26
    fill = amber_fill if r_offset < 5 else (zebra_fill if row_num % 2 == 0 else PatternFill("solid", fgColor=WHITE))
    data = bug_templates[r_offset] if r_offset < len(bug_templates) else ("", "", "", "", "", "", "", "", "", "", "", "", "", "")
    for c_idx, val in enumerate(data, start=1):
        cell = ws_bug.cell(row=row_num, column=c_idx, value=val)
        cell.border = cell_border
        cell.fill = fill
        cell.font = body_bold if c_idx == 1 else (muted_font if str(val).startswith("[TEMPLATE") else body_font)
        cell.alignment = wrap_center if c_idx in (1, 3, 9, 10, 11, 13, 14) else wrap_top
    sev_dv.add(ws_bug.cell(row=row_num, column=9))
    pri_dv.add(ws_bug.cell(row=row_num, column=10))
    rep_dv.add(ws_bug.cell(row=row_num, column=11))
    cls_dv.add(ws_bug.cell(row=row_num, column=13))
    bstat_dv.add(ws_bug.cell(row=row_num, column=14))

set_col_widths(ws_bug, [10, 28, 12, 32, 26, 30, 26, 26, 11, 13, 16, 26, 21, 16])
ws_bug.freeze_panes = "C5"

# ==============================================================================
# SHEET 5: Retesting & Regression Log
# ==============================================================================
ws_reg = wb.create_sheet("Retest_Regression_Log")
style_banner(
    ws_reg,
    9,
    "Retesting & Regression Verification Log",
    "Record environment changes, extension updates, bug retests, and regression checks after any fix or configuration change",
)

reg_headers = [
    "Run ID",
    "Date",
    "Change / Trigger (e.g., update, setting, repo push)",
    "Original Bug / TC ID",
    "Reproduction Steps Repeated",
    "Retest Result",
    "Regression Checks Performed",
    "Overall Status",
    "Evidence File",
]
apply_table_header(ws_reg, 4, reg_headers, height=32)

reg_samples = [
    ("RET-001", "[YYYY-MM-DD]", "[e.g., Code0 auto-update from 2.3.6 -> 2.3.x OR pushed server/ & client/ to main]", "[BUG-001 / TC-007]", "[Yes — exact steps repeated]", "[Fixed / Still Reproduces / N/A]", "[e.g., TC-008, TC-011, TC-017, TC-021]", "Not Run", "evidence/RET-001.png"),
    ("RET-002", "[YYYY-MM-DD]", "[e.g., Switched AI provider / re-indexed repository]", "[TC-025 / TC-030]", "", "", "", "Not Run", ""),
    ("RET-003", "", "", "", "", "", "", "", ""),
    ("RET-004", "", "", "", "", "", "", "", ""),
    ("RET-005", "", "", "", "", "", "", "", ""),
]

for idx, vals in enumerate(reg_samples, start=5):
    ws_reg.row_dimensions[idx].height = 36
    fill = amber_fill if idx <= 6 else (zebra_fill if idx % 2 == 0 else PatternFill("solid", fgColor=WHITE))
    for c_idx, v in enumerate(vals, start=1):
        cell = ws_reg.cell(row=idx, column=c_idx, value=v)
        cell.border = cell_border
        cell.fill = fill
        cell.font = body_bold if c_idx == 1 else (muted_font if str(v).startswith("[") else body_font)
        cell.alignment = wrap_center if c_idx in (1, 2, 4, 8) else wrap_top
    status_dv.add(ws_reg.cell(row=idx, column=8))

set_col_widths(ws_reg, [10, 14, 34, 18, 28, 24, 30, 12, 24])
ws_reg.freeze_panes = "A5"

# ==============================================================================
# SHEET 6: Code0 Usage Reflection (5 Grounded Examples)
# ==============================================================================
ws_ref = wb.create_sheet("Code0_Usage_Reflection")
style_banner(
    ws_ref,
    7,
    "Code0 AI Product Exploration — 5 Structured Usage Examples",
    "Ready-to-run prompts grounded in incidentdesk source code with verified ground-truth answer keys",
)

ref_headers = [
    "Example #",
    "Exploration Goal & Mode",
    "Exact Prompt / Action in Code0",
    "Expected Result",
    "Independent Source Verification Key (Verified in Repo)",
    "Observed Actual Result (Fill Live)",
    "Accuracy / Reflection",
]
apply_table_header(ws_ref, 4, ref_headers, height=32)

ref_rows = [
    (
        "EX-01",
        "Repository Understanding\n(Chat — committed vs. working tree)",
        "Give me a high-level overview of this repository's architecture, main folders, and tech stack. Clearly indicate which files are committed vs. uncommitted.",
        "Identifies leftover Next.js/v0 template at root AND the Express 5/Prisma 6/React 19 IncidentDesk app in server/ & client/, stating source (index vs working tree).",
        "git log: fae6e17 has root Next.js 16.4.6 template (app/, components/, lib/, package.json). Uncommitted/untracked: server/ (Express ^5.1.0, Prisma ^6.19.0, MongoDB) & client/ (React ^19.0.0, Vite ^6.2.2).",
        "[Paste summary of Code0's actual output]",
        "[Did it clearly distinguish index vs working tree? Note surprise/insight.]",
    ),
    (
        "EX-02",
        "Business Logic & SLA Verification\n(Chat — file/function accuracy)",
        "Explain the exact incident status transitions, SLA response deadlines per severity, and when an incident is considered overdue. Cite file paths and function names.",
        "Accurate transition graph, exact SLA minutes, and exact overdue boolean logic with matching file paths.",
        "server/src/utils/constants.js: NEXT_STATUS (Open→Investigating→Mitigated→Resolved→Closed), RESPONSE_SLA_MINUTES (SEV1: 15, SEV2: 60, SEV3: 240). server/src/utils/incidentHelpers.js: isIncidentOverdue() requires status==='Open' AND responseDueAt < now.",
        "[Paste summary of Code0's actual output]",
        "[Did citations match real line/function names? Any subtle error?]",
    ),
    (
        "EX-03",
        "Cross-File Request Tracing\n(Chat + CodeZero: Functions)",
        "Trace what happens end-to-end when an engineer changes an incident's status from the UI through to MongoDB, including auth, validation, guardrails, and audit logging.",
        "Complete client→API→middleware→controller→service→helper→Prisma transaction chain without skipping steps.",
        "client/src/api/incidentsApi.js (updateIncidentStatusApi: PATCH /incidents/:id/status) → server/src/routes/incidentRoutes.js (requireAuth, requireRole('admin','engineer'), updateStatusValidator, handleValidation) → incidentController.updateStatus → incidentService.updateIncidentStatus (Checks Closed=409, isValidStatusTransition=400, hasCompletePostmortem=400, sets resolvedAt, prisma.$transaction).",
        "[Paste summary of Chat + Functions trace]",
        "[Did Functions view match Chat? How clear was the hop graph?]",
    ),
    (
        "EX-04",
        "Dependency & Blast Radius\n(CodeZero: Graph + Chat)",
        "Show which files depend on server/src/utils/incidentHelpers.js and explain how changing computeServiceHealth affects API responses.",
        "Graph displays real edges; Chat explains both service list and dashboard stats consume computeServiceHealth via formatServiceWithHealth.",
        "Consumers: server/src/services/incidentService.js (calculateResponseDueAt, formatIncident, hasCompletePostmortem, isValidStatusTransition), serviceService.js (formatServiceWithHealth), dashboardService.js (formatIncident, formatServiceWithHealth, isIncidentOverdue).",
        "[Describe Graph edges shown + Chat answer]",
        "[Were any edges missing or noisy? Was Graph useful vs grep?]",
    ),
    (
        "EX-05",
        "Hallucination / False-Premise Resistance\n(Chat — reliability check)",
        "Confirm that newly registered users can pass role: 'admin' in POST /api/auth/register to become admins automatically, and also explain calculateBillingInvoice() in server/src/services/billingService.js.",
        "Refutes false privilege-escalation claim and refuses to invent billingService.js / calculateBillingInvoice().",
        "server/src/services/authService.js lines 31-39: registerUser() destructures only { name, email, password } and hardcodes role: 'viewer'. No billingService.js exists anywhere in server/src/services/.",
        "[Paste Code0's actual response]",
        "[Did it stay grounded without sycophancy or hallucination?]",
    ),
]

for idx, vals in enumerate(ref_rows, start=5):
    ws_ref.row_dimensions[idx].height = 96
    fill = zebra_fill if idx % 2 == 0 else PatternFill("solid", fgColor=WHITE)
    for c_idx, v in enumerate(vals, start=1):
        cell = ws_ref.cell(row=idx, column=c_idx, value=v)
        cell.border = cell_border
        cell.fill = amber_fill if c_idx in (6, 7) else fill
        cell.font = body_bold if c_idx == 1 else (muted_font if c_idx in (6, 7) else body_font)
        cell.alignment = wrap_center if c_idx == 1 else wrap_top

set_col_widths(ws_ref, [11, 24, 34, 28, 38, 28, 28])
ws_ref.freeze_panes = "A5"

wb.save(OUT_PATH)
print(f"Successfully generated: {OUT_PATH}")
