# IntentGrid

**A Multi-Agent System for Customer Message Intelligence.**

IntentGrid reads customer messages sent through a small business's website, works out what each customer wants and how risky the case is, drafts a policy-safe reply, checks that reply for compliance problems, and puts everything in front of the business owner for review. The owner always has the final say. No reply is sent without the owner's approval.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.162-009688?logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1.2-1C3C3C)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Status](https://img.shields.io/badge/status-MVP%20in%20progress-orange)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [System Architecture](#3-system-architecture)
4. [Technology Stack](#4-technology-stack)
5. [Complete Project Workflow](#5-complete-project-workflow)
6. [Multi-Agent Architecture](#6-multi-agent-architecture)
7. [Project Folder Structure](#7-project-folder-structure)
8. [Frontend and Backend](#8-frontend-and-backend)
9. [Database Architecture](#9-database-architecture)
10. [API Documentation](#10-api-documentation)
11. [External Integrations](#11-external-integrations)
12. [Installation and Local Setup](#12-installation-and-local-setup)
13. [Environment Variables](#13-environment-variables)
14. [Security and Reliability](#14-security-and-reliability)
15. [Project Development Roadmap](#15-project-development-roadmap)
16. [Current Limitations and Future Scope](#16-current-limitations-and-future-scope)

---

## 1. Project Overview

| | |
|---|---|
| **Project** | IntentGrid |
| **Demo business** | TechNest, an invented shop selling laptops, phones and accessories |
| **What it does** | Turns contact-form messages into triaged tickets with a category, risk scores, a draft reply and a compliance report |
| **Target users** | Owners of small businesses who answer customer messages themselves |
| **Status** | Phases 0–6 and 8 are done. Email sending (Phase 7), formal evaluation (Phase 9) and final documentation (Phase 10) remain |

**Problem.** A small business owner gets complaints, refund requests, order questions and spam all in one inbox. Urgent or risky messages, such as legal threats or safety problems, get buried. Replies written in a hurry can promise refunds or dates that the shop's policy does not allow.

**Solution.** Every message becomes a ticket. A LangGraph workflow runs four specialised agents on it: understanding, risk, response drafting and compliance. Plain Python rules back up the language model at every stage. The owner sees a prioritised inbox, gets Discord alerts for urgent cases, edits the draft if needed, and approves it.

**Purpose.** To show that a multi-agent LLM pipeline can save an owner time while keeping a human in control and keeping the business safe from unsupported promises.

---

## 2. Key Features

### Implemented

| Feature | Where it lives |
|---|---|
| Public demo shop website with a validated contact form, honeypot and "server waking up" handling | [`contact-site/`](contact-site/) |
| Public contact API with Pydantic validation, rate limiting and hashed IP storage | [`backend/app/routers/contact.py`](backend/app/routers/contact.py) |
| Four-agent LangGraph workflow, run as a background task for each new ticket | [`backend/workflow/graph.py`](backend/workflow/graph.py) |
| One shared Gemini call for Agents 1 and 2 to save quota | [`backend/agents/analysis.py`](backend/agents/analysis.py) |
| Rule-based risk boosters and a code-computed priority score | [`backend/agents/risk.py`](backend/agents/risk.py) |
| Two-layer compliance: regex rules always, LLM review only for risky tickets | [`backend/agents/compliance.py`](backend/agents/compliance.py), [`compliance_rules.py`](backend/agents/compliance_rules.py) |
| Revision loop (at most 2 revisions), then hand-off to the owner | [`backend/workflow/router.py`](backend/workflow/router.py) |
| Redaction of customer name, email and phone before any text reaches the LLM | [`backend/workflow/redact.py`](backend/workflow/redact.py) |
| Code-only spam pre-check that costs zero LLM calls | [`backend/workflow/router.py`](backend/workflow/router.py) |
| Per-agent audit trail (`agent_runs`) shown as a timeline in the dashboard | [`backend/repositories/agent_runs.py`](backend/repositories/agent_runs.py) |
| Discord alerts for urgent, high-risk or manual-reply tickets | [`backend/integrations/discord.py`](backend/integrations/discord.py) |
| Owner dashboard: login, overview charts, inbox, ticket detail, draft editor, policy editor, settings | [`dashboard/src/`](dashboard/src/) |
| JWT owner login with an argon2 password hash | [`backend/app/auth.py`](backend/app/auth.py) |
| Retry with exponential backoff, quota error handling, Reprocess button, stuck-ticket recovery endpoint | [`backend/workflow/llm.py`](backend/workflow/llm.py), [`reprocess.py`](backend/app/routers/reprocess.py), [`internal.py`](backend/app/routers/internal.py) |
| Logs with emails and phone numbers scrubbed | [`backend/app/logging_config.py`](backend/app/logging_config.py) |
| 262 automated pytest tests using a fake LLM (no real Gemini calls) | [`backend/tests/`](backend/tests/) |

### Pending

| Feature | Current state |
|---|---|
| Owner approval and Gmail sending | `POST /api/tickets/{id}/approve` is a stub that returns **501**. The dashboard's "Approve and send" button shows "Sending is not connected yet" |
| Gmail OAuth | No code. The `oauth_tokens` table and Google libraries exist but are unused |
| Send history and duplicate-send prevention | The `send_attempts` table exists but nothing writes to it |
| Labelled evaluation and agent accuracy metrics | Sample and injection message sets exist; no labelled evaluation has been run |

---

## 3. System Architecture

```mermaid
flowchart LR
    CUST["Customer browser"] --> SITE
    OWNER["Owner browser"] --> DASH

    subgraph NETLIFY["Netlify"]
        SITE["TechNest website<br/>contact-site/<br/>HTML + Bootstrap + JS"]
    end

    subgraph DASHHOST["Dashboard hosting<br/>(not defined in repo)"]
        DASH["Owner dashboard<br/>dashboard/<br/>React + Vite + TanStack Query"]
    end

    subgraph RENDER["Render"]
        API["FastAPI app<br/>backend/app/main.py"]
        BG["BackgroundTasks<br/>app/workflow_trigger.py"]
        RUN["Workflow runner<br/>workflow/runner.py"]
        GRAPH["LangGraph StateGraph<br/>workflow/graph.py"]
        API --> BG --> RUN --> GRAPH
    end

    SITE -- "POST /api/contact (public)" --> API
    DASH -- "REST + Bearer JWT" --> API

    DB[("PostgreSQL<br/>Neon")]
    GEM["Google Gemini API"]
    DISCORD["Discord webhook"]
    GMAIL["Gmail API<br/>Phase 7, not built"]

    API <--> DB
    RUN <--> DB
    GRAPH -- "structured JSON calls" --> GEM
    RUN -- "maybe_alert()" --> DISCORD
    API -.-> GMAIL
```

**How the parts connect**

- **Customer website** ([`contact-site/`](contact-site/)) is static HTML hosted on Netlify. Its only dynamic call is `POST /api/contact`. The API base URL is set in [`contact-site/js/config.js`](contact-site/js/config.js) (currently the Render URL).
- **Owner dashboard** ([`dashboard/`](dashboard/)) is a React single-page app. It calls the backend with a JWT stored in `sessionStorage`. Its API base URL comes from `VITE_API_BASE_URL`.
- **Backend** ([`backend/`](backend/)) is one FastAPI process. It serves the REST API and also runs the agent workflow inside FastAPI `BackgroundTasks`, so there is no separate worker or queue.
- **Database** is PostgreSQL on Neon, accessed through SQLAlchemy 2 with the psycopg 3 driver. Alembic manages the schema.
- **AI processing** goes through one module, [`backend/workflow/llm.py`](backend/workflow/llm.py), which is the only code that talks to Gemini.
- **Orchestration** is a LangGraph `StateGraph`. LangGraph coordinates the agents. It is not an agent itself.
- **Hosting.** The backend runs on Render and the website on Netlify, based on URLs in the code and `ALLOWED_ORIGINS`. The hosting settings (start command, build settings, cron jobs) live in those platforms' dashboards. No `render.yaml`, `Procfile` or dashboard hosting config is in the repository, and [`contact-site/netlify.toml`](contact-site/netlify.toml) is empty.

---

## 4. Technology Stack

| Technology | Category | Purpose in This Project |
|---|---|---|
| Python 3.12 | Language | Backend, agents and scripts |
| FastAPI | Web framework | REST API, dependency injection for auth and DB sessions, background tasks |
| Uvicorn | ASGI server | Runs the FastAPI app |
| Pydantic v2 / pydantic-settings | Validation and config | Request bodies, agent output schemas, settings from `backend/.env` |
| LangGraph | Agent orchestration | `StateGraph` with conditional edges and the revision loop |
| google-genai | LLM SDK | Calls Gemini with a JSON response schema |
| Gemini (`gemini-3.1-flash-lite` by default) | LLM | Shared analysis, reply drafting, LLM compliance review |
| SQLAlchemy 2 + psycopg 3 | ORM and driver | Models and the repository layer |
| Alembic | Migrations | Creates the five tables |
| PostgreSQL (Neon) | Database | Tickets, policies, agent runs; a separate Neon branch is used for tests |
| PyJWT + argon2-cffi | Auth | Owner password hash and HS256 tokens |
| slowapi | Rate limiting | 5/min on the contact form, 10/min on login, per client IP |
| httpx | HTTP client | Discord webhook posts |
| pytest | Testing | 262 tests with a scripted fake LLM |
| React 18 + TypeScript + Vite 5 | Dashboard | Owner single-page app |
| TanStack Query | Server state | Fetching, caching, polling and mutations |
| React Router 6 | Routing | Protected dashboard routes |
| Tailwind CSS + Radix UI + lucide-react | UI | shadcn-style components, dialogs, menus, icons |
| Recharts | Charts | Tickets-per-day, category and risk charts |
| sonner | Notifications | Toast messages |
| Bootstrap 5.3 (CDN) | Website UI | Layout and form styling for the TechNest site |
| Discord webhooks | Alerts | Owner notifications for important tickets |
| Render / Netlify | Hosting | Backend API / customer website |

LangGraph was chosen because the workflow has real branching (two spam exits, a compliance loop with a hard cap). Gemini's JSON-schema mode lets each agent return a validated Pydantic object instead of free text. Neon provides free hosted PostgreSQL with branches, which the tests use as an isolated database.

---

## 5. Complete Project Workflow

This section follows one realistic message through the code: *"My AeroBook 14 stopped working after 3 days. I want a refund or I will go to consumer court."*

**1. The customer submits the form.** [`contact-site/js/contact.js`](contact-site/js/contact.js) validates the fields with the same limits as the backend, then sends JSON to `POST /api/contact`. It waits up to 60 seconds, and after 4 seconds shows "Server waking up" because Render's free tier sleeps.

**2. The API validates and stores it.** `submit_contact()` in [`app/routers/contact.py`](backend/app/routers/contact.py) receives a `ContactSubmission` ([`app/schemas.py`](backend/app/schemas.py)). Pydantic checks the email format, the phone pattern, the category list and lengths (message 5–2000 characters). If the hidden `website` honeypot field is filled, the API returns success but stores nothing. Otherwise `ticket_repo.create_ticket()` inserts a row with `status = "received"` and a SHA-256 hash of the client IP. The response is `201 {"ok": true, ...}`.

**3. Processing starts in the background.** The route adds `run_ticket_workflow(ticket_id)` ([`app/workflow_trigger.py`](backend/app/workflow_trigger.py)) as a background task. It opens its own DB session and calls `process_ticket()` in [`workflow/runner.py`](backend/workflow/runner.py).

**4. The runner claims the ticket and builds state.** `claim_for_processing()` atomically changes `received` to `processing`, so two workers cannot take the same ticket. The runner loads the business policy (it fails with a clear error if none is saved) and calls `build_state()`. Here `redact()` replaces the customer's name, email and phone with `[CUSTOMER_NAME]`, `[CUSTOMER_EMAIL]`, `[CUSTOMER_PHONE]`, and any other email or phone with `[EMAIL]` / `[PHONE]`.

**5. The agents run.** `run_workflow()` invokes the LangGraph graph (details in [Section 6](#6-multi-agent-architecture)). For this message:
- The spam pre-check finds no spam signals.
- The shared analysis call returns `category: refund_request`, an intent, a summary, and risk values from the model.
- The risk booster rule `legal_threat` matches "consumer court", so urgency rises to 5, loss risk to `high`, and `escalate` to true. Code computes `priority_score = 5×12 + 20 + sentiment points + 10`.
- The ticket is risky, so the compliance LLM layer will be used.
- The responder writes a draft that acknowledges the issue and says the owner will follow up.
- Compliance runs the regex rules first. If the draft says "we will refund you", the `refund_commitment` blocker fires, the LLM layer is skipped, and the graph loops back to the responder with revision feedback.

**6. Results are stored.** Each agent writes an `agent_runs` row with its output, LLM call count, duration and status. At the end, `save_workflow_result()` copies the analysis, risk, draft and compliance fields onto the ticket and sets the final status: `awaiting_approval` if compliance passed, `needs_manual_reply` if the revision limit was hit or the message was spam, or `workflow_failed` on any error.

**7. Notification.** `maybe_alert()` in [`integrations/discord.py`](backend/integrations/discord.py) reloads the saved ticket. It posts a colour-coded embed if urgency ≥ 4, loss risk is high, or the status is `needs_manual_reply`. Spam never triggers an alert. This example (urgency 5, high risk) triggers one. Alert failures are logged and never undo the saved ticket.

**8. The dashboard shows it.** The Overview page refreshes `/api/stats` every 30 seconds. The Inbox lists tickets by `priority_score`, highest first. The ticket detail page polls every 3 seconds while the status is `received` or `processing`, then shows the four agent cards, the timeline and the draft.

**9. Human intervention.** The owner reads the draft, edits it, and saves it (`PATCH /api/tickets/{id}/draft` stores `final_reply`). Saving a reply on a `needs_manual_reply` ticket moves it to `awaiting_approval`. For `workflow_failed` or `needs_manual_reply` tickets the owner can press **Reprocess**.

**10. Where the current implementation ends.** The owner clicks **Approve and send**. The backend returns `501 Not implemented yet`, and the dashboard shows an info toast saying nothing was sent. The ticket stays in `awaiting_approval`. Gmail sending, the `approved_sending → sent / send_failed` transitions and the `send_attempts` log are Phase 7 work.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Site as TechNest site
    participant API as FastAPI
    participant DB as PostgreSQL
    participant WF as Runner + LangGraph
    participant Gemini
    participant Discord
    actor Owner
    participant Dash as Dashboard

    Customer->>Site: Fill contact form
    Site->>API: POST /api/contact
    API->>API: Pydantic validation, honeypot, rate limit
    API->>DB: INSERT ticket (status received)
    API-->>Site: 201 OK
    API->>WF: BackgroundTask run_ticket_workflow
    WF->>DB: claim (received to processing)
    WF->>WF: redact PII, spam pre-check
    WF->>Gemini: shared analysis (Agents 1 + 2)
    WF->>WF: risk boosters + priority score
    loop up to 3 drafts
        WF->>Gemini: responder draft
        WF->>WF: compliance rules
        opt risky ticket and rules passed
            WF->>Gemini: compliance LLM review
        end
    end
    WF->>DB: save fields + agent_runs + final status
    WF->>Discord: alert if urgent / high risk / manual
    Owner->>Dash: Log in, open inbox
    Dash->>API: GET /api/tickets, /api/tickets/{id}, /runs
    Owner->>Dash: Edit and save draft
    Dash->>API: PATCH /api/tickets/{id}/draft
    Owner->>Dash: Approve and send
    Dash->>API: POST /api/tickets/{id}/approve
    API-->>Dash: 501 Not implemented (Phase 7)
```

**Ticket status lifecycle.** Solid lines exist today. Dashed transitions are planned for Phase 7.

```mermaid
stateDiagram-v2
    [*] --> received: POST /api/contact
    received --> processing: claim_for_processing
    processing --> awaiting_approval: compliance passed
    processing --> needs_manual_reply: spam or revisions exhausted
    processing --> workflow_failed: LLM or config error
    needs_manual_reply --> awaiting_approval: owner saves a reply
    needs_manual_reply --> processing: Reprocess
    workflow_failed --> processing: Reprocess
    awaiting_approval --> approved_sending: approve (Phase 7)
    approved_sending --> sent: Gmail OK (Phase 7)
    approved_sending --> send_failed: Gmail error (Phase 7)
    send_failed --> approved_sending: retry (Phase 7)
```

---

## 6. Multi-Agent Architecture

### Agents

| Agent | Responsibility | Input | Processing | Output |
|---|---|---|---|---|
| **1. Understanding** ([`understanding.py`](backend/agents/understanding.py)) | Classify the message | Redacted subject and message, form category as a hint | Reads the `understanding` half of the shared analysis call; forces `category = spam` when `is_spam` is true | `UnderstandingResult`: category, intent, summary (≤ 40 words), key details, is_spam, language, confidence |
| **2. Risk** ([`risk.py`](backend/agents/risk.py)) | Score urgency and churn risk | Same shared analysis + redacted text | Reads the `risk` half of the shared call (no extra LLM call); keyword boosters can only raise scores; code computes `priority_score` | `RiskResult`: urgency 1–5, sentiment, loss_risk, reasons, escalate; plus `priority_score` 0–100 |
| **3. Responder** ([`responder.py`](backend/agents/responder.py)) | Draft a reply | Policy, tone guidelines, Agent 1/2 results, redacted message; on revisions also the previous draft and feedback | One Gemini call; model writes `{{customer_name}}`; code puts the real name back afterwards | `DraftResult`: draft_reply, policies_used, open_items |
| **4. Compliance** ([`compliance.py`](backend/agents/compliance.py)) | Check the draft, never rewrite it | Draft, policy, customer's own email/phone | Layer 1: regex rules always. Layer 2: Gemini review only if Layer 1 found no blockers **and** the ticket is risky | `ComplianceResult`: passed, violations, revision_feedback, layer (`rules` or `llm`) |

### Agents, routers and plain functions

- **Agents** are the four functions above. Each takes the shared state, does one job, writes its result to state and saves an `agent_runs` row.
- **The router** ([`workflow/router.py`](backend/workflow/router.py)) is plain Python and never calls the LLM. It holds the spam pre-check and the conditional-edge functions `route_after_precheck`, `route_after_understanding` and `route_after_compliance`.
- **Plain helper functions** do deterministic work: `redact()` / `restore()`, `apply_boosters()`, `compute_priority()`, `check_rules()`, `build_revision_feedback()`. Graph nodes such as `precheck`, `spam_stop`, `bump_revision`, `finish_pass` and `finish_manual` are small closures in `build_graph()`.

### LangGraph orchestration

```mermaid
flowchart TD
    S([START]) --> PRE{"precheck<br/>is_obvious_spam?<br/>(code only)"}
    PRE -- "spam: 0 LLM calls" --> E1([END<br/>needs_manual_reply])
    PRE -- analyse --> U["Agent 1: understanding<br/>shared analysis call (1 LLM call)"]
    U --> US{"is_spam?"}
    US -- spam --> SS["spam_stop<br/>log skipped agents"] --> E2([END<br/>needs_manual_reply])
    US -- continue --> R["Agent 2: risk<br/>reuses analysis + boosters<br/>(0 LLM calls)"]
    R --> RT["route<br/>label simple / risky"]
    RT --> RESP["Agent 3: responder<br/>(1 LLM call)"]
    RESP --> C["Agent 4: compliance<br/>rules always<br/>LLM if rules pass and risky"]
    C --> CC{"route_after_compliance"}
    CC -- pass --> FP["finish_pass"] --> E3([END<br/>awaiting_approval])
    CC -- "revise (revisions left)" --> BR["bump_revision"] --> RESP
    CC -- exhausted --> FM["finish_manual"] --> E4([END<br/>needs_manual_reply])
```

**Shared state.** `WorkflowState` ([`workflow/state.py`](backend/workflow/state.py)) is a `TypedDict` holding ticket fields, the redacted text, policy, each agent's result, `revision_count`, `max_revisions`, `route`, `llm_calls` and `status`. Agents communicate only through this state. `_agent_node()` in `graph.py` wraps each agent so it returns only the keys that changed, which is what LangGraph expects. The graph uses `recursion_limit = 40`.

**Routing conditions.**
- *Obvious spam* (`is_obvious_spam`): 3+ links, or 2+ phrases from `SPAM_PHRASES`, or 1 link plus 1 phrase.
- *Risky ticket* (`should_run_llm_check`): loss risk medium/high, or category `complaint` / `refund_request`. The `route` node stores this as a label, and `run_compliance` evaluates the same function itself. The label does not change graph edges.
- *After compliance*: pass if there are no blockers. Otherwise revise while `revision_count < max_revisions`, else exhausted. `max_revisions` comes from `MAX_REVISIONS` and is clamped to a hard maximum of 2 in `runner.py`.

**Risk assessment.** Boosters in `BOOSTER_RULES` match legal threats, chargeback/fraud, safety words (fire, swollen, smoke), strong churn language, cancellation and compensation demands. Each sets minimum urgency and loss risk and may force `escalate`. Priority is `urgency×12 + loss (0/10/20) + sentiment (0/0/5/10) + 10 if escalate`, capped at 100. The code comments call this a heuristic, not a validated prediction.

**Compliance checking.** Layer 1 ([`compliance_rules.py`](backend/agents/compliance_rules.py)) blocks guarantees, refund/replacement commitments, admissions of fault, legal/medical/safety advice, rude language, mentions of AI or internal rules, shared secrets, leftover placeholders, links/emails/phones not in the policy, amounts/percentages/time periods/dates not in the policy. Drafts over 150 words and emojis are warnings only. Only blockers fail a draft. The LLM's own `passed` value is ignored, and code decides pass/fail from the combined violations.

**Prompt management.** System prompts are Markdown files in [`backend/agents/prompts/`](backend/agents/prompts/): `analysis.md`, `responder.md`, `compliance.md`. Each tells the model to treat text inside `<customer_message>` tags as data. Code strips those tag names from customer text so a message cannot close the delimiter early.

**Fallback mechanisms.** Invalid JSON gets one repair retry with the validation error included in the prompt. HTTP 429 and 5xx get 3 retries with 1 s, 2 s, 4 s backoff. A 429 that persists raises `LLMQuotaError`. Any LLM or config error ends the ticket as `workflow_failed`, and the owner can press Reprocess later.

### LLM calls per ticket

Verified against `graph.py` and the assertions in [`tests/test_graph.py`](backend/tests/test_graph.py):

| Path | LLM calls |
|---|---|
| Obvious spam (pre-check) | **0** |
| Spam detected by Agent 1 | **1** |
| Simple ticket, draft passes first time | **2** (analysis + draft; compliance is rules only) |
| Risky ticket, draft passes first time | **3** (analysis + draft + compliance LLM) |
| Draft keeps failing Layer 1 rules, 2 revisions | **4** (LLM compliance is skipped when rules fail) |
| Risky ticket, LLM compliance fails every time, 2 revisions | **7** (worst case) |

These counts assume valid JSON. Each JSON repair retry adds one more counted call. Backoff retries for 429/5xx are not added to `llm_calls`, but they are added to the in-memory daily counter in `llm.py`.

**Quota optimisation in the code:** one shared call for Agents 1 and 2, a zero-cost spam pre-check, rules-before-LLM in compliance, LLM compliance only for risky tickets, a hard cap of 2 revisions, and `temperature = 0.2`.

---

## 7. Project Folder Structure

```text
intentgrid/
├── .env.example                 # Template for backend/.env (all backend variables)
├── backend/
│   ├── app/                     # FastAPI application layer
│   │   ├── main.py              # ★ App, middleware, CORS, error handlers, router registration
│   │   ├── config.py            # Settings loaded from backend/.env
│   │   ├── db.py                # SQLAlchemy engine, session, get_db()
│   │   ├── models.py            # ★ ORM models (5 tables)
│   │   ├── schemas.py           # API request/response schemas, ticket statuses
│   │   ├── auth.py              # argon2 password check, JWT create/verify
│   │   ├── security.py          # Rate limiter, API-key guard, error handlers
│   │   ├── logging_config.py    # Log formatter that hides emails and phones
│   │   ├── workflow_trigger.py  # Background-task entry point
│   │   └── routers/             # contact, auth, tickets, reprocess, stats, policies, discord, internal
│   ├── workflow/                # Orchestration
│   │   ├── graph.py             # ★ LangGraph StateGraph
│   │   ├── runner.py            # ★ process_ticket(): claim, redact, run, save, alert
│   │   ├── router.py            # Spam pre-check and conditional edges (no LLM)
│   │   ├── llm.py               # ★ The only Gemini client: retries, repair, counting
│   │   ├── state.py             # WorkflowState TypedDict
│   │   ├── schemas.py           # Agent output schemas
│   │   └── redact.py            # PII redaction and restore
│   ├── agents/
│   │   ├── analysis.py          # Shared analysis call for Agents 1 and 2
│   │   ├── understanding.py     # Agent 1
│   │   ├── risk.py              # Agent 2: boosters and priority
│   │   ├── responder.py         # Agent 3
│   │   ├── compliance.py        # Agent 4: two layers
│   │   ├── compliance_rules.py  # ★ Layer 1 regex rules
│   │   └── prompts/             # analysis.md, responder.md, compliance.md
│   ├── repositories/            # All database queries (tickets, workflow, agent_runs, policies, stats)
│   ├── integrations/discord.py  # Discord embeds and alert rules
│   ├── alembic/ + alembic.ini   # Migrations (one initial revision)
│   ├── data/                    # sample_policy.md, sample and injection message sets, last sample run
│   ├── scripts/                 # Seed policy, password hash, real-Gemini test runs, Discord tests
│   ├── tests/                   # pytest suite with fake LLM (llm_fakes.py)
│   ├── apply_phase5.py          # One-time Phase 5 patch script, already applied
│   └── requirements.txt
├── contact-site/                # Customer-facing TechNest website (static)
│   ├── index.html, products.html, about.html, contact.html
│   ├── css/style.css
│   └── js/                      # config.js (API URL), contact.js (form), products.js (catalogue)
├── dashboard/                   # Owner dashboard (React + Vite)
│   ├── .env.example             # VITE_API_BASE_URL
│   └── src/
│       ├── App.tsx              # Routes
│       ├── lib/                 # api.ts (fetch + JWT), auth.ts, types.ts, constants.ts
│       ├── hooks/               # useTickets, useTicketActions, useStats, useAppPolish
│       ├── pages/               # Login, Overview, Inbox, TicketDetail, Policies, Settings, Styleguide
│       └── components/          # agents/ cards, tickets/ editor and dialog, charts/, layout/, ui/
└── docs/security_checklist.md   # Step 8.1 secret-scan results
```

★ marks the files to read first to understand the core system.

---

## 8. Frontend and Backend

### Customer website (`contact-site/`)

Four static pages styled with Bootstrap 5 and a custom teal theme. `products.js` renders the 9-item catalogue from a fixed array, with category filters. The same products and prices appear in the sample policy. `contact.js` handles field validation on blur and on submit, a character counter, a busy state, a 60-second timeout and friendly messages for 422, 429 and network errors. The page also shows a privacy note explaining what is stored and that Gemini processes the redacted text.

### Owner dashboard (`dashboard/`)

| Page | Route | What it does |
|---|---|---|
| Login | `/login` | Password form; stores the JWT in `sessionStorage` |
| Overview | `/` | New / Pending / High risk / Resolved counts, tickets-per-day, category and risk charts, "Needs attention" list |
| Inbox | `/inbox` | Tabs (New, Pending, Resolved, All), search, category and risk filters, 20 per page, sorted by priority |
| Ticket detail | `/inbox/:id` | Customer card, draft editor, approve dialog, Reprocess button, four agent cards, workflow timeline |
| Policies | `/policies` | Edit business name, policy text and tone guidelines, with an unsaved-changes warning |
| Settings | `/settings` | Discord status and test alert, Gmail placeholder (disabled), logout |
| Styleguide | `/styleguide` | Public design-system preview page |

**State and API communication.** TanStack Query holds all server state. [`lib/api.ts`](dashboard/src/lib/api.ts) adds the `Authorization` header and turns errors into `ApiError`. On a 401 it clears the token and fires an `ig-unauthorized` event, which `RequireAuth` turns into a redirect to `/login`. Queries do not retry 4xx errors. Other features: a cold-start banner after 4 seconds of waiting, light/dark theme, `Ctrl+K` to focus search and `G` then `I` to open the inbox.

### Backend (`backend/`)

The backend is split into four layers:

1. **Routers** (`app/routers/`) handle HTTP, validation and auth.
2. **Workflow** (`workflow/`) and **agents** (`agents/`) hold the business logic.
3. **Repositories** (`repositories/`) hold every SQL query. Routers and agents never build queries themselves.
4. **Integrations** (`integrations/`) handle external notifications.

Every query takes a `business_id` that defaults to 1, which prepares the schema for multiple businesses. The workflow runs synchronously inside FastAPI's background-task thread pool after the HTTP response is sent.

---

## 9. Database Architecture

Defined in [`backend/app/models.py`](backend/app/models.py) and created by [`alembic/versions/5655bc7bafe1_create_initial_tables.py`](backend/alembic/versions/5655bc7bafe1_create_initial_tables.py).

| Table | Purpose | Important Fields | Relationships |
|---|---|---|---|
| `tickets` | One row per customer message plus all agent results | `id` PK, `business_id`, `customer_*`, `selected_category`, `subject`, `message`, `category`, `intent`, `summary`, `is_spam`, `urgency_score`, `sentiment`, `loss_risk`, `risk_reasons` (JSON), `priority_score`, `draft_reply`, `final_reply`, `compliance_status`, `compliance_violations` (JSON), `revision_count`, `status`, `send_error`, `sent_at`, `ip_hash` | Parent of `agent_runs` and `send_attempts` |
| `agent_runs` | Audit trail of every agent step, skip, failure and re-queue | `id` PK, `ticket_id` FK, `agent_name`, `attempt_no`, `output_json`, `llm_calls`, `duration_ms`, `status` (ok / failed / skipped / requeued), `error` | Many-to-one with `tickets` |
| `policies` | Business policy and tone guide used by the agents | `id` PK, `business_id`, `business_name`, `policy_text`, `tone_guidelines`, `updated_at` | None (linked logically by `business_id`) |
| `send_attempts` | Email send log for Phase 7 | `id` PK, `ticket_id` FK, `attempted_at`, `result`, `error_message` | Many-to-one with `tickets`. **Not used yet** |
| `oauth_tokens` | Encrypted Gmail refresh token for Phase 7 | `id` PK, `provider`, `refresh_token_encrypted`, `updated_at` | None. **Not used yet** |

```mermaid
erDiagram
    tickets ||--o{ agent_runs : "has"
    tickets ||--o{ send_attempts : "has (Phase 7)"

    tickets {
        int id PK
        int business_id
        datetime created_at
        string customer_name
        string customer_email
        string customer_phone
        string selected_category
        string subject
        text message
        string category
        text intent
        text summary
        bool is_spam
        int urgency_score
        string sentiment
        string loss_risk
        json risk_reasons
        float priority_score
        text draft_reply
        text final_reply
        string compliance_status
        json compliance_violations
        int revision_count
        string status
        text send_error
        datetime sent_at
        string ip_hash
    }
    agent_runs {
        int id PK
        int ticket_id FK
        int business_id
        string agent_name
        int attempt_no
        json output_json
        int llm_calls
        int duration_ms
        string status
        text error
        datetime created_at
    }
    send_attempts {
        int id PK
        int ticket_id FK
        datetime attempted_at
        string result
        text error_message
    }
    policies {
        int id PK
        int business_id
        string business_name
        text policy_text
        text tone_guidelines
        datetime updated_at
    }
    oauth_tokens {
        int id PK
        string provider
        text refresh_token_encrypted
        datetime updated_at
    }
```

**How records change.** `create_ticket()` inserts a ticket. `claim_for_processing()` updates its status with a conditional `UPDATE ... WHERE status IN (...)`. `save_workflow_result()` writes the agent fields, and only accepts a fixed whitelist of columns. `update_draft()` writes `final_reply`. `save_agent_run()` appends audit rows. `upsert_policy()` keeps one policy row per business. Indexes exist on `tickets.business_id`, `tickets.status`, `policies.business_id`, `agent_runs.ticket_id` and `send_attempts.ticket_id`. `business_id` is a plain integer with no `businesses` table and no foreign key.

---

## 10. API Documentation

Base URL locally: `http://localhost:8000`. FastAPI's interactive docs are available at `/docs`.

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/api/health` | Health check, returns `{"status":"ok"}` | Public |
| POST | `/api/contact` | Create a ticket and start the workflow (rate limit 5/min per IP) | Public |
| POST | `/api/auth/login` | Exchange the owner password for a JWT (rate limit 10/min) | Public |
| GET | `/api/tickets` | Paged inbox. Query: `status` (repeatable), `category`, `risk`, `q`, `limit` ≤ 100, `offset` | Bearer JWT |
| GET | `/api/tickets/{id}` | Full ticket | Bearer JWT |
| GET | `/api/tickets/{id}/runs` | Agent runs, oldest first | Bearer JWT |
| PATCH | `/api/tickets/{id}/draft` | Save the owner's reply (`409` if sent or sending) | Bearer JWT |
| POST | `/api/tickets/{id}/approve` | **Stub: always returns 501.** Phase 7 | Bearer JWT |
| POST | `/api/tickets/{id}/reprocess` | Re-run agents for `workflow_failed` / `needs_manual_reply` tickets (`202`, else `409`) | Bearer JWT |
| GET | `/api/stats` | Overview counts, 14-day series, category and risk breakdown, top 5 needing attention | Bearer JWT |
| GET | `/api/policies` | Current policy (`404` if none) | Bearer JWT |
| PUT | `/api/policies` | Create or replace the policy | Bearer JWT |
| GET | `/api/discord/status` | `{"configured": true/false}` | Bearer JWT |
| POST | `/api/discord/test` | Send a sample alert to Discord | Bearer JWT |
| POST | `/api/internal/reprocess-stuck?minutes=10` | Re-queue tickets stuck in `received` / `processing` with no recent agent activity | `X-API-Key` header (`INTERNAL_API_KEY`) |

**Example: submit a contact message**

```http
POST /api/contact
Content-Type: application/json

{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "phone": "+91 98765 43210",
  "category": "refund_request",
  "subject": "Laptop stopped working",
  "message": "My AeroBook 14 stopped working after 3 days. I want a refund.",
  "website": ""
}
```

```json
{ "ok": true, "message": "Thank you. We have received your message." }
```

**Example: log in and call an owner route**

```http
POST /api/auth/login
{ "password": "<owner password>" }

→ { "access_token": "<jwt>", "token_type": "bearer", "expires_in": 3600 }

GET /api/tickets?status=awaiting_approval&risk=high&limit=20
Authorization: Bearer <jwt>

→ { "items": [ { "id": 12, "subject": "...", "priority_score": 95.0, "status": "awaiting_approval", ... } ],
    "total": 1, "limit": 20, "offset": 0 }
```

Common error codes: `401` (missing or expired token), `422` (validation), `429` (rate limit, with `Retry-After: 60`), `503` (database unavailable, or login not configured on the server).

---

## 11. External Integrations

| Integration | Purpose | How it works | Status |
|---|---|---|---|
| **Google Gemini** | Analysis, drafting, LLM compliance | `google-genai` client in `workflow/llm.py`; JSON response schema = the Pydantic model; temperature 0.2; key from `GEMINI_API_KEY` | Working |
| **PostgreSQL (Neon)** | Main database and a separate test branch | SQLAlchemy engine with `pool_pre_ping` and `pool_recycle=300`; `postgresql://` URLs are rewritten to `postgresql+psycopg://` | Working |
| **Discord** | Owner alerts | `httpx` POST of one embed to `DISCORD_WEBHOOK_URL`, 10 s timeout. Red/orange/green by priority. Includes category, urgency, sentiment, loss risk, status, reason and (if `DASHBOARD_URL` is set) a link | Working. The link format is `/tickets/{id}`, which does not match the dashboard route `/inbox/:id` |
| **Gmail API** | Send approved replies | Not implemented. `google-api-python-client` and `google-auth-oauthlib` are installed, `oauth_tokens` / `send_attempts` tables exist, and `GOOGLE_*` placeholders are in `.env.example` | Pending (Phase 7) |
| **Render** | Backend hosting | The website calls `https://intentgrid.onrender.com`. `client_ip()` reads `X-Forwarded-For` for Render's proxy. Both frontends handle the free-tier cold start | Deployed. Config is not in the repo |
| **Netlify** | Customer website hosting | `https://techsnest.netlify.app` is in the configured CORS origins | Deployed. `netlify.toml` is empty |
| **Cron / scheduler** | Calls `/api/internal/reprocess-stuck` | Endpoint exists and is tested. No scheduler configuration is in the repo | Endpoint ready, scheduler not verifiable |

---

## 12. Installation and Local Setup

### Prerequisites

| Software | Version | Notes |
|---|---|---|
| Python | 3.12 (developed on 3.12.4) | Pinned packages in `requirements.txt` |
| Node.js + npm | Node 18+ (developed on v24) | Needed for Vite 5 |
| PostgreSQL | Neon project, or any PostgreSQL 14+ | Two databases or branches: main and test |
| Gemini API key | From Google AI Studio | Needed for the agents |
| Discord webhook | Optional | For alerts |
| Git | Any | |

### 1. Backend (run in `backend\`)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Create backend\.env from the root template, then fill in the values
Copy-Item ..\.env.example .env

# Generate OWNER_PASSWORD_HASH and JWT_SECRET, then paste both lines into backend\.env
python scripts\make_password_hash.py

# Create the tables in DATABASE_URL
alembic upgrade head

# Save the TechNest sample policy (the workflow fails without a policy)
python scripts\seed_policies.py

# Start the API
uvicorn app.main:app --reload --port 8000
```

> The backend reads **only** `backend\.env`. A `.env` in the project root is not loaded.

If PowerShell blocks `Activate.ps1`, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

### 2. Owner dashboard (run in `dashboard\`, new terminal)

```powershell
cd dashboard
Copy-Item .env.example .env     # VITE_API_BASE_URL=http://localhost:8000
npm install
npm run dev
```

### 3. Customer website (run in `contact-site\`, new terminal)

```powershell
cd contact-site
python -m http.server 5500
```

For local testing, change `API_BASE_URL` in `contact-site\js\config.js` to `http://localhost:8000`. Change it back before deploying.

### 4. CORS

Add every local origin you use to `ALLOWED_ORIGINS` in `backend\.env`, then restart Uvicorn:

```text
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5500,http://127.0.0.1:5500
```

### Local URLs

| Component | URL |
|---|---|
| Backend API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |
| Owner dashboard | http://localhost:5173 |
| Customer website | http://localhost:5500 |

### Verify the setup

1. Open http://localhost:8000/api/health. Expect `{"status":"ok"}`.
2. Log in at http://localhost:5173 with the password you hashed.
3. Open **Policies** and confirm the TechNest policy is loaded.
4. Submit the contact form at http://localhost:5500/contact.html. This makes real Gemini calls (2–3 for a normal message).
5. Open **Inbox**. The ticket moves from *Processing* to *Awaiting approval* or *Needs manual reply*, and the timeline shows each agent.
6. Optional: **Settings → Send test alert** posts to Discord.

### Run the tests (in `backend\`)

```powershell
python -m pytest
```

The tests need `TEST_DATABASE_URL` in `backend\.env`. It must point to a separate database or Neon branch, and the suite refuses to run if it equals `DATABASE_URL`. Tests use a fake LLM and disable Discord, so they make no external calls. Scripts in `backend\scripts\` such as `run_samples.py` and `run_injection_real.py` **do** call Gemini and use quota.

### Daily quick start

```powershell
# Terminal 1
cd backend; .\venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8000
# Terminal 2
cd dashboard; npm run dev
# Terminal 3 (only if testing the form locally)
cd contact-site; python -m http.server 5500
```

---

## 13. Environment Variables

### Backend (`backend/.env`, template in [`.env.example`](.env.example))

| Variable | Purpose | Required/Optional |
|---|---|---|
| `DATABASE_URL` | PostgreSQL URL, e.g. `postgresql://user:password@host/dbname?sslmode=require` | Required |
| `TEST_DATABASE_URL` | Separate database for pytest | Required for tests |
| `GEMINI_API_KEY` | Gemini key, e.g. `your-gemini-api-key` | Required for the workflow |
| `GEMINI_MODEL` | Model name, default `gemini-3.1-flash-lite` | Optional |
| `OWNER_PASSWORD_HASH` | argon2 hash from `make_password_hash.py`, in single quotes | Required for login |
| `JWT_SECRET` | Token signing secret, at least 32 characters | Required for login |
| `JWT_MINUTES` | Token lifetime in minutes, default 60 | Optional |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins, e.g. `http://localhost:5173` | Required for browsers |
| `MAX_REVISIONS` | Compliance revision limit, default 2, capped at 2 | Optional |
| `DISCORD_WEBHOOK_URL` | Discord webhook, e.g. `https://discord.com/api/webhooks/<id>/<token>` | Optional |
| `DASHBOARD_URL` | Public dashboard base URL for links in alerts | Optional |
| `INTERNAL_API_KEY` | Key for `/api/internal/reprocess-stuck` | Optional (endpoint is locked without it) |
| `ENVIRONMENT` | Read into settings, not used by app logic yet | Optional |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `TOKEN_ENCRYPTION_KEY`, `SENDER_EMAIL` | Gmail placeholders. **Not read by the code yet** | Phase 7 |

> `.env.example` lists `JWT_EXPIRE_MINUTES`, but `config.py` reads `JWT_MINUTES`. Use `JWT_MINUTES` to change the token lifetime.

### Dashboard (`dashboard/.env`)

| Variable | Purpose | Required/Optional |
|---|---|---|
| `VITE_API_BASE_URL` | Backend base URL without trailing slash, e.g. `http://localhost:8000` | Optional (defaults to `http://localhost:8000`) |

All `.env` files are git-ignored except the examples. Never commit real values.

---

## 14. Security and Reliability

**Authentication and authorization.** One owner account. The password is checked against an argon2 hash, and the server issues an HS256 JWT with `sub` and `exp` (default 60 minutes). `require_owner` protects every owner router in `main.py`, and if `JWT_SECRET` is shorter than 32 characters every owner route is locked. The internal recovery route uses a separate `X-API-Key` compared with `secrets.compare_digest`. The dashboard keeps the token in `sessionStorage` and logs out on any 401.

**Data privacy.**
- The customer's name, email and phone are redacted before any prompt is built.
- Other emails and phone numbers in the message are also masked.
- The draft is redacted again before the compliance LLM sees it.
- The real name is put back by code, not by the model.
- IP addresses are stored only as SHA-256 hashes.
- Logs scrub emails and phone numbers, Uvicorn's access log is turned off (it would log search text), and `httpx` logging is raised to WARNING so the Discord webhook URL never appears.
- The contact page tells users what is stored and that other message text is sent to Google.

**Input validation and prompt injection.** Pydantic limits every input field. Customer text is wrapped in delimiter tags, and code strips those tag names from customer text. Prompts tell the model to treat that text as data. Even if a model obeys an injected instruction, Layer 1 compliance rules block refund promises, foreign links and contacts, and unsupported amounts. Owner approval is still required. [`tests/test_injection.py`](backend/tests/test_injection.py) covers 8 injection cases from [`data/injection_messages.json`](backend/data/injection_messages.json). The dashboard renders all customer text as plain text through React's escaping.

**Abuse protection.** slowapi rate limits (5/min on contact, 10/min on login), a honeypot field, and the spam pre-check.

**Error handling.**
- Database `OperationalError` returns `503` with a friendly message.
- Unhandled exceptions return a generic `500` without a stack trace.
- Agents record their own failures in `agent_runs`.
- The runner never raises. It rolls back and marks the ticket `workflow_failed`.
- Discord functions catch every error and return `False`.

**Retries and quota.** Exponential backoff for Gemini 429/5xx, one JSON repair retry, a clear quota-exhausted message, the Reprocess button, and an in-memory daily request counter that is logged with every call.

**Database and processing resilience.** The engine uses `pool_pre_ping` and `pool_recycle=300` for Neon's idle connections. Atomic claiming prevents double processing. `reprocess-stuck` recovers tickets left in `processing` after a server restart, and skips tickets that still have recent agent activity.

**Deployment reliability.** Both frontends handle Render cold starts with long timeouts and "waking up" messages. A Step 8.1 secret scan is recorded in [`docs/security_checklist.md`](docs/security_checklist.md).

---

## 15. Project Development Roadmap

| Phase | Name | Status |
|---|---|---|
| 0 | Accounts and Environment Setup | ✅ Completed |
| 1 | Analysis and System Design | ✅ Completed |
| 2 | Backend Foundation and Database | ✅ Completed |
| 3 | Customer-Facing Business Website and Contact Form | ✅ Completed |
| 4 | Four-Agent LangGraph Workflow | ✅ Completed |
| 5 | Discord Alerts | ✅ Completed |
| 6 | Professional Owner Dashboard | ✅ Completed |
| 7 | Gmail API Integration and Email Sending | ⏳ Remaining |
| 8 | Hardening and Deployment | ✅ Completed |
| 9 | Testing and Evaluation | ⏳ Remaining |
| 10 | Documentation and Demonstration | ⏳ In progress |

### Phase checklist

- [x] Phase 0 — Accounts and Environment Setup
- [x] Phase 1 — Analysis and System Design
- [x] Phase 2 — Backend Foundation and Database
- [x] Phase 3 — Customer-Facing Business Website and Contact Form
- [x] Phase 4 — Four-Agent LangGraph Workflow
- [x] Phase 5 — Discord Alerts
- [x] Phase 6 — Professional Owner Dashboard
- [ ] Phase 7 — Gmail API Integration and Email Sending
  - [ ] Google Cloud configuration
  - [ ] OAuth authorization flow
  - [ ] Email sending functionality
  - [ ] Owner approval endpoint and status transitions
  - [ ] Duplicate email prevention
  - [ ] Email delivery status on dashboard
- [x] Phase 8 — Hardening and Deployment
- [ ] Phase 9 — Testing and Evaluation
  - [ ] Unit testing
  - [ ] Labelled evaluation dataset
  - [ ] Agent performance evaluation
  - [ ] Integration testing
  - [ ] Failure scenario testing
  - [ ] Security testing
  - [ ] Bug identification and resolution
- [ ] Phase 10 — Documentation and Demonstration
  - [x] README and setup guide
  - [ ] Architecture and agent diagrams
  - [ ] API and database documentation
  - [ ] Final project report
  - [ ] Demonstration script
  - [ ] Backup demonstration recording
  - [ ] Final presentation and handover

> This README includes architecture, agent, ER and API sections. Those Phase 10 items stay unchecked until they are reviewed and accepted as final project deliverables.

### Differences between the roadmap and the code

These come from reading the code and do not change the roadmap status above.

- **Phase 9 has already started in the code.** There are 262 pytest tests covering schemas, repositories, every agent, the graph paths, injection, auth, rate limits, the trigger and Discord. They use a fake LLM and an isolated test database. What is still missing is the labelled evaluation dataset and measured agent performance.
- **Phase 6 depends on Phase 7.** The "Approve and send" button and the `send_failed` / `sent` UI states exist, but the backend endpoint returns 501, so the Resolved count stays at 0.
- **Phase 8 deployment config is not in the repo.** There is no `render.yaml` or `Procfile`, `contact-site/netlify.toml` is empty, the dashboard has no hosting config or SPA redirect file, and no scheduler config calls `/api/internal/reprocess-stuck`.
- **Discord link mismatch.** Alerts link to `{DASHBOARD_URL}/tickets/{id}`, but the dashboard route is `/inbox/{id}`, so the link opens "Page not found".
- **Env name mismatch.** `.env.example` has `JWT_EXPIRE_MINUTES`; the code reads `JWT_MINUTES`.
- **Unused pieces.** `send_attempts`, `oauth_tokens`, `ticket_repo.set_status()` and the Google libraries are prepared for Phase 7 but unused. `schemas.py` defines `TicketPage` twice (harmless). `require_api_key`'s docstring still calls it temporary. `backend/apply_phase5.py` is a leftover one-time patch script.
- **Workflow-failed edits.** Saving a manual reply moves `needs_manual_reply` tickets to `awaiting_approval`, but `workflow_failed` tickets keep their status, so they cannot be approved without a successful Reprocess.

---

## 16. Current Limitations and Future Scope

### Current limitations

- Replies cannot be sent. Approval is a stub.
- The workflow runs in-process. A server restart during processing leaves tickets in `processing` until `reprocess-stuck` is called, and Gemini backoff sleeps block a worker thread.
- The daily Gemini counter is in memory. It resets on restart and only logs; it does not enforce a limit.
- Rate-limit counters are in memory, so they do not survive restarts or scale across instances.
- There is a single owner account and no roles.
- `/docs` and `/openapi.json` are public in production.
- Redaction covers names, emails and phone numbers only. Order numbers, addresses and other free text still reach Gemini.
- Risk and priority scores are rubric-based heuristics and have not been evaluated against labelled data.
- Keyword boosters and spam phrases are English-only.
- No ticket is ever deleted, and there is no data-retention policy.

### Remaining MVP tasks

1. **Phase 7:** Gmail OAuth, an encrypted refresh token in `oauth_tokens`, a real approve endpoint with `approved_sending → sent / send_failed`, `send_attempts` logging, duplicate-send protection, and delivery status in the dashboard.
2. **Phase 9:** a labelled evaluation set, accuracy and agreement metrics for each agent, end-to-end and failure-scenario tests, and a security review.
3. **Phase 10:** final report, demo script, backup recording and handover.
4. **Small fixes found during this review:** the Discord link path, the `JWT_MINUTES` name in `.env.example`, and committed deployment config.

### Long-term improvements

- Move the workflow to a real job queue (for example, a Redis-backed worker) with a scheduled stuck-ticket sweep.
- Store the LLM usage counter and rate-limit state in the database or Redis, and add a hard daily budget.
- Add more redaction (order IDs, addresses) and optional on-device PII detection.
- Learn from the owner's edits: compare `draft_reply` with `final_reply` to improve prompts.
- Add more input channels such as email, WhatsApp or chat, which would reuse the same `tickets` pipeline.

### Multi-business expansion

The schema and repositories already pass `business_id` everywhere (default 1). Supporting many businesses would need:

- a `businesses` table with foreign keys,
- per-business owner accounts and JWT claims,
- per-business policies, Discord webhooks and Gmail tokens,
- a way for each public form to identify its business,
- tenant isolation tests.

---

<sub>TechNest is a fictional shop created for this project. All names, prices and contact details in the demo data are invented.</sub>
