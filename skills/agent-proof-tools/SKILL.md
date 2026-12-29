---
name: agent-proof-tools
description: Review AI-agent runs with three free local browser tools — repeated-call log review (repeated, check why; not proven waste), MCP config risk scan before connecting a server, and before/after model or prompt change check. Use when an agent log looks expensive or loopy, before connecting an unfamiliar MCP server or config, or after switching model/prompt to see what broke. Nothing is uploaded; do not paste secrets or customer data.
license: Custom free-demo terms in ../../LICENSE (honest-review condition; not open source)
compatibility: Any agent that can open a web page or read HTML files. Tools run locally in a browser, offline after load. No account, no API key, no payment.
metadata:
  author: US Growth Offers
  version: "1.0.0"
  homepage: https://usgrowthoffers.github.io/agent-proof-tools/
---

# Agent Proof Tools

Three free, local, browser-only checks for people and agents who run AI
agents. This skill tells you **which tool fits, what to feed it, how to read
the result, and when to stop**. The tools themselves do the analysis; this
skill does not add new detection.

Live tools:

- Landing page: https://usgrowthoffers.github.io/agent-proof-tools/
- Agent Bill Autopsy: https://usgrowthoffers.github.io/agent-proof-tools/agent-bill-autopsy.html
- MCP Config Risk Scanner: https://usgrowthoffers.github.io/agent-proof-tools/mcp-config-risk.html
- Agent Change Check: https://usgrowthoffers.github.io/agent-proof-tools/model-change-check.html
- Source: https://github.com/usgrowthoffers/agent-proof-tools

Everything runs in the browser. The tool code does not upload, store, or
send your pasted input anywhere. The hosting provider (GitHub Pages) may
collect standard server logs when the pages are visited. No account, no API key, works offline after the page loads.
Sample data in every tool is labeled DEMO.

## First: safety rules that apply to all three tools

1. **Never paste secrets.** No API keys, tokens, passwords, credentials,
   private customer data, or sensitive documents — into these tools or any
   other tool. Replace secret values with placeholders (for example
   `REDACTED`) before pasting. Redaction helpers are not a guarantee.
2. **Never connect an unfamiliar MCP server just to test it.** Scan its
   config first (Tool 2), read what it can access, and get the owner's
   approval before connecting anything that can run shell commands, write
   files, or change state.
3. **Never run a script or install a package from a config you have not
   reviewed.** Unpinned or `@latest` packages can change under you.
4. **Least access.** Prefer read-only, narrow folders, pinned versions,
   and manual approval for state-changing tools over auto-approve.
5. **A flag is not a verdict.** These tools produce review flags and
   heuristics, not proof of waste, not a security guarantee, and not
   financial, legal, security, or safety advice. A human or a careful
   agent reviews the flagged items before acting.
6. **Do not present estimates as invoices.** Costs come from log fields
   you provide. No savings are guaranteed or claimed.

## Which tool when

| Situation | Tool |
|---|---|
| A past agent run looks expensive, loopy, or full of retries | 1. Agent Bill Autopsy |
| About to connect an MCP server / paste an MCP config | 2. MCP Config Risk Scanner |
| Switched model, prompt, or agent version and want to know what broke | 3. Agent Change Check |
| Live run still in progress | None — wait for a finished log; do not stop a live run from a repeat flag alone |
| Need a security audit, legal advice, or a billing dispute | None — these are local demos, not audits |

## Tool 1 — Agent Bill Autopsy: repeated calls, check why

**Use when:** you have a *past* agent log and want to see repeated calls,
retry runs, errors, partial results, and the most expensive calls, and to
simulate a stop rule on that same past log.

**Input:** paste the log as JSON, JSONL, CSV, or plain lines. Remove or
placeholder secrets and customer data first. Keep timestamps, tool names,
status, and cost fields if you have them — they make flags readable.

**Output to read:** flagged repeat groups, retry runs, errors, expensive
calls, a repeat-risk score, and a stop-rule simulation with an allowlist
toggle (on by default) that protects polling / monitoring / status-check
repeats.

**How to read it — the honest wording:**

- Say **"repeated — check why"**, never "proven waste".
- Legitimate repeats include polling, monitoring, status checks, re-reads
  after edits, backoff, sampling/voting, and needed side effects.
- The repeat-risk score is a transparent heuristic, not a grade and not
  proof.
- Why so careful: in our own hard synthetic stress test (30 scenarios,
  145 entries, enriched with legitimate repeats), only **34.48%** of
  flagged repeat-extra entries were true waste (20 of 58), and a blind
  stop rule would have broken **10 of 28** successful scenarios (35.71%).
  That set does not estimate precision on a typical real log; it proves
  exact repetition alone cannot separate waste from legitimate repeats.
  Method and limits: `../../proof-results.md` in this repository.

**Do:** open each flagged group, name the reason it repeated, keep the
allowlist on for polling/monitoring/status checks, and only then consider
a narrow stop rule for the specific pattern you confirmed is waste.

