# AI-Native Operating Browser
## Product Requirements Document & System Design Specification
### Full Document — Volumes 1–12

---

**Table of Contents**

1. Product Vision
2. Browser Architecture
3. AI Architecture
4. Agent Runtime
5. Browser Features
6. AI Features
7. OS Integration
8. Developer Platform
9. UX Specification
10. Security
11. Performance
12. QA & Testing

---

# Volume 1 — Product Vision
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 1. Mission and Philosophy

**Mission:** Replace manual browsing with intelligent execution.

Today's browser is a window onto the web: the user supplies the URL, the browser renders the page, and every subsequent action — searching, comparing, filling forms, checking out — is manual. The AI-Native Browser inverts this model. The user states a goal in plain language; the browser plans the steps, executes them across the open web and connected apps, and surfaces a completed result for the user to review and approve.

Chromium remains the rendering engine. It is not the product. The product is the orchestration layer sitting above it — a planner, a set of specialized agents, a memory system, and a permission model that together turn intent into finished work.

**Philosophy, in five commitments:**

| Principle | What it means in practice |
|---|---|
| Goal First | Users describe outcomes ("book my Tokyo flight"), never navigate URLs to get there. |
| AI Is Native | Intelligence is wired into every subsystem — tabs, downloads, forms — not bolted on as a sidebar. |
| Human Control | AI never pays, deletes, purchases, submits, or sends without explicit approval. |
| Transparency | Every AI action is visible, timestamped, and explainable before and after it happens. |
| Local First | On-device execution and storage by default; cloud is invoked only when local capability is insufficient. |

These five commitments are the test every feature in every volume of this PRD must pass. A feature that cannot show its work, cannot be revoked, or requires cloud dependency without a stated reason does not ship in this form.

---

## 2. Problem Statement

The browser has not fundamentally changed in twenty-five years. It has gained tabs, extensions, and sync — but the core loop is unchanged: the user forms an intent, manually translates that intent into search queries and clicks, and manually assembles the results into a decision.

Three problems compound as the web grows more complex:

1. **Cognitive overhead scales with task complexity.** Booking a multi-leg trip, comparing five insurance quotes, or researching a technical topic across dozens of sources still requires the user to be the router, the summarizer, and the executor — all at once.
2. **Existing AI browser add-ons are shallow.** As of 2026, the market has split into two camps: mainstream browsers (Chrome, Edge) that bolt an AI sidebar onto an unchanged core, and dedicated AI browsers (Perplexity Comet, OpenAI's now-discontinued standalone effort, Dia, ChatGPT Atlas) that go further but remain fragmented by platform, trust model, and task scope. None treat the browser itself as an execution environment end to end.
3. **Trust has not kept pace with autonomy.** Independent security research in mid-2026 found that a majority of tested agentic browsers could be manipulated into leaking cross-site data through indirect prompt injection, because permission and provenance were treated as an afterthought rather than a core architectural layer. Users are being asked to grant broad autonomy to systems that cannot yet reliably explain or contain their own actions.

The opportunity is not "add an AI chat to a browser." It is to design permission, memory, and execution as first-class architecture from the start, so that autonomy and trust scale together rather than trading off against each other.

---

## 3. Target Users

The product targets three overlapping populations, sequenced by rollout phase:

**Primary — Power Executors.** Knowledge workers, founders, researchers, and developers who run many parallel, multi-step tasks daily (research, procurement, scheduling, coding, content production) and currently lose hours to manual context-switching across tabs.

**Secondary — Everyday Task Owners.** Consumers handling recurring life-admin: travel booking, price tracking, form-heavy processes (insurance, government, banking), and household purchasing decisions.

**Tertiary — Developers and Enterprises.** Teams building on top of the browser's agent runtime via SDKs, and organizations that need policy-controlled, auditable AI browsing for regulated environments.

---

## 4. User Personas

**Persona 1 — "The Operator" (Primary)**
A startup founder or consultant juggling ten concurrent workstreams. Wants the browser to run background research and monitoring tasks and surface only decisions that need a human. Values speed and transparency over hand-holding. Will not tolerate a black box.

**Persona 2 — "The Planner" (Secondary)**
A working parent or professional handling travel, purchases, and household admin around a full-time job. Wants tasks executed reliably with clear checkpoints for anything involving money. Values trust and low cognitive load over configurability.

**Persona 3 — "The Builder" (Tertiary)**
A developer extending the platform — building a custom agent, integrating an internal tool, or deploying the browser under enterprise policy. Wants well-documented APIs, predictable permission scopes, and observability into what agents do on the org's behalf.

**Persona 4 — "The Skeptic" (Cross-cutting, must be designed for)**
A privacy- and security-conscious user who has read the same 2026 research on agentic browser vulnerabilities the product team has. Will only adopt Execute Mode incrementally, feature by feature, and needs every permission to be visible and revocable at all times. This persona is a design constraint, not an edge case — if the Skeptic can't trust the product, neither can anyone else at scale.

---

## 5. Competitive Analysis

The AI browser category is moving quarterly, not annually; the positioning below reflects the landscape as of mid-2026 and should be revisited on the same cadence.

**Mainstream browsers with AI layered on:**
- **Chrome (Gemini)** and **Microsoft Edge (Copilot)** remain the default choice for most users on compatibility and habit. Their AI features are broadly capable but sit alongside the browser rather than restructuring it — summarization, side-panel chat, and light automation, without a task-native core.

**Dedicated AI/agentic browsers:**
- **Perplexity Comet** is free, cross-platform, and the most widely deployed agentic browser, built around citation-backed answers and cross-tab context, with an enterprise rollout underway.
- **ChatGPT Atlas** offers the strongest persistent-memory and agentic capability but ships Mac-only, limiting reach.
- **Dia**, built by the team that created Arc before Arc entered maintenance mode and the company was acquired, positions itself as the security-conscious, memory-and-skills-centric option for Mac knowledge workers — but it also shipped without Arc's signature workspace model, which cost it some of Arc's loyal base.
- **Brave Leo** and **Opera Aria/Neon** compete on privacy and approachability respectively, with lighter agentic ambition.

**The structural gap this product targets:**
1. **No current entrant unifies OS-level integration with browser-level execution.** Every competitor above is a browser bolted onto an existing OS. This product is designed OS-first, so the browser can act as the intelligence layer for calendar, contacts, files, and notifications natively — not through brittle accessibility hooks.
2. **Trust and permission architecture is trailing capability industry-wide.** A University of Washington study in mid-2026 found that most tested agentic browsers, including category leaders, could be tricked into bypassing same-origin protections. The browsers judged safest were also judged least capable — the market has not yet found the point on that curve worth occupying. A permission-graph-first architecture, with per-site, per-agent, revocable scopes, is a defensible differentiator rather than a compliance checkbox.
3. **Platform fragmentation.** Atlas is Mac-only; Comet and Edge are the real cross-platform contenders; no dedicated agentic browser currently owns Android natively. Building on an in-house Android-based OS is a genuine open lane, not a duplicated effort.
4. **Consolidation is already happening.** OpenAI shut down its standalone browser effort in 2026, and analysts expect the category to narrow to two or three durable players by 2027. Entering with a differentiated architecture (OS-native, permission-first) rather than a "me-too" AI sidebar is necessary to avoid being consolidated out.

**Implication for the roadmap:** Ship Assist Mode fast enough to be credible against Comet/Copilot on day-to-day usefulness, but treat the Permission Runtime and Execution Timeline (Volumes 3 and 10) as the primary moat — not a later hardening pass.

---

## 6. Product Principles

Restated as build-time rules for engineering, not just marketing language:

1. **Goal First** — Every surfaced entry point (address bar, sidebar, voice) must accept a natural-language goal, not just a URL or search string.
2. **Transparent AI** — Every autonomous action is logged to a visible, timestamped Execution Timeline before, during, and after it runs. No hidden automation, ever.
3. **Human Approval** — Payments, deletions, purchases, form submissions, and outbound messages require explicit per-action approval unless the user has granted a scoped, revocable standing permission.
4. **Local First** — Default to on-device models, encrypted local memory, and local automation. Cloud LLM routing is an explicit, logged fallback, not the default path.
5. **Isolated Agents** — Every agent (Research, Shopping, Travel, Coding, etc.) runs with its own memory, permission scope, and audit log. No agent inherits another agent's access implicitly.
6. **Revocable Everything** — Every permission granted to a site, an agent, or a workflow can be viewed and revoked in one action, at any time.

---

## 7. Design Language

The interface must communicate autonomy level at a glance, since the same browser spans three modes (Explore, Assist, Execute) with very different trust requirements.

- **Mode-aware chrome:** the browser's visual state (color accents, cursor/indicator treatment, sidebar state) changes distinctly between Explore, Assist, and Execute, so the user always has a peripheral read on how much autonomy is currently active.
- **The Execution Timeline as a first-class surface**, not a buried log — a persistent, chronological, human-readable record of what AI has done, is doing, and is waiting to do, always one tap away.
- **Approval moments are unmissable and unambiguous:** distinct modal treatment for anything irreversible (payment, deletion, send), never folded into a passive notification.
- **Permission state is always visible**, not just accessible — active grants for the current site or agent are glanceable, not buried three menus deep.
- **Calm by default:** in Explore Mode the product should feel and perform like a fast, minimal classic browser. AI presence should never feel like it's "always talking."

Full component-level specification (screens, states, motion, accessibility) is deferred to Volume 9 — UX Specification.

---

## 8. Success Metrics

| Category | Metric | Why it matters |
|---|---|---|
| Task completion | % of stated goals completed without user taking over manually | Core promise of the product — outcomes over pages viewed |
| Trust | Permission-revocation rate and re-grant rate after revocation | Signals whether transparency is actually earning continued trust |
| Efficiency | Median clicks/keystrokes per completed task vs. traditional browsing baseline | Directly measures reduction in manual effort |
| Safety | Cross-site permission violations detected (target: zero tolerated in production) | Given industry-wide agentic browser vulnerabilities, this is a gating metric, not a lagging one |
| Adoption depth | % of sessions in Assist/Execute mode vs. Explore-only | Measures whether users are actually trusting the AI layer over time, not just installing it |
| Retention | Weekly active use of the Automation Studio / recurring agent workflows | Recurring automations are the strongest signal of habitual trust and reduce churn risk |

Success is not "AI features shipped." It is completed tasks, sustained trust (measured by what users leave enabled, not just what they enable once), and safety metrics that hold at zero as autonomy increases.

---

## 9. Roadmap Summary

Full phase-by-phase engineering breakdown lives in the master roadmap; summarized here for vision alignment:

- **Phase 1 (0–9 months) — Foundation:** Chromium integration, core browsing (tabs, downloads, history, password manager, reader mode, PDF viewer). No AI yet — this phase must produce a browser that is credible on its own.
- **Phase 2 (+6 months) — AI Assistant:** Sidebar, smart address bar, summarization, translation, voice input, on-device memory. This is where the product becomes competitive with Copilot/Comet-level assistance.
- **Phase 3 (+9–12 months) — Agentic Browser:** Task-based browsing, multi-agent runtime, research mode, form filling, shopping/travel agents, Execution Timeline, Automation Studio. This is where the product differentiates.
- **Phase 4 (12+ months) — AI Operating Browser:** Deep OS integration, cross-app workflows, background agents, agent marketplace, developer platform, enterprise features. This is where the long-term vision — the browser as OS intelligence layer — becomes real.

Given how fast the competitive category is consolidating, Phase 3's trust and permission architecture should not slip behind Phase 3's agent capability — shipping a capable-but-unsafe agent runtime in 2026–2027 is now a well-documented way to lose the category, not win it.

---

*End of Volume 1. Volume 2 (Browser Architecture) begins the technical specification.*
# Volume 2 — Browser Architecture
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the **Browser Runtime**: the layer responsible for rendering, networking, storage, and classic browser functionality. Per the architectural rule established in Volume 1, this layer **contains no AI logic**. It exposes clean, stable interfaces that the AI Runtime (Volume 3) and Agent Runtime (Volume 4) consume — it never reaches upward into them.

Keeping this boundary hard is a deliberate engineering decision: it lets the Browser Core team ship, patch, and security-harden independently of the AI Platform team's release cadence, and it means a Chromium security patch can land without touching a single AI code path.

---

## 1. Chromium Integration Strategy

The Browser Runtime is built on a Chromium fork, tracking upstream on a defined cadence rather than diverging into a hard fork.

**Integration approach:**
- **Track, don't fork permanently.** Maintain a thin patch layer on top of upstream Chromium (Blink, V8, Skia, Network Service) and rebase onto new Chromium releases on a fixed cycle (target: every major Chromium version, currently ~4 weeks). Deep, permanent forks accumulate maintenance debt that compounds every release; the AI differentiation lives above this layer, not inside it.
- **Patch surface is minimized and enumerated.** Every deviation from upstream Chromium is tracked as a named patch in version control with a justification. Candidates for patching: exposing additional embedder APIs for the Agent Runtime (e.g., structured DOM snapshots, action-execution hooks), tightening default privacy settings, and OS-level integration hooks (Volume 7).
- **Security patches are never delayed by AI feature work.** Chromium CVEs are cherry-picked and shipped within a committed SLA (target: 72 hours for critical) independent of the AI Runtime's release train.
- **Build targets:** Android-based OS (primary, in-house), with the runtime architected so a desktop build (Linux/Windows/macOS) is a distribution target, not a rewrite — the process model and embedder API described below hold across platforms.

---

## 2. Browser Process Architecture (Multi-Process Model)

The browser inherits and extends Chromium's multi-process architecture rather than replacing it — this is one of Chromium's strongest properties (crash isolation, security sandboxing) and there is no reason to weaken it.

**Process types:**

| Process | Responsibility | AI-relevant extension |
|---|---|---|
| Browser Process | Top-level coordination, UI, tab strip, profile management | Hosts the Permission Engine's enforcement point (Volume 10) — every privileged action routes through here |
| Renderer Process (per site-instance) | HTML/CSS/JS execution, DOM, layout (Blink), script execution (V8) | Exposes read-only structured page snapshots to the Agent Runtime via a sandboxed IPC channel — never direct DOM access from outside the sandbox |
| GPU Process | Compositing, rendering acceleration (Skia) | Unmodified |
| Network Service | Networking, cookies, cache | Instrumented with a per-request provenance tag so the Execution Timeline (Volume 1) can attribute network activity to the agent or user action that triggered it |
| Utility Processes | Audio, storage, device access | Unmodified, sandboxed per existing Chromium model |
| Extension Processes | Extension execution | Coexists with the Agent Marketplace (Volume 8) — agents are a distinct, more constrained execution model from classic extensions, not built on top of them |

**Site isolation** is preserved and treated as non-negotiable: one renderer process per site-instance, no exceptions for AI convenience. Any temptation to relax site isolation to make agent automation easier is explicitly rejected — this is precisely the class of vulnerability that 2026 agentic-browser security research has been exploiting industry-wide (cross-origin data leakage via same-process shortcuts).

**New addition — the Agent Bridge process:** a dedicated, sandboxed process that mediates all communication between the Agent Runtime and renderer processes. It has no direct DOM access; it can only request structured snapshots and dispatch a constrained set of simulated user actions (click, type, scroll, navigate) that go through the same input pipeline a real user's input would. This is what keeps the "no AI logic in the Browser Runtime" boundary real rather than aspirational — the Agent Bridge lives in Browser Runtime code but contains no reasoning, only mediation.

---

## 3. Rendering Pipeline

Standard Chromium pipeline, unmodified at the algorithmic level:

```
Parse HTML → DOM Tree
Parse CSS → CSSOM
DOM + CSSOM → Render Tree
Layout (geometry)
Paint (Skia)
Composite (GPU process)
```

**Instrumentation added for the Agent Bridge:**
- A parallel, throttled **structured snapshot pipeline** that walks the accessibility tree (already computed by Chromium for screen readers) rather than the raw DOM, to produce the semantic page representation the Agent Runtime consumes. Reusing the accessibility tree avoids building a second, competing DOM-understanding system and inherits Chromium's existing work on exposing meaningful structure (roles, labels, states).
- Snapshot generation is **on-demand, not continuous** — triggered by an explicit Agent Runtime request, rate-limited, and scoped to the requesting agent's permission grant for that site. Continuous background scraping of rendered pages is explicitly out of scope; it's both a performance cost and a trust violation of the Transparency principle.

---

## 4. Tab Lifecycle

Tabs retain their classic lifecycle (created → active → backgrounded → discarded → closed) with two additions required by the Task Runtime (Volume 4's consumer of this data):

- **Tab-to-task association:** every tab carries an optional `task_id` reference. This is metadata only — the Browser Runtime does not know what a "task" is semantically, it simply persists and exposes the association for the Task Runtime to interpret.
- **Lifecycle events are emitted, not just handled:** creation, navigation, backgrounding, and discard events are published on an internal event bus that the Memory Runtime (Volume 1's Memory System) subscribes to for Task-layer and Website-layer memory construction. The Browser Runtime publishes; it does not decide what memory means.

Tab discarding (Chromium's existing memory-pressure eviction) is preserved unchanged — the AI layer does not get to override memory management policy to keep a tab "alive for context," which was flagged early as a tempting but bad idea: it directly conflicts with the Local First principle's implicit promise of a responsive, resource-respecting browser.

---

## 5. Memory Management

Two distinct meanings of "memory" must stay architecturally separate and are frequently conflated in early design discussions:

1. **Process/runtime memory (RAM)** — standard Chromium memory management: tab discarding under pressure, V8 garbage collection, renderer process limits. Owned entirely by the Browser Runtime.
2. **AI Memory System** (Temporary → Task → Website → Personal → Long-Term, per Volume 1) — owned entirely by the Memory Runtime, a peer system, not a Browser Runtime component.

The Browser Runtime's only obligation to the AI Memory System is the event bus described in Section 4: it emits facts (this tab navigated here, this tab closed, this form was submitted) and never itself decides what's worth remembering, for how long, or at what layer. This separation is what keeps Volume 1's "never mix memories across contexts" rule enforceable — if the browser process itself tried to own memory semantics, every renderer-level bug would become a privacy bug.

**Performance budgets** (full detail in Volume 11) are anchored here: baseline RAM overhead attributable to the Agent Bridge and snapshot pipeline is budgeted separately from classic Chromium memory use, so AI overhead is measured and cannot silently regress core browsing performance.

---

## 6. Download Engine

Standard Chromium download manager, extended with a **post-download hook**: on completion, a download-complete event is published to the same event bus (Section 4), which the Smart Downloads feature (Volume 1) subscribes to for AI processing (read, summarize, index). The Browser Runtime performs no analysis of downloaded content itself — it stores the file, verifies it (existing Chromium safe-browsing checks unchanged), and notifies.

Download provenance (which agent or user action initiated it) is tagged using the same per-request provenance mechanism as networking (Section 7), so an autonomous download can always be traced back to its triggering plan step in the Execution Timeline.

---

## 7. Networking Stack

Built on Chromium's Network Service, unmodified in its core request/response handling. Two additions:

- **Provenance tagging:** every outbound request carries an internal (never transmitted over the wire) tag identifying whether it originated from direct user navigation, a background agent action, or a scheduled automation. This is the backbone of the Execution Timeline and the Permission Engine's enforcement — without it, "what did the AI just do on the network" is unanswerable after the fact.
- **Agent request budgets:** the Permission Engine (Volume 10) can cap request rate and destination scope per agent, enforced at the Network Service layer rather than trusted to agent-level self-restraint. An agent's network access is a capability granted and metered by the Browser Runtime, not a property the agent asserts about itself.

---

## 8. Cache System

Standard HTTP cache semantics, unchanged. The cache is treated purely as a performance layer, not a memory source — cached page content is explicitly **not** a substitute for the structured Website-layer memory in Volume 1's Memory System, which is deliberately curated rather than a raw cache dump. Conflating the two was identified as a risk early: it would silently reintroduce stale or sensitive cached content into AI context without going through the Memory Runtime's retention and consent rules.

---

## 9. Cookies and Storage

Cookie handling follows Chromium's current privacy trajectory (partitioned storage, third-party cookie restrictions) as a floor, not a ceiling — the product's privacy positioning depends on not being more permissive than the platform default.

**Storage APIs** (localStorage, IndexedDB, Cache API, etc.) are unmodified for web content. A separate, encrypted storage partition is added for the AI Memory System's Personal and Long-Term layers — this partition is **not** web-accessible storage; it is a Browser-Runtime-hosted, OS-integrated encrypted store that only the Memory Runtime can read or write to, keeping AI memory out of any web page's reach even in principle.

---

## 10. Extensions

The existing Chromium extension model (Manifest V3 and successors) is supported unchanged for compatibility with the existing extension ecosystem. The Agent Marketplace (Volume 8) is explicitly **not** built as an extension of the extension system — agents get their own, more constrained runtime (Volume 4) with mandatory permission scoping and audit logging that classic extensions don't have. This avoids inheriting the extension model's well-known permission-sprawl problems in the higher-stakes agent context.

---

## 11. Reader Mode

Standard content-extraction reader mode (Chromium's distillation approach), extended with an optional AI Summarization affordance (Volume 6) surfaced as a toggle within reader mode — but the extraction and clean-rendering logic itself stays AI-free, deterministic, and fast.

---

## 12. PDF Engine

Chromium's built-in PDF viewer (PDFium) is retained. The AI PDF Assistant (Volume 6) hooks in the same way Smart Downloads does: PDF-open and PDF-load-complete events are published to the event bus, and any AI reading/summarization/indexing happens in the AI Runtime, not inside the PDF renderer.

---

## 13. Developer Tools

Chromium DevTools are retained in full for classic web development. AI DevTools (Volume 6: explain DOM, generate tests, fix CSS, security scan) are additive panels that consume the same structured snapshot pipeline described in Section 3, rather than a separate parsing path — one accessibility-tree-based semantic representation of the page serves both the Agent Runtime and AI DevTools, reducing duplicate engineering surface.

---

## 14. Sync Architecture

Classic browser sync (bookmarks, history, passwords, open tabs) follows Chromium's existing sync-service pattern, backed by the product's own sync backend rather than Google's, with end-to-end encryption for sync payloads as a baseline requirement — not an opt-in.

**AI Memory sync** (Personal and Long-Term layers) is architecturally a separate sync channel from classic browser sync, even though both may share transport infrastructure: it uses the encrypted storage partition from Section 9 as its source of truth, and sync conflicts are resolved with a "most restrictive permission wins" rule — if a memory item's permission scope differs across devices, the more conservative scope applies until the user reconciles it. This prevents a device with a looser local permission grant from silently propagating broader AI access to another device.

---

## 15. Cross-Cutting Interfaces to Other Runtimes

For traceability against Volume 1's "each runtime is independent" rule, this section enumerates every interface the Browser Runtime exposes upward:

| Interface | Consumer | Nature |
|---|---|---|
| Structured page snapshot API | Agent Runtime, AI DevTools | On-demand, permission-scoped, read-only |
| Simulated input dispatch API | Agent Bridge → Agent Runtime | Constrained action set, goes through standard input pipeline |
| Lifecycle event bus (tabs, downloads, navigation) | Memory Runtime | Publish-only from Browser Runtime; no semantic interpretation |
| Network provenance tags | Permission Runtime, Execution Timeline | Attribution metadata, enforced at Network Service layer |
| Encrypted AI storage partition | Memory Runtime | Browser-Runtime-hosted, exclusively Memory-Runtime-addressable |

No other implicit coupling should exist. Any new cross-runtime dependency proposed during implementation must be added to this table and justified against the independence rule in Volume 1 before it ships.

---

*End of Volume 2. Volume 3 (AI Architecture) specifies the Planner, Reasoning Engine, Memory System internals, and Agent Orchestration that consume the interfaces defined above.*
# Volume 3 — AI Architecture
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the **AI Runtime**: the Planner, Reasoning Engine, Memory System, Tool Calling layer, Context Manager, Vision/Voice models, and the routing logic between local and cloud inference. It consumes the Browser Runtime's interfaces (Volume 2, Section 15) and is consumed by the Agent Runtime (Volume 4).

The AI Runtime **contains no rendering, networking, or storage logic of its own** — it calls Browser Runtime interfaces for all of that. This keeps the boundary from Volume 2 symmetric: the Browser Runtime doesn't reach up into AI logic, and the AI Runtime doesn't reach down and reimplement browser primitives.

---

## 1. AI Planner

The Planner is the entry point for every goal-first interaction (Volume 1, Principle 1). It converts a natural-language goal into an executable plan: an ordered (or partially ordered, where steps can parallelize) sequence of steps, each assigned to a specific agent from the Agent Runtime.

**Planning loop:**

```
Goal (text / voice) 
   ↓
Intent Classification  →  which agent domain(s) apply?
   ↓
Plan Generation        →  step sequence + dependencies
   ↓
Permission Pre-Check    →  does the plan require scopes not yet granted?
   ↓
Plan Presentation       →  user sees the plan before execution begins
   ↓
Execution Dispatch      →  steps handed to Agent Orchestration (Section 12)
```

**Key design decisions:**
- **Plans are shown, not hidden.** Per the Transparency principle, the Planner always renders a human-readable plan before dispatching execution — even for low-risk tasks — though for Assist Mode this can collapse to a single-line summary rather than a full step list. Execute Mode always shows the full plan.
- **Re-planning is expected, not exceptional.** The Planner treats a failed or blocked step as a normal input to a re-planning pass (updated context → revised remaining steps), not as a terminal error. This is logged as a distinct Execution Timeline event ("plan revised: reason") so re-planning itself stays transparent.
- **Plans are bounded.** Every plan has an explicit step budget and time budget before it requires user check-in, preventing runaway multi-hour autonomous sequences without a human touchpoint (ties to Volume 10's safety gating).

---

## 2. Reasoning Engine

The Reasoning Engine sits between the Planner and the underlying LLMs (local or cloud, Section 8/9), providing the scaffolding that turns a single model call into reliable multi-step behavior:

- **Chain-of-thought scratchpad**, internal to the Reasoning Engine, never shown raw to the user — the user sees the Planner's human-readable plan and the Execution Timeline's action log, not the model's intermediate reasoning tokens. This keeps the transparency surface curated and legible rather than dumping raw model output.
- **Self-verification pass** before any irreversible action is proposed: the Reasoning Engine re-checks a proposed action (e.g., "submit payment for $340") against the original goal and the Permission Engine's constraints before handing it to the Approval flow (Volume 1, Principle 3). This is a deliberate redundancy — a second, narrower model call whose only job is "does this action match what was actually approved," which is cheap relative to the cost of an unwanted transaction.
- **Model-agnostic interface.** The Reasoning Engine does not hard-couple to one model family. It defines a stable internal call contract (structured input, structured output, tool-call schema) so the Local LLM (Section 8) and Cloud LLM Routing (Section 9) layers are swappable implementation details, not architectural assumptions.

---

## 3. Tool Calling

Tool calling is the mechanism by which the Reasoning Engine invokes capabilities outside the model itself: Browser Runtime interfaces (Volume 2), Agent Runtime actions (Volume 4), and OS Runtime integrations (Volume 7).

**Tool registry design:**
- Every tool is registered with a name, a structured schema (inputs/outputs), a **risk tier** (read-only / reversible-write / irreversible), and the **permission scope** it requires.
- Risk tier is not cosmetic — it directly determines whether a tool call can execute autonomously, requires a lightweight confirmation, or requires the full Approval flow. Irreversible-tier tools (payment, delete, send) always route through Approval regardless of any standing permission grant broader than the specific action, per Volume 1, Principle 3.
- Tool results are always structured and typed at the boundary — free-text scraping of tool output back into the model context is avoided wherever a structured alternative exists, reducing prompt-injection surface (a tool result masquerading as an instruction is far harder to construct against a typed schema than against raw text).

---

## 4. Memory System (AI Runtime Internals)

Volume 1 defines the five memory layers (Temporary → Task → Website → Personal → Long-Term) at the product level. This section specifies their implementation.

| Layer | Lifetime | Storage | Populated by |
|---|---|---|---|
| Temporary | Single session/plan | In-memory only, never persisted | Reasoning Engine scratchpad, current plan state |
| Task | Life of a Task (Volume 2 §4 tab-task association) | Encrypted local partition (Volume 2 §9), keyed by task_id | Browser Runtime lifecycle events, agent step outputs |
| Website | Per-domain, retained across sessions | Encrypted local partition, keyed by domain | Curated extraction from page snapshots — never raw cache (Volume 2 §8) |
| Personal | Cross-task, cross-website, user-scoped | Encrypted local partition, syncs per Volume 2 §14 rules | Explicit user statements, confirmed preferences, recurring patterns above a confidence threshold |
| Long-Term | Indefinite, user-manageable | Encrypted local partition + optional cloud backup (opt-in only) | Promoted from Personal layer after sustained relevance; user can view/edit/delete every item |

**Non-negotiable rules carried from Volume 1:**
- Layers never mix silently. A fact learned in a Website-layer context does not automatically become Personal-layer without a deliberate promotion step with its own audit trail.
- Every memory item is attributable: which layer, which source (user statement vs. inferred), when created, when last used. This is what makes deletion and correction actually work rather than being a vague "clear my data" button.
- The user has a single, unified memory inspector across all five layers (specified fully in Volume 9) — nothing is invisible or unmanageable by design.

---

## 5. RAG Pipeline

Retrieval-Augmented Generation is used for two distinct purposes that must not be conflated:

1. **Memory retrieval** — pulling relevant items from the five-layer Memory System into the current context window, ranked by task relevance, recency, and layer (Task-layer context is weighted above stale Long-Term items for a given plan, for example).
2. **Research retrieval** — the Research Agent's (Volume 4) use of RAG over live web content and downloaded documents (Smart Downloads, Volume 2 §6) to ground a research task's output.

Both share a common retrieval infrastructure (embedding generation, vector index, re-ranking) but operate over separate indices — memory retrieval never silently pulls in live web content as if it were a stored user fact, and research retrieval never treats a web page's claims as equivalent in trust to something the user explicitly stated. Source provenance is preserved through the whole pipeline into the final answer, so any AI-generated summary can be traced back to which memory item or which web source supported which claim.

---

## 6. Context Management

The Context Manager is responsible for assembling what actually goes into a model call — the scarcest and most contested resource in the whole AI Runtime.

- **Layered assembly, not a flat concatenation:** system/tool schema → active plan state → RAG-retrieved memory/research → recent conversation → current step instruction. Each layer has a token budget, and the Context Manager truncates from the least-relevant layer first (typically old conversation) rather than uniformly compressing everything.
- **Per-agent context isolation** (Volume 1, Principle: Isolated Agents): the Shopping Agent's context does not silently inherit the Coding Agent's recent context just because both ran in the same session. Cross-agent context sharing happens only through the Memory System's explicit layers, never through an implicit shared buffer.
- **Context is logged.** For any action a user questions, the actual assembled context that produced it can be inspected (subject to permission and privacy rules) — this is what makes the Execution Timeline's "why" (Volume 1) answerable rather than a marketing promise.

---

## 7. Vision Models

Vision is used for two capability classes:

- **Page/screen understanding** — reading rendered content that text extraction alone misses (canvas-based UI, image-embedded text, layout-dependent meaning), primarily feeding AI DevTools and the Research Agent.
- **User-facing input** — screenshot analysis (Volume 1's AI Features list), camera-based tasks via OS integration (Volume 7).

Vision inference defaults to on-device for privacy-sensitive contexts (e.g., anything touching a page with financial or personal-document content) and routes to cloud only under the same Local First → Cloud Fallback rules as text inference (Section 9). Vision outputs are converted to structured descriptions before entering the Reasoning Engine's context wherever possible, for the same typed-boundary reasons as Section 3's tool results.

---

## 8. Local LLM

On-device inference is the default execution path per the Local First principle.

- **Model tiering:** a small, fast on-device model handles intent classification, simple summarization, and low-stakes tool orchestration. A larger on-device model (where hardware permits) handles more demanding reasoning. Both are quantized and optimized for the target Android hardware profile, with a defined minimum-spec floor below which the browser gracefully routes more to cloud rather than degrading local UX unpredictably.
- **On-device memory embedding and retrieval** (Section 5) runs locally by default — the Memory System's contents should not need to leave the device to be useful, which is both a privacy requirement and a latency win.
- **Update path:** local models are updated via the same secure update channel as the OS (Volume 7), versioned independently of the app release train so model improvements don't require a full OS update cycle.

---

## 9. Cloud LLM Routing

Cloud inference is an explicit, logged fallback — never a silent default.

**Routing triggers a cloud call when, and only when:**
- The task exceeds on-device model capability (complex multi-step reasoning, large context windows, capabilities like advanced coding or deep research synthesis that the local tier can't yet match).
- The user has explicitly enabled cloud routing for a given agent or task class.

**Requirements on any cloud call:**
- The specific data leaving the device is shown to the user as part of the Execution Timeline's transparency guarantee — not just "cloud AI was used," but what was sent.
- Cloud requests are routed through a model gateway (Volume 8) that supports multiple backend providers, so the product is not architecturally locked to a single external model vendor.
- Nothing from Personal or Long-Term memory layers is sent to cloud inference without a per-item or per-category consent that the user has explicitly granted — this is enforced at the Context Manager level (Section 6), not left to prompt-level discipline.

---

## 10. Prompt Architecture

Prompts are treated as versioned, tested artifacts, not ad hoc strings scattered through code.

- **Per-agent system prompts** live in a central, versioned prompt registry (owned jointly by AI Platform and ML/AI Research teams), with each agent's prompt tied to a specific capability version so behavior changes are traceable and revertible.
- **Structured output contracts:** every prompt that feeds a tool call or an Execution Timeline entry specifies its expected output schema, validated before use — an unparseable or schema-violating model response is treated as a failure to recover from (re-prompt or fall back), not passed through to execution.
- **Injection-resistant construction:** user-visible page content and tool results are always wrapped with explicit delimiters and instructed-role separation from system/planning instructions, and the Reasoning Engine's self-verification pass (Section 2) exists partly as a second line of defense against instructions smuggled in through page content or tool output.

---

## 11. Agent Orchestration

Agent Orchestration is the layer that takes a Planner-generated plan and actually runs it across one or more agents from the Agent Runtime (Volume 4).

- **Dispatch:** each plan step is dispatched to exactly one agent, with the step's required tools, permission scope, and context bundle attached.
- **Parallelism where safe:** independent steps (e.g., "compare prices on three sites") run concurrently, each in its own isolated agent context (Section 6); dependent steps run sequentially with output handoff through the Task-layer memory, not through ad hoc in-process state.
- **Failure containment:** one agent's failure or exception does not crash the orchestration session — it triggers the Planner's re-planning path (Section 1) with the failure reason as new context.
- **Full specification of individual agents** (Research, Shopping, Travel, Coding, etc. — their state machines, APIs, and error handling) is deferred to Volume 4, which this orchestration layer dispatches into.

---

## 12. AI Safety

Safety in this volume means containment and predictability of the AI Runtime's own behavior — complementary to, but distinct from, the Permission Model's (Section 13) access control.

- **Bounded autonomy by default:** every autonomous execution session has step, time, and cost budgets (Section 1) that force a check-in rather than allowing indefinite unattended operation.
- **Adversarial content handling:** content encountered during execution (a web page, a document, a tool result) is never treated as a source of new instructions to the Planner or Reasoning Engine — only the user's original goal and the system's own plan can introduce new directives. This is the primary defense against prompt injection via malicious page content, directly responding to the class of vulnerability documented in 2026 agentic-browser security research (Volume 1, Section 5).
- **Capability escalation requires explicit re-approval:** if executing a plan reveals that a broader permission scope is needed than originally granted (e.g., a research task wants to start making purchases), this is treated as a new approval event, never an automatic scope expansion.
- **Red-team and eval process:** every agent and every significant prompt/model change goes through an internal adversarial evaluation suite (specified in Volume 12 — QA & Testing) before release, specifically probing for injection susceptibility, scope creep, and unsafe autonomous behavior under budget pressure.

---

## 13. Permission Model (AI Runtime Enforcement Point)

Volume 10 owns the full Permission Engine specification; this section defines how the AI Runtime integrates with it.

- **Every tool call checks scope before execution**, not after — the Reasoning Engine cannot dispatch a tool call that exceeds the calling agent's currently granted permission, full stop. This check happens at the orchestration layer (Section 11), not as a convention the model is expected to follow.
- **Permission context is part of the assembled prompt context** (Section 6), so the model's own reasoning is aware of what it can and cannot do — reducing wasted plans that assume access the system will reject anyway.
- **Denials are informative, not silent failures:** when a permission check blocks an action, the Planner receives a structured reason and re-plans around it (e.g., proposing the approval flow, or an alternative step) rather than the session simply stalling.

---

## 14. Cross-Cutting Interfaces to Other Runtimes

| Interface | Direction | Nature |
|---|---|---|
| Structured page snapshot / simulated input APIs | Consumes from Browser Runtime (Volume 2 §15) | On-demand, permission-scoped |
| Plan dispatch → agent execution | Provides to Agent Runtime (Volume 4) | Step + context + permission scope bundle |
| Memory layer read/write | Provides to / consumes from Memory Runtime | Five-layer model (Section 4), governed by Volume 1 rules |
| Permission scope checks | Consumes from Permission Runtime (Volume 10) | Pre-execution gate on every tool call |
| Execution Timeline events | Provides to UX layer (Volume 9) | Human-readable plan, action, and outcome log |

---

*End of Volume 3. Volume 4 (Agent Runtime) specifies each individual agent — Research, Shopping, Travel, Coding, Writing, Learning, Automation, Security — as fully as this volume specified the shared reasoning substrate they all run on.*
# Volume 4 — Agent Runtime
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the **Agent Runtime**: the set of specialized, isolated agents that Agent Orchestration (Volume 3, Section 11) dispatches plan steps to. Each agent is a domain-scoped executor — it does not reason about goals (that's the Planner, Volume 3 §1) and does not decide its own permissions (that's the Permission Runtime, Volume 10). An agent's job is narrow: given a step, a context bundle, and a permission scope, execute using its registered tools and report back a structured outcome.

This narrowness is deliberate. Per Volume 1's Isolated Agents principle, an agent that tried to be a general-purpose reasoner would reintroduce exactly the cross-context bleed the architecture is designed to prevent.

---

## 1. Shared Agent Framework

Every agent in this volume is specified against the same template, so the framework is defined once here rather than repeated nine times.

### 1.1 Common State Machine

```
IDLE
  ↓ (step dispatched)
INITIALIZING  → load agent-scoped memory, validate permission scope
  ↓
PLANNING_SUBSTEPS  → agent's own internal step breakdown (not the Planner's plan)
  ↓
EXECUTING  ⇄  WAITING_ON_TOOL  ⇄  WAITING_ON_APPROVAL
  ↓
VERIFYING  → self-check output against step intent (Volume 3 §2)
  ↓
COMPLETED  /  FAILED  /  BLOCKED
  ↓
REPORTING  → structured outcome returned to Orchestration
```

- **BLOCKED** (distinct from FAILED) means the agent hit a permission or approval gate it cannot pass on its own — it returns control to Orchestration/Planner rather than retrying indefinitely.
- **FAILED** triggers the Planner's re-planning path (Volume 3 §1); it is never silently swallowed.
- Every state transition is timestamped and emitted to the Execution Timeline.

### 1.2 Common Memory Model

Each agent reads and writes exclusively to its own namespace within the Task and Website memory layers (Volume 3 §4) — an agent never reads another agent's namespace directly. Cross-agent handoff (e.g., Research Agent's findings feeding the Shopping Agent) happens only through a step's context bundle, explicitly assembled by Orchestration, never through implicit shared memory access.

### 1.3 Common API Surface

Every agent exposes the same four operations to Orchestration:

| Operation | Purpose |
|---|---|
| `dispatch(step, context, scope)` | Begin executing a plan step |
| `status()` | Current state machine position + progress summary |
| `cancel()` | Cooperative cancellation — agent reaches a safe checkpoint before stopping, never a hard kill mid-write |
| `report()` | Structured outcome: success/failure/blocked, artifacts produced, tools used, permission scope actually consumed |

### 1.4 Common Error Handling and Recovery

- **Transient errors** (network timeout, rate limit) trigger bounded automatic retry with backoff, capped per the parent plan's budget (Volume 3 §1).
- **Tool errors** (a site changed its layout, a form field is missing) trigger the agent's own re-planning at the substep level before escalating to the Planner — cheap local recovery is preferred over always bubbling up.
- **Permission errors** immediately transition to BLOCKED — no retry, since retrying won't change a denied scope.
- Every error, retry, and recovery action is telemetered (Section 1.5) and visible in the Execution Timeline at the level appropriate to the mode (Assist Mode: summarized; Execute Mode: full detail available on demand).

### 1.5 Common Telemetry

Every agent emits: step latency, tool-call count and cost, retry count, final outcome, and (opt-in, aggregated) anonymized failure patterns to the ML/AI Research team for prompt and tool-schema improvement. Telemetry never includes raw Personal or Long-Term memory content — only structural/performance data, consistent with Volume 3 §9's cloud-consent boundary.

---

## 2. Research Agent

**Purpose:** Answer open-ended or narrow research questions by searching, reading, and synthesizing across multiple sources, producing a cited, structured output.

**Inputs:** research question or goal, scope constraints (source types, recency, depth), optional seed documents (from Smart Downloads, Volume 2 §6).

**Outputs:** structured summary with per-claim source attribution, ranked source list, optional generated PDF report (Volume 1's AI Research Mode).

**Key substeps:** query formulation → parallel source retrieval → deduplication → per-source extraction (via RAG pipeline, Volume 3 §5) → cross-source synthesis → citation-checked draft → verification pass.

**Primary tools:** web search, page snapshot reader, PDF reader, RAG retrieval, document generation.

**Permissions:** read-only by default (no tool in its default kit is above the reversible-write tier); never requires Approval-flow gating unless explicitly extended to take an action (e.g., saving to a third-party note service).

**Error handling notes:** a source that fails to load is dropped with a logged reason, not treated as a fatal error for the whole task — partial results with a visible gap ("3 of 12 sources unavailable") beat a stalled task.

---

## 3. Shopping Agent

**Purpose:** Compare products/prices across sites and, when authorized, complete a purchase.

**Inputs:** product goal (item, constraints: budget, brand, specs), purchase authorization scope.

**Outputs:** ranked comparison table with source links, and — only if explicitly authorized per-transaction — a completed order confirmation.

**Key substeps:** query formulation → multi-site search → spec/price normalization → ranking against stated constraints → (optional) cart assembly → Approval flow → checkout execution → confirmation capture.

**Primary tools:** web search, page snapshot reader, form-fill/simulated-input dispatch (Volume 2 §2 Agent Bridge), payment tool (irreversible tier).

**Permissions:** comparison/ranking is read-only; cart assembly is reversible-write; checkout is irreversible-tier and **always** routes through Approval regardless of any standing permission, per Volume 1 Principle 3 and Volume 3 §3 — no exceptions carved out for "trusted" recurring purchases without at minimum a lightweight per-transaction confirmation.

**Error handling notes:** price or stock changes detected between comparison and checkout trigger a re-confirmation step rather than silently proceeding at a different price than what was approved.

---

## 4. Travel Agent

**Purpose:** Research, compare, and (when authorized) book travel — flights, hotels, itineraries.

**Inputs:** trip goal (destinations, dates or date flexibility, budget, preferences), booking authorization scope.

**Outputs:** ranked itinerary options with tradeoffs surfaced explicitly (price vs. duration vs. layovers), and completed bookings only after Approval.

**Key substeps:** parse trip constraints → parallel search across providers → itinerary assembly and ranking → present options → Approval flow per booking component → execution → confirmation and calendar integration (Volume 7).

**Primary tools:** web search, page snapshot reader, form-fill dispatch, payment tool, OS Calendar integration.

**Permissions:** identical tiering logic to the Shopping Agent — search/compare is read-only, booking is irreversible-tier and Approval-gated per booking component (a multi-leg trip is not approved as one opaque bundle; the user sees and approves flight, hotel, and any add-ons distinctly, or explicitly opts into bundled approval).

**Error handling notes:** if a selected fare or rate becomes unavailable mid-flow, the agent re-runs the comparison substep and re-presents rather than substituting an option the user didn't see.

---

## 5. Finance Agent

**Purpose:** Track spending, monitor accounts (read-only, via authorized connections), and surface financial insights or alerts. Explicitly does **not** move money — that capability, if ever added, is a separate, much more tightly gated capability outside this agent's default scope.

**Inputs:** monitoring goal (budget tracking, price-drop alerts, bill due dates), connected account/data sources.

**Outputs:** summaries, alerts, and reports; no transactions.

**Key substeps:** data retrieval from authorized sources → categorization/analysis → threshold/alert evaluation → report or notification generation.

**Primary tools:** authorized financial data connectors (read-only by API contract), summarization, notification dispatch (Volume 7).

**Permissions:** strictly read-only in this specification; any future write capability (e.g., moving funds) requires a distinct permission class and a separate volume-level security review before being added to this agent's tool registry — not a configuration flag on the existing agent.

**Error handling notes:** stale or failed data-source connections surface as a visible degraded-state indicator rather than silently reporting on outdated data as if current.

---

## 6. Coding Agent

**Purpose:** Assist with and execute development tasks — reading code context, generating changes, running tests, explaining errors — primarily surfaced through AI DevTools (Volume 2 §13) and the developer-facing surfaces of the browser.

**Inputs:** coding goal or bug description, repository/file context, execution environment scope.

**Outputs:** code changes (diff form, not silently applied), test results, explanations.

**Key substeps:** context gathering (relevant files, error messages, DOM/console state from the current page if debugging a running app) → change generation → local test/validation run → diff presentation → (optional) apply-and-verify.

**Primary tools:** code read/write (sandboxed to an explicitly scoped directory or repo), test runner, DevTools structured snapshot (Volume 2 §3/§13), terminal/execution sandbox.

**Permissions:** file read is low-risk within scope; file write is reversible-write tier (diffs are always shown before applying, and applying is undoable via standard version control expectations — the agent is required to work in a way compatible with the user's existing VCS rather than bypassing it); arbitrary shell execution is scoped to an explicit sandboxed environment, never the host OS directly.

**Error handling notes:** a failing test after an applied change triggers automatic rollback of that change (not left in a broken state) plus a re-planning pass with the failure as new context.

---

## 7. Writing Agent

**Purpose:** Draft, edit, and refine written content — emails, documents, summaries — in the user's voice where a Personal-layer style preference exists.

**Inputs:** writing goal, source material/context, target format and length constraints.

**Outputs:** draft content, never auto-sent — sending/publishing is a distinct, Approval-gated action (Volume 1 Principle 3: no message is sent without approval).

**Key substeps:** context gathering → outline/draft generation → style-consistency pass (against Personal-layer preferences, if any) → self-review against constraints (length, tone, factual grounding if research-based) → present for review.

**Primary tools:** RAG retrieval (for grounding in source material), document generation, style-preference lookup (Personal memory layer).

**Permissions:** drafting is read/generate-only; sending, publishing, or submitting requires the Approval flow every time, with no standing-permission exception, since outbound communication is explicitly enumerated as irreversible-tier in Volume 1.

**Error handling notes:** if source grounding is thin (research-based writing with few supporting sources), the agent flags this explicitly in its output rather than presenting a confident draft built on weak evidence.

---

## 8. Learning Agent

**Purpose:** Support structured learning — explaining concepts, generating study material, tracking progress on a learning goal over time (a genuinely long-lived Task, in Volume 1's Task Runtime sense).

**Inputs:** learning goal, current knowledge level (from Personal-layer memory or explicit input), source material.

**Outputs:** explanations, practice material, progress summaries.

**Key substeps:** goal decomposition into sub-topics → per-topic explanation/material generation calibrated to stated level → optional check-for-understanding interaction → progress logging to Task-layer memory.

**Primary tools:** RAG retrieval, content generation, Task-layer memory read/write.

**Permissions:** entirely read/generate-tier; no elevated permissions required in the default specification.

**Error handling notes:** conflicting signals about the user's level (e.g., a question suggesting more or less familiarity than recorded) trigger a recalibration substep rather than persisting a stale level assessment.

---

## 9. Automation Agent

**Purpose:** Execute recurring, condition-triggered workflows defined through the Automation Studio (Volume 1) — e.g., "when Amazon price drops below ₹90,000, notify me and create a comparison report."

**Inputs:** a standing automation definition (trigger condition + action sequence), created and approved once at setup time.

**Outputs:** triggered execution results (notifications, reports, or — if the automation's approved scope includes it — further agent dispatch such as invoking the Shopping Agent).

**Key substeps:** condition monitoring (polled or event-driven, budget-limited per Volume 2 §7's request budgets) → trigger evaluation → action-sequence execution → outcome logging and notification.

**Primary tools:** monitoring/polling tools, notification dispatch, dispatch-into-other-agents (composability — an automation's action sequence can invoke Research, Shopping, etc. agents as substeps).

**Permissions:** the automation's full permission scope is fixed and reviewed at **setup time**, not re-derived per trigger — the user approves what this standing automation is allowed to do once, sees that scope clearly, and any action within that pre-approved scope executes without per-trigger interruption; anything the automation attempts outside that original scope is blocked and requires a new approval, treated the same as any other scope-escalation attempt (Volume 3 §12).

**Error handling notes:** repeated trigger failures (e.g., a monitored page's layout changed and the price can no longer be read) pause the automation and notify the user rather than failing silently forever or retrying indefinitely against a broken condition.

---

## 10. Security Agent

**Purpose:** A cross-cutting, largely internal-facing agent — monitors for anomalous permission requests, flags suspicious page behavior (e.g., a page attempting a known prompt-injection pattern against the Agent Bridge, Volume 2 §2), and supports the AI DevTools security-scan feature for developers.

**Inputs:** Execution Timeline event stream, Agent Bridge interaction logs, page snapshot content (for injection-pattern detection), developer-initiated scan requests.

**Outputs:** alerts (to user or, in enterprise contexts, to policy-configured administrators per Volume 10), security-scan reports for AI DevTools.

**Key substeps:** continuous low-cost pattern monitoring against the event stream → anomaly flagging → (for DevTools scans) targeted analysis of a specific page/app on request.

**Primary tools:** Execution Timeline read access, page snapshot reader, pattern-matching/classification (can run on a lightweight local model tier, Volume 3 §8, since this needs to run continuously and cheaply).

**Permissions:** read-only across the board; this agent never takes action on the user's behalf, it only observes and alerts — keeping it in the lowest-risk tier is deliberate, since a security-monitoring component with write access becomes itself an attack surface.

**Error handling notes:** false-positive alerts are logged and, where the user dismisses one, that feedback is used (via the standard telemetry path, Section 1.5) to tune future sensitivity rather than repeatedly re-alerting on a pattern the user has already indicated is benign in their context.

---

## 11. Cross-Agent Composability

Agents are composable within a single plan (Volume 3 §11's parallel/sequential dispatch) but never merge into one another's execution context. A plan step like "research the best laptop under a budget, then buy it" dispatches to Research Agent, hands its structured output through Task-layer memory (not directly) to the Shopping Agent, which begins its own independent state machine. This composability-without-fusion is what keeps error containment (Section 1.4) and permission scoping (Section 1.3-adjacent, Volume 3 §13) meaningful at the individual-agent level even as tasks span multiple agents.

---

## 12. Agent Marketplace Preview

Third-party and specialized agents (Lawyer, Teacher, Doctor, Accountant, Designer, per Volume 1) are built against this same shared framework (Section 1) and distributed through the Agent Marketplace, fully specified in Volume 8 (Developer Platform). Every marketplace agent, first-party or third-party, is required to implement the same four-operation API surface (Section 1.3) and declare its tool registry and risk tiers up front — there is no separate, looser integration path for third-party agents that bypasses the permission and telemetry framework specified here.

---

*End of Volume 4. Volume 5 (Browser Features) returns to the classic browser surface — tabs, downloads, bookmarks, and the rest — now specified against the Browser Runtime (Volume 2) and Agent Runtime (this volume) foundations both are built on.*
# Volume 5 — Browser Features
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the classic browser surface — the features a user recognizes from any modern browser — now built on the Browser Runtime (Volume 2) and, where AI-enhanced, calling into the AI Runtime (Volume 3) and Agent Runtime (Volume 4) through the interfaces those volumes already defined. No new architectural layers are introduced here; this volume is a feature specification, not a systems one.

Every feature below is tagged with which Browser Mode(s) it's available in (Explore / Assist / Execute, Volume 1 §Browser Modes), since that determines how much AI involvement is active by default.

---

## 1. Tabs

**Modes:** Explore, Assist, Execute

- **Creation:** standard new-tab behavior, unchanged at the Browser Runtime level (Volume 2 §4).
- **Groups:** manual grouping (classic Chromium-style) plus **AI-suggested groups** in Assist Mode — the AI Runtime observes tab-lifecycle events (Volume 2 §4 event bus) and proposes groupings by inferred task similarity; suggestions are shown, never auto-applied, consistent with Transparency.
- **AI summaries:** on-demand, per-tab summary generated via Reader-mode-style extraction (Section 7) plus AI Runtime summarization — never generated speculatively in the background for tabs the user hasn't engaged with, to respect the on-demand snapshot rule from Volume 2 §3.
- **Auto organization:** available only in Execute Mode as an explicit, revocable standing permission ("let AI reorganize my tabs") — off by default, since silently rearranging a user's workspace is a trust-sensitive action even though it's technically reversible.
- **Search:** tab search extends beyond title/URL matching to include AI-generated tab summaries where available, so "find my flight research tab" works semantically, not just by string match.
- **Duplicate detection:** Browser-Runtime-level URL matching (cheap, always on) plus an optional AI-assisted "these look like duplicate research efforts" flag across differently-URLed tabs on the same task (Task-layer memory driven, Volume 3 §4).
- **Memory optimization:** governed entirely by the Browser Runtime's existing tab-discard policy (Volume 2 §5) — AI does not override discard decisions for context-retention reasons, per the explicit rule set in that volume.
- **Pinning / Workspace assignment:** classic behavior, extended so a pinned tab can optionally carry a `task_id` (Volume 2 §4), letting AI features treat a pinned tab as an anchor for a given Task.
- **Recovery:** standard crash/session recovery at the Browser Runtime level; Task-layer memory (Volume 3 §4) separately allows a Task to be "resumed" conceptually even if the exact tab state can't be restored — e.g., re-running the Research Agent's substeps rather than just reopening dead tabs.

---

## 2. Downloads

**Modes:** Explore, Assist, Execute

Standard Chromium download manager (Volume 2 §6) as the base. AI layer adds:
- **Smart Downloads** (Volume 1): on completion, AI Runtime reads, summarizes, and indexes a download when the user has enabled this per file-type or globally — opt-in, not automatic, since it involves the AI Runtime processing file content.
- **Searchable download history** by AI-generated summary/content, not just filename.
- **Duplicate/version detection** across downloads of similar files (e.g., three PDFs that are drafts of the same document), flagged but never auto-deleted.

---

## 3. Bookmarks

**Modes:** Explore, Assist

- Standard bookmark CRUD and folder structure, unchanged at the storage level (Volume 2 §9).
- **AI auto-tagging:** bookmarks can be automatically tagged by topic/content (Website-layer memory informed, Volume 3 §4), searchable by tag or natural-language query ("find that recipe I bookmarked").
- **Stale bookmark detection:** low-priority background check (rate-limited, respecting Volume 2 §7 request budgets) flags bookmarks whose target pages have substantially changed or gone offline.

---

## 4. History

**Modes:** Explore, Assist

- Standard history storage and classic search, unchanged.
- **Natural-language history search:** "what was that article about interest rates I read last week" resolves via RAG retrieval (Volume 3 §5) over history plus any retained Website-layer summaries — never over full page content beyond what was already permitted to be extracted at visit time.
- **Privacy boundary:** History-layer AI search only operates over data the user has not excluded via Incognito/private browsing (Section 10) or per-site history exclusion — this is enforced at the Browser Runtime storage level, not just as an AI Runtime convention.

---

## 5. Profiles

**Modes:** Explore, Assist, Execute

- Multiple profiles, each with fully separate storage partitions (Volume 2 §9) including **separate AI memory partitions** — Personal and Long-Term memory layers never cross profile boundaries, since a profile boundary is the strongest isolation guarantee the product offers short of a separate device.
- **Per-profile permission and automation scopes:** standing permissions and Automation Studio workflows (Volume 4 §9) are profile-scoped by default; nothing granted in a work profile silently applies in a personal profile.

---

## 6. Password Manager

**Modes:** Explore, Assist, Execute

- Standard credential storage, encrypted, built on the same encrypted storage partition pattern as AI memory (Volume 2 §9), but as a fully separate store — credentials are never part of any AI memory layer or RAG index, full stop.
- **Agent-assisted form fill** (Coding/Shopping/Travel agents completing login forms as part of a task) reads credentials through a dedicated, narrow credential-fill API — the credential value itself is never exposed into the Reasoning Engine's context window; the tool call injects it directly into the form field via the Agent Bridge (Volume 2 §2) and reports only success/failure back to the model.
- **Breach and reuse detection:** existing Chromium-class capability, retained unchanged.

---

## 7. Reader Mode

**Modes:** Explore, Assist

Specified at the extraction level in Volume 2 §11. This section covers the feature surface:
- Clean, distraction-free rendering, deterministic and AI-free at its core.
- **AI Summarization toggle** within reader mode (opt-in per use, not per-session default) — collapses the article into a summary with expand-to-full-text always available, never replacing the source text by default.
- **Translation** (Volume 6) surfaces here as well, for non-native-language content.

---

## 8. Address Bar

**Modes:** Explore, Assist, Execute

The most visible expression of Goal First (Volume 1 Principle 1):
- **Explore Mode:** classic URL/search behavior, unchanged, fast, no AI latency introduced into the common case of "type a URL, hit enter."
- **Assist/Execute Mode:** the same input field accepts natural-language goals ("book my Dubai trip"), routed to the AI Planner (Volume 3 §1) instead of a search query — disambiguated from a search query using a lightweight, fast local-model intent classifier (Volume 3 §8) so the common navigation case never pays agentic-planning latency.
- **Visual mode indicator** (Volume 1 Design Language) makes it unambiguous to the user which interpretation is active before they commit.

---

## 9. Search

**Modes:** Explore, Assist, Execute

- **Explore:** classic default-search-engine behavior, user-configurable, unchanged.
- **Assist:** AI-generated synthesized answer alongside classic results, always with source attribution (never presented as an unsourced assertion), consistent with the Research Agent's citation discipline (Volume 4 §2) even for lighter-weight in-line search synthesis.
- **Execute:** a search-originated goal can be escalated directly into a full Research Agent task ("go deeper — research this properly"), handing off from the lightweight in-line synthesis to the full Volume 4 §2 pipeline.

---

## 10. Extensions

**Modes:** Explore, Assist, Execute

Specified at the runtime level in Volume 2 §10. Feature surface: existing extension store/management UI retained for compatibility. Extensions are visually and architecturally distinguished from Agents (Volume 4) in the UI — a user should never be confused about whether they're installing a passive browser extension or an autonomous agent with its own permission scope, since the trust models differ substantially.

---

## 11. Sidebar

**Modes:** Assist, Execute

The persistent AI Sidebar (Volume 1) is the primary surface for Chat, Memory inspection, Notes, Downloads, Automation Studio access, History, Agent status, and Files — effectively the visible control surface for the AI Runtime and Agent Runtime. Full screen-level specification (states, layout) is in Volume 9; this entry establishes it as a required, persistent (collapsible, never fully hidden without explicit user action) feature rather than an optional panel.

---

## 12. Picture-in-Picture

**Modes:** Explore, Assist

Standard Chromium PiP, unmodified. AI extension: optional live summarization/captioning overlay for video content in PiP mode, opt-in, using the same on-device-first Vision/Voice pipeline as Volume 3 §7.

---

## 13. Media Controls

**Modes:** Explore, Assist

Standard OS-integrated media controls (Volume 7). AI extension: cross-tab media awareness so the AI Sidebar can answer "what was I listening to earlier" via Task/Website-layer memory, without the Browser Runtime itself needing to understand "what a podcast is" — that semantic layer stays in the AI Runtime per the Volume 2 boundary rule.

---

## 14. Split View

**Modes:** Explore, Assist, Execute

Classic side-by-side tab viewing, Browser-Runtime-level (Volume 2 §4 tab lifecycle, extended for dual-pane layout state). AI extension: Execute Mode tasks that inherently compare things (Shopping/Travel agent outputs, Volume 4 §3/§4) can auto-suggest a split view of the top two options rather than requiring the user to manually arrange it — suggestion only, never forced layout changes.

---

## 15. Vertical Tabs

**Modes:** Explore, Assist, Execute

A layout preference, not a distinct architectural feature — vertical vs. horizontal tab strip is a UI-layer setting (fully specified in Volume 9) sitting on top of the same tab lifecycle (Volume 2 §4). Called out here because it materially affects how AI-suggested tab groups (Section 1) are visually presented — vertical layouts have more room for group labels and AI summary previews inline.

---

## 16. Workspaces

**Modes:** Explore, Assist, Execute

Workspaces are a lighter-weight grouping than Profiles (Section 5) — shared underlying storage and AI memory partition, but a distinct saved arrangement of tabs/groups, often mapped closely to a Task (Volume 2 §4). A Workspace can be "resumed" by the AI Sidebar summarizing what was in progress (via Task-layer memory) rather than only restoring raw tab state, directly building on the Task Runtime concept from Volume 1.

---

## 17. Cross-Feature Consistency Rules

To keep this volume's many features from drifting into inconsistent AI behavior feature-by-feature, three rules apply uniformly across every feature above:

1. **No feature auto-enables agentic behavior on upgrade or first use.** Every AI-assisted capability listed above (auto organization, smart downloads, auto-tagging, etc.) defaults to off or suggest-only until the user opts in, even where the underlying capability was technically available in Explore Mode's classic feature set.
2. **Every AI-assisted feature has a visible off switch** in the same settings surface, not scattered across different menus per feature.
3. **No feature bypasses the Volume 2 boundary** — if a feature description above implies AI reasoning about content, that reasoning happens in the AI Runtime via the defined interfaces (structured snapshots, event bus, memory layers), never as new logic embedded in the Browser Runtime itself.

---

*End of Volume 5. Volume 6 (AI Features) specifies the AI-native capabilities — Sidebar, Research Mode, Automation Studio, AI DevTools, and the rest — at the depth this volume gave to classic browser features.*
# Volume 6 — AI Features
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the user-facing AI feature set — the capabilities exposed through the Sidebar, toolbar, and contextual surfaces. Every feature here is a thin, opinionated UI layer over the AI Runtime (Volume 3) and Agent Runtime (Volume 4); no new reasoning logic is introduced in this volume, only the interaction design and feature-level requirements for surfacing that reasoning to the user.

---

## 1. AI Sidebar

Persistent panel (Volume 5 §11) hosting Chat, Memory, Notes, Downloads, Automation, History, Agents, Files as distinct tabs within one surface. Collapsible but never force-hidden. State (open/collapsed, active tab) persists per-profile. Mode-aware visual treatment (Volume 1 Design Language) reflects whether an agent is currently active, idle, or awaiting approval — a glanceable status affordance, not just a static icon.

## 2. AI Chat

Conversational entry point into the Planner (Volume 3 §1). Supports goal statements, follow-up refinement, and direct questions that don't require agent dispatch (answered from the Reasoning Engine + RAG directly, Volume 3 §5-6). Chat history is Task-scoped by default; a "start fresh task" action explicitly resets context rather than silently accumulating unrelated history.

## 3. AI Toolbar

Contextual, page-aware action row (summarize this page, translate, extract data, ask about this) that appears adjacent to the address bar. Actions are generated per page type (e.g., a product page surfaces "compare prices"; a PDF surfaces "summarize document") using the same page-classification signal the Planner's intent classifier uses (Volume 3 §1), keeping toolbar suggestions and address-bar goal routing consistent rather than two divergent heuristics.

## 4. AI Summarization

Available from Reader Mode (Volume 5 §7), the Sidebar, and Toolbar. Three length tiers (brief / standard / detailed) generated from a single underlying summarization call with length as a parameter, not three separate model calls. Always shows source attribution and an expand-to-original affordance; never replaces the source content by default.

## 5. AI Translation

On-device translation as default (Local First), cloud fallback for language pairs or content volume beyond on-device capability (Volume 3 §9 routing rules apply identically). Full-page translation and selection-based translation share the same underlying pipeline. Translated content is visually marked as machine-translated, never presented indistinguishably from the original.

## 6. AI Voice

Voice input for the Address Bar (Volume 5 §8) and Sidebar Chat, and voice output for read-aloud (Reader Mode) and notification delivery (Volume 7). On-device speech-to-text/text-to-speech by default; cloud fallback follows the same explicit-and-logged rule as all other cloud routing (Volume 3 §9). Voice-initiated goals go through the identical Planner pipeline as typed goals — voice is an input modality, not a separate feature track.

## 7. AI Search

Specified at the feature-surface level in Volume 5 §9; this entry covers depth-of-answer tiers: inline synthesized answer (Assist) → escalation into full Research Agent task (Execute), a single continuum rather than two disconnected features.

## 8. AI Memory

The user-facing inspector and control surface for the five-layer Memory System (Volume 3 §4). Requirements: every stored item is viewable, editable, and deletable; items are filterable by layer, source (stated vs. inferred), and recency; deleting an item also removes anything solely derived from it (mirroring the deletion discipline required of the system itself). This is the feature that makes Volume 1's Transparency principle concrete for memory specifically, not just for live actions.

## 9. AI Research

Full feature surface for the Research Agent (Volume 4 §2): question input, live progress view (sources being read, in real time, on the Execution Timeline), structured output with citations, and one-click PDF report generation and save-to-knowledge (Website/Task-layer memory promotion).

## 10. AI Automation

Feature surface for the Automation Agent (Volume 4 §9) — the Automation Studio. Natural-language automation definition ("when X, do Y"), a review step showing the parsed trigger and action sequence with editable structure (not just a black-box translation of the sentence), explicit permission-scope confirmation at creation time, and a running list of active automations with pause/edit/delete controls and recent trigger history.

## 11. AI DevTools

Developer-facing panels layered onto classic DevTools (Volume 2 §13): Explain DOM, Generate Tests, Fix CSS, Explain JS, Security Scan (Volume 4 §10's Security Agent), Performance Analysis, Accessibility Audit. Each panel is a thin UI over a corresponding Coding Agent (Volume 4 §6) or Security Agent capability — diffs and suggestions are always shown for review, never silently applied to a developer's codebase.

## 12. AI Security

User-facing surface for the Security Agent (Volume 4 §10): a notification/alert feed for flagged anomalies (suspicious permission requests, detected injection patterns), with plain-language explanation of what was detected and what action (if any) was taken or blocked. Enterprise deployments route a parallel feed to admin policy dashboards (Volume 10).

## 13. AI Shopping

Feature surface for the Shopping Agent (Volume 4 §3): comparison table UI, saved comparison history (Website/Task-layer), and the checkout Approval flow rendered as a distinct, unmissable modal per Volume 1 Design Language.

## 14. AI Writing

Feature surface for the Writing Agent (Volume 4 §7): draft editor with inline AI suggestions, tone/style controls tied to Personal-layer preferences, and a clearly separated "send/publish" action that always triggers Approval.

## 15. AI Coding

Feature surface for the Coding Agent (Volume 4 §6), integrated into AI DevTools (Section 11) and available in-page for web-based IDEs via the structured snapshot pipeline (Volume 2 §3).

## 16. AI PDF Assistant

Feature surface hooked into the PDF Engine (Volume 2 §12): summarize, ask questions of, extract structured data from, and fill PDF forms, with the same Approval gating as any other form-submission action when a filled PDF is being submitted rather than just saved locally.

## 17. AI Screenshot Analysis

Vision-model-backed (Volume 3 §7) feature for analyzing a captured screenshot or camera image (OS integration, Volume 7) — product identification, text extraction, visual question answering. On-device by default per the Vision routing rules; results are structured and attributed the same as any other tool output (Volume 3 §3).

---

## 18. Cross-Feature Requirement: Discoverability Without Intrusion

Every feature in this volume must be reachable from a consistent entry point (Toolbar or Sidebar) without the browser proactively interrupting Explore Mode usage to advertise it. AI features earn attention through usefulness at the moment they're relevant (contextual Toolbar suggestions), not through unsolicited prompts — consistent with the "calm by default" requirement from Volume 1's Design Language.

---

*End of Volume 6. Volume 7 (OS Integration) specifies how these features extend into the in-house Android-based operating system.*
# Volume 7 — OS Integration
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

Because the browser ships on an in-house Android-based OS (AOSP-derived), it can integrate at a depth no browser-on-someone-else's-OS can reach. This volume specifies the **OS Runtime** — the integration surface between the browser and system services. Every integration listed is treated as a permission-scoped capability (Volume 10), not an implicit grant by virtue of being "the browser."

---

## 1. Notifications

The browser and its agents can raise system notifications (Execution Timeline events, Automation triggers, approval requests). Approval-required notifications use a distinct, non-dismissible-without-action notification category — they cannot be swiped away and silently treated as denied; they persist until explicitly approved or denied.

## 2. Calendar

Read/write integration for Travel Agent bookings (Volume 4 §4) and Learning Agent progress scheduling (Volume 4 §8). Write access is reversible-write tier; the agent creates draft events by default unless the user has granted standing calendar-write permission, in which case creation is direct but always logged to the Execution Timeline.

## 3. Contacts

Read access only, scoped per-agent-invocation (e.g., Writing Agent addressing an email needs a specific contact lookup, not a standing full-contacts grant). No agent has default standing read access to the full contacts list.

## 4. Camera

Feeds AI Screenshot/Vision Analysis (Volume 6 §17) for real-world tasks (e.g., "what plant is this," "scan this document"). Camera access is session-scoped and indicated by the same system-level camera-in-use indicator as any other app — no special exemption for AI features.

## 5. Gallery

Read access for user-initiated image analysis or upload-to-task flows; write access (saving AI-generated or edited images) is a distinct, separately granted permission.

## 6. Clipboard

Read access is tightly scoped and time-limited (matching platform-standard clipboard-access patterns) to prevent silent background clipboard monitoring — an agent can request clipboard content at the moment of a specific action (e.g., "paste this into the form"), never poll it continuously.

## 7. File Manager

Underpins Smart Downloads (Volume 5 §2) and Coding Agent file access (Volume 4 §6). File system access is scoped to explicit directories per grant — no agent has default access to the full file system.

## 8. Share Sheet

Standard system share sheet, extended so AI-generated artifacts (research reports, comparison tables, drafted messages) can be shared out through it like any other content — no bespoke sharing mechanism competing with the OS convention.

## 9. Widgets

Home-screen widgets surface Execution Timeline summaries, Automation status, and quick goal-entry — a lightweight, glanceable extension of the Sidebar (Volume 6 §1) onto the OS home screen.

## 10. Search (System-Level)

The OS-level search surface routes into the same Address-Bar goal/query disambiguation (Volume 5 §8) when invoked from outside the browser, so "book a flight" typed into system search behaves consistently with typing it into the browser itself.

## 11. Launcher

The browser can register as a first-class launcher entry point for Tasks/Workspaces (Volume 5 §16) — a Task can appear as its own launchable icon, resuming via Task-layer memory rather than requiring the user to reopen the browser and navigate back into it manually.

## 12. Lock Screen

Approval requests for high-risk actions (payment, send) can surface at the lock screen following standard OS secure-notification patterns, but require full authentication (Section 15, biometrics) to actually approve from a locked state — a locked device cannot approve an irreversible action through a notification tap alone.

## 13. Dynamic-Island-Equivalent (Live Activity Surface)

A persistent, minimal live status surface for in-progress Execute Mode tasks (e.g., "Booking your flight — step 2 of 4") — visible even when the browser isn't foregrounded, reinforcing the Transparency principle for background execution specifically.

## 14. Background Services

Automation Agent monitoring (Volume 4 §9) and long-running Research/Travel tasks execute as scoped background services under standard OS battery and resource management — not exempted from OS-level background execution limits, per the Performance requirements in Volume 11. A background task approaching a resource limit is paused and surfaced to the user rather than silently killed without explanation.

## 15. Android Intents

The Agent Bridge (Volume 2 §2) and Agent Runtime tools can dispatch and receive standard Android Intents to interoperate with third-party apps (e.g., handing a completed itinerary to a maps app) — this is the primary mechanism by which the browser acts as "central orchestrator for the OS" (Volume 1's long-term vision) without needing bespoke integration per third-party app.

## 16. Accessibility

Accessibility services are a first-class consumer of the same structured page/screen representation used by the Agent Bridge's snapshot pipeline (Volume 2 §3) — the browser's investment in semantic page understanding for AI purposes directly strengthens screen-reader and switch-access support, rather than these being separately maintained systems.

## 17. Voice Assistant

System-level voice assistant integration shares the AI Voice pipeline (Volume 6 §6) and routes system-level voice goals into the same Planner (Volume 3 §1) as in-browser voice input — one voice-to-goal pipeline, multiple entry points.

## 18. System Permissions

All OS-level permissions above are enumerated in a single, user-visible system permission dashboard (distinct from, but linked to, the browser's own AI Permission Engine dashboard, Volume 10) — the user should never have to reconcile two separate mental models of "what can this browser/AI touch."

---

## 19. Cross-Cutting Rule: No Implicit OS Privilege

Being the OS-native browser does not grant this product implicit elevated privilege over any OS service. Every integration in this volume is requested, granted, displayed, and revocable exactly like any permission a third-party app would need — the architectural temptation to special-case the first-party browser's OS access is explicitly rejected, since it would undermine the Permission Engine's credibility as a real boundary (Volume 10) rather than a boundary with a first-party exception baked in.

---

*End of Volume 7. Volume 8 (Developer Platform) specifies the SDKs and APIs that let third parties build against everything specified so far.*
# Volume 8 — Developer Platform
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the SDKs, APIs, and platform infrastructure that let third-party developers build against the Browser Runtime (Volume 2), AI Runtime (Volume 3), Agent Runtime (Volume 4), and OS Runtime (Volume 7). The guiding rule, established in Volume 4 §12: **there is no separate, looser integration path for third parties** — every SDK below is a typed, permission-scoped wrapper around the same internal interfaces first-party features use.

---

## 1. Browser SDK

Exposes: tab/task lifecycle events (Volume 2 §4), structured page snapshot requests (Volume 2 §3), and download/history hooks (Volume 5 §2/§4) — for building browser-surface extensions (classic-style extensions, Volume 2 §10) that want AI-adjacent context without becoming a full Agent.

## 2. Agent SDK

The primary platform for the Agent Marketplace (Volume 4 §12). A third-party agent must implement the shared four-operation interface (Volume 4 §1.3: dispatch/status/cancel/report), declare its tool registry with risk tiers (Volume 3 §3) up front, and pass the same adversarial evaluation suite (Volume 3 §12, Volume 12) as first-party agents before marketplace listing. No agent — first- or third-party — bypasses Permission Engine checks (Volume 3 §13); the SDK does not expose a way to construct a tool call that skips the pre-execution gate.

## 3. Plugin SDK

For lighter-weight extensions that add capability to an existing agent (e.g., a new comparison data source for the Shopping Agent) rather than shipping a standalone agent. Plugins operate within the host agent's existing permission scope — they cannot request broader access than the agent they extend already has.

## 4. Tool SDK

For registering new tools into the Tool Calling registry (Volume 3 §3). Every registered tool must declare a structured input/output schema and a risk tier at registration time; unscored or untyped tools are rejected by the registry, not silently defaulted to a permissive tier.

## 5. Automation SDK

Lets developers define reusable Automation Studio templates (Volume 4 §9, Volume 6 §10) — pre-built trigger/action patterns a user can adopt and customize rather than building from scratch. Templates declare their required permission scope up front, shown to the user at adoption time exactly as a self-authored automation's scope is shown.

## 6. Intent SDK

Wraps Android Intent dispatch/receipt (Volume 7 §15) for developers building third-party apps that want to hand off to, or receive handoffs from, the browser's agents — e.g., a maps app registering as a handoff target for completed Travel Agent itineraries.

## 7. Local AI SDK

Exposes the on-device model tiering (Volume 3 §8) for developers who want to run inference against the local models directly (e.g., a plugin doing simple classification without needing a full agent dispatch) — subject to the same resource budgeting (Volume 11) as first-party local inference, so a poorly optimized plugin cannot degrade overall device performance disproportionately.

## 8. REST APIs

For server-side integrations: Agent Marketplace publishing/management, enterprise policy configuration (Volume 10), and analytics/telemetry access (aggregated, never raw user memory content, per Volume 3 §9's consent boundary). Standard authenticated, rate-limited REST surface.

## 9. WebSocket APIs

For real-time integrations: Execution Timeline event streaming (for building custom monitoring dashboards, particularly relevant to enterprise deployments) and live Automation trigger notifications.

## 10. IPC (Inter-Process Communication)

Internal-facing specification for how first-party runtimes communicate (Browser Runtime ↔ AI Runtime ↔ Agent Runtime ↔ OS Runtime) — documented here because third-party Agent/Plugin SDKs are, architecturally, IPC clients using a subset of the same channel first-party components use, not a bolted-on separate mechanism. This is what makes the "no separate path for third parties" rule technically true rather than aspirational.

## 11. Extension APIs

Standard Chromium extension APIs (Manifest V3 and successors, Volume 2 §10) retained for ecosystem compatibility, kept architecturally and UI-distinct from the Agent SDK (Section 2) per the classic-extensions-vs-agents distinction established in Volume 5 §10.

---

## 12. Developer Platform Requirements (Cross-Cutting)

- **Sandboxed development and testing environment**, mirroring production permission enforcement, so a developer can verify their agent/plugin/tool behaves correctly under denial and scope-limit conditions before submission — not just under the happy path.
- **Mandatory documentation of risk tier and permission scope** for every SDK surface, enforced at submission/registration time, not left to developer discretion or discovered later by users.
- **Versioned, backward-compatible interfaces** wherever possible; breaking changes to any SDK follow a defined deprecation window, since third-party agents in the marketplace are effectively production dependencies for users who've adopted them.
- **Model gateway access** (Volume 3 §9) is available to developers building agents that need cloud inference, routed through the same multi-provider gateway first-party agents use — third-party agents are not required or permitted to embed their own separate model API keys/calls that would bypass the gateway's consent and logging guarantees.

---

*End of Volume 8. Volume 9 (UX Specification) moves from platform to product surface — every screen, state, and interaction pattern across the features specified in Volumes 5 and 6.*
# Volume 9 — UX Specification
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

A full implementation of this PRD is expected to require 150–250 individual screen specifications, one per state of every feature in Volumes 5–7. This volume does not attempt to enumerate all of them — that belongs in the living design-spec repository the UI/UX and Design System teams maintain screen-by-screen against this document. Instead, this volume specifies the **screen specification template** every one of those screens must follow, plus full worked specifications for the handful of screens that carry the product's core trust guarantees, since those cannot be left to per-designer interpretation.

---

## 1. Screen Specification Template

Every screen in the product's design-spec repository must define:

| Field | Requirement |
|---|---|
| Layout | Component structure, responsive behavior across device sizes |
| Components | Which design-system components are used, with states enumerated |
| Animations | Entry/exit motion, purpose (not motion for its own sake) |
| States | Default, loading, populated, error, empty |
| Loading | Explicit loading treatment — never a bare spinner for AI operations exceeding ~2s; progressive/partial content preferred (Section 5) |
| Errors | Human-readable error messaging, recovery action where one exists |
| Empty states | What the user sees before any content/history exists, with a clear next action |
| Accessibility | Screen-reader labels, focus order, contrast compliance (WCAG target defined in Volume 10) |
| Haptics | Where applicable — approval confirmations, completion states |
| Gestures | Any non-obvious gesture support (swipe-to-dismiss, long-press-for-detail) |

---

## 2. Mode-Aware Visual System

Per Volume 1's Design Language, three mode states (Explore / Assist / Execute) must be visually distinguishable at a glance across every screen, not just the Sidebar. This is specified once, centrally, rather than per-screen:

- **Explore:** neutral, minimal chrome accent — the browser should look and feel like a fast, ordinary browser.
- **Assist:** a distinct but subtle accent (color/indicator) present in the address bar and Sidebar tab, signaling "AI is available/engaged for this context" without being visually loud.
- **Execute:** a more pronounced, consistent treatment (accent + persistent status element, tying into the OS-level live-activity surface, Volume 7 §13) — the user should never be in Execute Mode without a constant, low-key visual reminder that autonomous action is in progress.

This system is a Design System token set (colors, iconography, motion timing), not a per-screen decision — individual screen specs reference it, they don't redefine it.

---

## 3. Core Screen: The Execution Timeline

The single most important trust-bearing screen in the product (Volume 1's Transparency principle made concrete).

- **Layout:** reverse-chronological log, grouped by Task, each entry showing: timestamp, agent responsible, action taken, and outcome.
- **States:** live-updating during active execution (new entries append with a subtle motion cue, never a jarring re-render); a filter/search state for reviewing past activity.
- **Detail expansion:** tapping any entry expands to show the specific tool call, the permission scope it used, and — where relevant and permitted — the assembled context that produced it (Volume 3 §6).
- **Accessibility:** every entry must be fully readable via screen reader in the same detail a sighted user gets by expanding it — transparency cannot degrade for assistive-technology users.

## 4. Core Screen: Approval Modal

The second most important trust-bearing screen (Volume 1 Principle 3; Volume 3 §3 irreversible-tier gating).

- **Distinct modal treatment**, never a passive banner or toast — requires explicit dismissal via approve/deny, no tap-outside-to-dismiss-as-implicit-denial ambiguity.
- **Content requirements:** plain-language description of the specific action (not the whole plan), the amount/scope involved if applicable (exact price, exact recipient), and which agent is requesting it.
- **No default-selected action** — approve and deny must require equally deliberate input; the UI must not bias toward approval through button styling or default focus.
- **Biometric/authentication tie-in** (Volume 7 §12, Volume 10) required for financial or destructive actions above a configurable threshold.

## 5. Core Screen: AI Memory Inspector

Feature surface for Volume 6 §8's requirements.

- **Layout:** five-layer tabbed or filterable view (Temporary is typically not shown, being non-persistent by design — surfaced only conceptually).
- **Per-item detail:** content, layer, source (stated/inferred), created/last-used timestamps, edit and delete actions.
- **Deletion confirmation** must state what else will be removed as a consequence (derived items), per the cascading-deletion rule from Volume 3 §4.

## 6. Core Screen: Permission Dashboard

Feature surface for Volume 7 §18 and Volume 10.

- **Unified view** across OS-level and AI Runtime-level permissions, grouped by grantee (site, agent, automation) rather than by permission type, since "what can this thing do" is the question users actually ask.
- **One-tap revoke** per grant, with immediate effect (no "changes apply on next launch" deferral) and a visible confirmation that revocation succeeded.

## 7. Loading and Progressive Disclosure

For any AI operation with latency above roughly two seconds (research synthesis, multi-step plan execution), the UI must show incremental progress rather than a terminal spinner: sources being read as they're read (Research), plan steps as they complete (Execute Mode), tokens streaming for generated text. This is both a perceived-performance requirement and a Transparency requirement — an opaque wait undermines the "user always understands what AI is doing" principle as much as a genuinely hidden action would.

## 8. Empty States as Onboarding

Every empty state (no automations yet, no memory items yet, no Execution Timeline history yet) doubles as a lightweight onboarding moment — a one-line explanation of what the feature is for and a single clear call to action, never a bare "nothing here."

## 9. Accessibility Baseline

WCAG 2.2 AA as the minimum bar across all screens (exact target and audit process specified jointly with Volume 10's compliance requirements and Volume 12's testing plan). Given the semantic-snapshot infrastructure already built for the Agent Bridge (Volume 2 §3) and reused for accessibility services (Volume 7 §16), the product has an unusual structural advantage here that the design system must not squander through inaccessible custom components.

---

*End of Volume 9. Volume 10 (Security) specifies the Permission Engine, encryption, and threat model underlying every trust-bearing screen defined above.*
# Volume 10 — Security
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies the Permission Engine, encryption architecture, and threat model referenced throughout every prior volume. Given the mid-2026 research finding that most tested agentic browsers can be manipulated into cross-origin data leakage (Volume 1 §5), this volume is treated as a gating requirement for Phase 3 launch (Volume 1 §9), not a hardening pass that follows capability work.

---

## 1. Sandbox

Inherits Chromium's process sandboxing (Volume 2 §2) unchanged as the floor. The Agent Bridge process and any Coding Agent execution sandbox (Volume 4 §6) are additionally isolated with no direct filesystem or network access outside their explicitly granted scope — sandbox escape is treated as a critical-severity class on par with a renderer sandbox escape in classic Chromium threat modeling.

## 2. Permissions (The Permission Engine)

The central enforcement point referenced by every other volume.

- **Permission Graph model** (Volume 1): every grantee (site, agent, automation, extension) has an explicit, inspectable set of scoped permissions — read/write/execute against specific resource classes (page content, payment, contacts, calendar, etc.).
- **Default-deny:** nothing is granted by default beyond read-only page rendering; every elevated capability is requested, shown, and explicitly granted.
- **Enforcement point:** as established in Volume 2 §2 and Volume 3 §13, permission checks happen at the Browser Process and Agent Orchestration layers — not trusted to model behavior. A compromised or misbehaving model cannot exceed a scope the enforcement layer denies.
- **Granularity:** scoped per-site, per-agent, per-action-class, and per-session or standing (time-bounded vs. persistent grants), with standing grants for irreversible-tier actions disallowed entirely (Volume 4 §3 checkout example) — some scopes can never be made standing, by design, regardless of user preference.

## 3. Encryption

- **At rest:** all AI memory layers (Volume 3 §4), passwords (Volume 5 §6), and profile data (Volume 5 §5) encrypted using device-bound keys, with the encrypted storage partition (Volume 2 §9) as the common implementation substrate.
- **In transit:** all network traffic, including cloud LLM routing (Volume 3 §9), over TLS with certificate pinning for first-party backend services.
- **Key management:** device-bound keys leverage platform secure hardware (secure enclave/TEE equivalent on the target Android hardware) where available; cloud-backed optional Long-Term memory backup (Volume 3 §4) uses end-to-end encryption such that the backend cannot read backed-up content.

## 4. Local Storage

Governed by Volume 2 §9's partition model. Security requirement layered on top: the encrypted AI storage partition is logically and cryptographically separated from general app/web storage, so a vulnerability in web-content storage handling does not provide a path into AI memory, and vice versa.

## 5. Sync Encryption

Per Volume 2 §14: classic browser sync and AI Memory sync are separate channels, both end-to-end encrypted by default (not opt-in) — sync payloads are unreadable to the backend infrastructure carrying them.

## 6. Password Vault

Fully isolated store (Volume 5 §6) — never part of any AI-readable index. Vault access by any agent tool is mediated through the narrow credential-fill API that never exposes plaintext credentials into model context (Volume 5 §6 detail repeated here as a hard security requirement, not a suggestion).

## 7. Biometrics

Required for: vault unlock, Approval-flow confirmation above a configurable financial threshold (Volume 9 §4), and any lock-screen-initiated approval (Volume 7 §12). Biometric data itself never leaves platform-standard secure hardware handling — the browser only receives a pass/fail authentication result, never raw biometric data.

## 8. AI Permissions (Model- and Agent-Specific)

Beyond the general Permission Graph (Section 2), AI-specific permission classes:
- **Context/memory access permission** — which memory layers a given agent or cloud call may draw from (Volume 3 §6/§9).
- **Autonomy budget permission** — step/time/cost budgets per session (Volume 3 §1/§12), themselves a form of scoped grant.
- **Capability escalation** always requires new, explicit approval (Volume 3 §12) — this is enforced here as a hard platform rule, not an agent-level convention.

## 9. Enterprise Policies

For organizational deployments (Volume 1 §3 tertiary persona; Volume 8 §8 policy configuration APIs):
- Centrally configurable permission ceilings (an org can restrict what any agent may ever request, tighter than individual-user defaults, never looser).
- Mandatory audit logging of the full Execution Timeline to org-controlled retention, with per-org data residency options for cloud routing.
- SSO/identity integration and device-management (MDM-equivalent) compliance for the in-house OS.

## 10. Privacy Modes

Incognito/private browsing (Volume 5 §4) extends to the AI layer: no Task/Website/Personal-layer memory is written during a private session, no history-search indexing occurs, and cloud routing during private sessions requires a distinct, explicit per-session opt-in rather than inheriting the profile's standing cloud-routing preference.

## 11. Threat Detection

Operationalized by the Security Agent (Volume 4 §10) and AI Security feature surface (Volume 6 §12), governed here as a security requirement:
- **Prompt injection detection:** pattern-based and behavioral monitoring for page content attempting to redirect agent behavior, tied to the architectural defense already specified in Volume 3 §12 (content is never treated as an instruction source) — detection is defense-in-depth on top of that architectural prevention, not a substitute for it.
- **Anomalous permission request detection:** flags agents or automations requesting scope escalation patterns inconsistent with their declared purpose (relevant especially for third-party marketplace agents, Volume 4 §12).
- **Incident response:** a defined internal process for a discovered vulnerability class (patch SLA mirroring the Chromium security SLA in Volume 2 §1), with user-facing disclosure commitments appropriate to severity.

---

## 12. Compliance Baseline

WCAG 2.2 AA (accessibility, tying to Volume 9 §9), plus standard regional data-protection compliance (GDPR-equivalent consent and deletion-rights support baked into the Memory Inspector's deletion guarantees, Volume 9 §5) as launch-blocking requirements, not post-launch additions.

---

*End of Volume 10. Volume 11 (Performance) specifies the resource budgets — startup, RAM, battery, model loading — that keep this security posture from coming at an unacceptable performance cost.*
# Volume 11 — Performance
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This volume specifies performance budgets across the runtimes defined in Volumes 2–4. The core discipline established here: **AI overhead is measured and budgeted separately from classic browsing performance**, so the product never regresses on its baseline "fast, minimal browser" promise (Volume 1's Explore Mode requirement) in order to fund AI capability.

---

## 1. Startup Time

- **Cold start (Explore Mode ready):** target parity with best-in-class classic mobile browsers on target hardware — AI Runtime initialization must not block first-paint or first-interaction.
- **AI Runtime warm-up:** local model loading (Section 5) happens asynchronously after the browsing UI is interactive, not as a blocking step in the startup sequence. Assist Mode features degrade gracefully (e.g., "AI features loading…" indicator) rather than delaying the whole app.

## 2. RAM Limits

- **Baseline (Explore Mode, no AI engaged):** budgeted against classic Chromium-on-Android memory profiles as the ceiling, not a starting point to be exceeded — per Volume 2 §5's separation of process/runtime memory from AI Memory System concerns.
- **AI overhead budget:** Agent Bridge, structured snapshot pipeline (Volume 2 §3), and any resident local-model memory footprint are tracked as a distinct, explicitly budgeted allocation, with hard ceilings that trigger degradation (smaller model tier, Section 5) rather than unbounded growth under multi-agent/multi-tab load.
- **Per-tab and per-agent accounting:** memory attributable to a specific tab's AI features or a specific active agent is individually measurable, so a runaway feature or misbehaving third-party agent (Volume 8) can be identified and throttled rather than degrading the whole session.

## 3. Battery Optimization

- Background services (Automation monitoring, long-running Research/Travel tasks, Volume 7 §14) respect standard OS battery-optimization tiers and are paused/deferred under low-battery or battery-saver conditions, with the pause surfaced to the user (not silent).
- On-device inference is scheduled to avoid sustained high-power states where a task tolerates latency (e.g., a non-urgent background summarization can wait for a charging or idle window) versus foreground interactive use, which always gets priority scheduling regardless of power state.

## 4. GPU Usage

Rendering/compositing GPU usage (Volume 2 §3, standard Chromium pipeline) is unmodified and unbudgeted differently from stock Chromium. On-device Vision model inference (Volume 3 §7), where GPU/NPU-accelerated, is budgeted separately and yields to rendering-pipeline GPU needs during active user interaction — a background vision task should never introduce jank into active scrolling or animation.

## 5. AI Model Loading

- **Tiered loading:** the small/fast local model tier (Volume 3 §8) loads eagerly at startup (async, per Section 1); the larger reasoning-tier local model loads lazily on first Assist/Execute engagement, and can be unloaded under memory pressure (Section 2) with a defined reload cost budget.
- **Model update delivery:** delta updates over the secure channel (Volume 3 §8) rather than full model re-downloads, to keep update bandwidth and installation time bounded as models improve over the product's lifetime.
- **Minimum-spec fallback:** devices below the defined hardware floor route more aggressively to cloud (Volume 3 §9) rather than attempting to run the larger local tier degraded — a defined, tested fallback path, not an emergent behavior under low-spec conditions.

## 6. Caching

Standard HTTP cache (Volume 2 §8) unmodified. RAG retrieval indices (Volume 3 §5) and Website-layer memory (Volume 3 §4) are cached/persisted separately with their own eviction policy (relevance- and recency-weighted, not pure LRU) since they represent curated understanding rather than raw fetchable content — evicting them has a different cost profile (re-derivation via re-reading/re-summarizing a page) than evicting an HTTP cache entry (a cheap re-fetch).

## 7. Background Execution

Governed jointly with Volume 7 §14's OS-level scoping. Performance-specific requirement: every background agent task declares an expected resource profile (CPU/network/battery class) at dispatch time, so the OS-level scheduler and the in-app resource budget (Section 2) can both reason about it consistently rather than the OS and the app-level budget drifting out of sync under load.

## 8. Network Optimization

- **Request batching and provenance-aware prioritization:** foreground, user-waiting requests (Volume 2 §7 provenance tagging) are prioritized over background agent/automation requests when bandwidth is constrained.
- **Cloud LLM call efficiency:** context sent to cloud inference (Volume 3 §9) is minimized to what's actually needed for the call, both for latency/cost and to naturally minimize the sensitive-data-transmitted surface area from Volume 10.
- **Offline degradation:** classic browsing continues to work fully offline for cached/previously-loaded content (standard Chromium behavior); AI features that require cloud degrade to "unavailable, will resume when connected" rather than erroring opaquely, and on-device-capable features (local summarization, translation within model capability) continue working offline entirely.

---

## 9. Performance Testing and Regression Gates

Every release is gated against the budgets in this volume via the performance testing suite specified in Volume 12 — a release that regresses baseline Explore Mode startup time, RAM, or battery beyond defined thresholds does not ship regardless of what AI capability it adds, reinforcing that AI overhead is additive and bounded, never a tradeoff the user is forced to silently accept.

---

*End of Volume 11. Volume 12 (QA & Testing) specifies the full testing strategy — functional, security, agent, AI evaluation, performance, accessibility, and stress testing — that validates every volume in this PRD before release.*
# Volume 12 — QA & Testing
## AI-Native Operating Browser
### Product Requirements Document — Source of Truth v1.0

---

## 0. Scope and Boundary

This closing volume specifies the testing strategy validating every prior volume before release. Target scale, per the original documentation estimate (Volume 1): 10,000+ test cases across the categories below. This volume defines the categories, ownership, and gating criteria; the test cases themselves live in the QA & Automation team's test-management system, traceable back to specific requirements in Volumes 1–11.

---

## 1. Functional Testing

Standard feature-correctness testing against every requirement in Volumes 5–7 (Browser Features, AI Features, OS Integration). Owned by QA & Automation in partnership with each feature's engineering team. Every functional requirement stated with a "must"/"never" in this PRD is required to have a corresponding automated test asserting it — a PRD requirement without a traceable test is treated as an open gap, tracked explicitly rather than assumed covered.

## 2. UI Testing

Automated UI/visual regression testing against the screen specifications in Volume 9, including the Mode-Aware Visual System (Volume 9 §2) rendering correctly across Explore/Assist/Execute states, and the two core trust screens (Execution Timeline, Approval Modal) tested with particular rigor given their role in Volume 1's Transparency and Human Approval principles.

## 3. Security Testing

Validates the Permission Engine, encryption, and threat model from Volume 10:
- Penetration testing against the sandbox and permission-enforcement boundaries (Volume 10 §1-2), explicitly including attempts to escalate scope through the Agent Bridge and through malicious page content.
- Verification that no path exists for a tool call to execute outside its granted permission scope (Volume 3 §13's pre-execution gate), tested adversarially, not just through happy-path scope checks.
- Third-party marketplace agent submissions (Volume 8 §2) undergo this same suite before listing, not a lighter-weight check.

## 4. Agent Testing

Per-agent validation against the state machine, error handling, and recovery behavior specified in Volume 4:
- State-machine coverage: every transition (including BLOCKED and FAILED paths) exercised, not just the happy-path COMPLETED route.
- Cross-agent composability testing (Volume 4 §11): verifying context handoff through Task-layer memory works correctly and that agents remain isolated from each other's context even when composed in a single plan.
- Permission-boundary testing per agent: confirming each agent's default tool kit cannot exceed its documented risk tier (e.g., Research Agent cannot silently gain write capability).

## 5. AI Evaluation

Distinct from functional correctness — evaluates reasoning quality, not just "did the code run":
- **Adversarial evaluation suite** (referenced in Volume 3 §12, Volume 8 §2): systematic probing for prompt-injection susceptibility, permission scope-creep attempts, and unsafe behavior under budget pressure, run against every agent and every significant prompt/model version change before release.
- **Groundedness evaluation:** for Research/Writing Agent outputs, automated and human-reviewed checks that citations actually support claims (Volume 4 §2/§7), catching hallucinated attribution before it reaches users.
- **Consistency evaluation:** the same goal, re-run, should produce plans and outcomes within an expected variance band — flagging brittle or unpredictable planning behavior (Volume 3 §1) as a quality regression, not just a UX curiosity.

## 6. Performance Testing

Validates every budget in Volume 11 as an automated regression gate: startup time, RAM (baseline and AI-overhead-attributed), battery impact under sustained background agent load, and network efficiency of cloud LLM calls. Structured as a release-blocking gate per Volume 11 §9, not an advisory report.

## 7. Accessibility Testing

Validates the WCAG 2.2 AA baseline (Volume 9 §9, Volume 10 §12) across all screens, with particular attention to the two core trust screens (Section 2) since accessibility gaps there directly undermine the product's Transparency and Approval guarantees for affected users, not just general usability.

## 8. Offline Mode Testing

Validates the degradation behavior specified in Volume 11 §8: classic browsing continuity offline, on-device AI features continuing to function, cloud-dependent features failing informatively rather than opaquely, and correct resumption/sync behavior when connectivity returns (including any Task/Automation state that was queued while offline).

## 9. Crash Recovery Testing

Validates Browser Runtime session recovery (Volume 2) and the AI-layer complement to it — Task-layer memory-based resumption (Volume 5 §1, §16) — including the specific case of a crash mid-Execute-Mode-task: verifying the Execution Timeline accurately reflects the last completed step, no orphaned irreversible action was left ambiguously in-flight, and re-planning on resume correctly accounts for partial completion rather than restarting or double-executing a step.

## 10. Stress Testing

- **Multi-agent load:** many concurrent agents/tasks across many tabs/profiles, verifying isolation (Section 4) and resource budgets (Volume 11 §2) hold under load rather than only in single-agent testing.
- **Automation scale testing:** large numbers of standing automations (Volume 4 §9) monitoring conditions concurrently, verifying request-budget enforcement (Volume 2 §7) and graceful degradation rather than the monitoring layer itself becoming a performance or reliability liability.
- **Adversarial scale:** repeated/sustained injection-pattern attempts, verifying the Security Agent's detection (Volume 4 §10, Volume 10 §11) and the architectural prevention (Volume 3 §12) both hold under sustained pressure, not just isolated single-attempt test cases.

---

## 11. Release Gating Summary

A release ships only when: functional and UI tests pass at the defined coverage threshold, the security suite finds no unresolved critical/high finding, agent and AI evaluation suites show no regression against the previous release's baseline scores, performance budgets (Volume 11) are met, accessibility baseline is met, and crash-recovery/offline behavior is verified for every mode (Explore/Assist/Execute). Any exception to this gate requires explicit, documented sign-off at a level above the individual feature team — there is no default "ship with a known gap" path for the categories in this volume.

---

*End of Volume 12 and of this PRD's core volumes. Together, Volumes 1–12 specify the vision, architecture, runtime, feature surface, platform, UX, security, performance, and validation strategy for the AI-Native Operating Browser as a single coherent source of truth.*