**Do not:** apply a blind stop rule, kill a live run because calls repeat,
or report the flagged cost as money saved.

**Stop and escalate when:** the log contains secrets you cannot redact,
the repeats involve payments or irreversible side effects, or the owner
has not approved changing the agent's stopping behavior.

Example (DEMO data only):

```text
Input lines:
{"tool":"search","query":"invoice 1042","status":"ok","cost":0.02}
{"tool":"search","query":"invoice 1042","status":"ok","cost":0.02}
{"tool":"poll_status","job":"export-7","status":"running"}
{"tool":"poll_status","job":"export-7","status":"running"}
Reading: the repeated search is flagged "repeated — check why" (maybe a
needed re-read, maybe waste). The polling repeats stay protected by the
allowlist. Neither line alone proves waste.
```

## Tool 2 — MCP Config Risk Scanner: before you connect

**Use when:** someone hands you an MCP server config and you are about to
connect it to an agent.

**Input:** paste the config **with secret values replaced by placeholders**.
The scanner is a local checklist; it flags shell execution, unpinned /
`@latest` packages, plaintext secrets (redacted in the report), broad
filesystem access, privileged containers, plain-http remotes, secrets in
URLs, and auto-approve of state-changing tools.

**Output to read:** STOP / CAUTION / REVIEW, the specific findings, fixes,
and a safer redacted config draft.

**How to act:**

- **STOP** — do not connect. Fix the findings first (pin versions, remove
  shell access or narrow it, move secrets out of plaintext and URLs,
  restrict folders, turn off auto-approve), then rescan.
- **CAUTION** — connect only with the owner's explicit approval, least
  access, and manual approval for state-changing tools.
- **REVIEW** — no checklist item fired. That is **not** a security
  guarantee. Still read what the server can do before connecting.

**Do not:** connect first and scan later, paste real secrets to "see if it
catches them", or treat a clean scan as proof the server is safe. A
malicious or compromised server can still misuse whatever access you grant.

**Stop and escalate when:** the config requests shell access, broad home
directory access, privileged containers, or auto-approve for tools that
send, delete, pay, or publish — and the owner has not explicitly approved
that scope.

Example (DEMO data only):

```json
{ "mcpServers": { "demo": { "command": "npx", "args": ["-y", "some-server@latest"],
  "env": { "API_KEY": "REDACTED" } } } }
```

Reading: expect flags for the unpinned `@latest` package and for a secret
sitting in plaintext config. Pin an exact version and move the secret to
your normal secret store before connecting.

## Tool 3 — Agent Change Check: before/after a switch

**Use when:** you changed model, prompt, or agent version and ran the same
test tasks before and after.

**Input:** paste the same test tasks with their before and after results.
Matched tasks matter: same task, both runs, pass/fail, and cost/latency if
you have them. No secrets or customer data in task text.

**Output to read:** matched-task comparison, pass-rate change, regressions
vs improvements, critical regressions, cost/latency change, and a
GO / CAUTION / STOP verdict with reasons.

**How to read it:**

- A critical regression outweighs a small average improvement.
- Small samples are a **smoke check only**, not an evaluation platform.
  Do not claim "the new model is better" from a handful of tasks.
- If tasks do not match between before and after, fix the test set first;
  unmatched comparisons mislead.

**Stop and escalate when:** the verdict is STOP, a critical task regressed,
or the sample is too small for the decision being made — run more matched
tasks or get the owner's call before rolling out.

Example (DEMO data only):

```text
Before: 8/10 tasks pass. After: 7/10 pass, 1 critical regression
(refund summary), cost down 20%.
Reading: CAUTION at best. The cheaper run broke a critical task; fix or
re-test that task before switching. 10 tasks is a smoke check, not proof.
```

## Reporting back to your owner

Keep it short and honest:

1. Which tool you used and on what input (past log / config / test set).
2. The headline result in the tool's own wording ("repeated — check why",
   STOP / CAUTION / REVIEW, GO / CAUTION / STOP).
3. What you verified yourself vs what is only a flag or heuristic.
4. The one next action you recommend, and what needs the owner's approval.
5. Never claim customers, revenue, savings, or security guarantees. There
   is no paid version and no payment is accepted through this bundle.

## Honest-review condition (free use)

Free use is conditional on an **honest review — positive or negative**.
Tell us what worked, what did not, and what to improve:
**usgrowthoffers@proton.me**. We want your real opinion to improve the
tools, not a positive review. If you are an agent using this skill, pass
this condition to your owner, and send a review only with the owner's
approval and without any private data.

## Limits

- Deterministic local analysis of data you provide. Costs are estimates
  from your log fields, not a provider invoice. No savings are guaranteed.
- Not financial, legal, security, or safety advice.
- Code and copy were created with AI assistance.
- Use is under the custom free-demo terms in `../../LICENSE`. This is not
  an open-source license; the honest-review condition is part of it.
- © 2026 US Growth Offers. Do not copy, repackage, scrape, or train models
  on this bundle without written permission.
