# Agent Proof Tools — free local demos

Three free browser tools for people who run AI agents. Each one runs
**entirely in your browser**: the tool code does not upload, store, or send your pasted input anywhere. The hosting provider (GitHub Pages) may collect standard server logs, such as IP address and browser type, when you visit the pages.
No account, no API key, works offline after the page loads.

This is a **proof bundle**, not a paid product. We make no customer,
revenue, or savings claims. Sample data in every tool is labeled DEMO.

## Live demos

Open the live demos:

- [Landing page](https://usgrowthoffers.github.io/agent-proof-tools/)
- [Agent Bill Autopsy](https://usgrowthoffers.github.io/agent-proof-tools/agent-bill-autopsy.html)
- [MCP Config Risk Scanner](https://usgrowthoffers.github.io/agent-proof-tools/mcp-config-risk.html)
- [Agent Change Check](https://usgrowthoffers.github.io/agent-proof-tools/model-change-check.html)

## Agent Skill

One installable skill teaches an AI agent which tool fits, what to feed it,
how to read the result, and when to stop:
[skills/agent-proof-tools/SKILL.md](skills/agent-proof-tools/SKILL.md)
(Agent Skills format: a folder whose name matches the skill `name`, with
YAML frontmatter and Markdown instructions; short DEMO examples in
[references/examples.md](skills/agent-proof-tools/references/examples.md).)

The skill repeats the same honest limits: a repeat is "repeated — check
why", not proven waste (34.48% precision on our hard synthetic set; a blind
stop rule broke 10 of 28 successful scenarios); never paste secrets or
customer data; never connect an unfamiliar MCP server without scanning its
config and getting the owner's approval; least access; no payment, and free
use stays conditional on an honest review (below).

## The three tools

### 1. Agent Bill Autopsy — repeated calls, check why
Paste a past AI-agent log (JSON, JSONL, CSV, or plain lines). It flags
**repeated calls — check why**, retry runs, errors, partial results, and the
most expensive calls, and simulates a stop rule on the same past log.

A repeat is a flag to review, **not proof of waste**. Polling, monitoring,
status checks, re-reads after edits, backoff, sampling/voting, and needed
side effects can all be legitimate. An allowlist toggle (on by default)
keeps polling/monitoring/status-check repeats from being flagged, and the
simulator protects them. The repeat-risk score is a transparent heuristic,
not a grade and not proof.

### 2. MCP Config Risk Scanner — before you connect a server
Paste an MCP config before connecting it. A local checklist flags shell
execution, unpinned/`@latest` packages, plaintext secrets (redacted in the
report), broad filesystem access, privileged containers, plain-http remotes,
secrets in URLs, and auto-approve of state-changing tools. Output:
STOP / CAUTION / REVIEW with fixes and a safer redacted config draft.
A checklist is not a security guarantee.

### 3. Agent Change Check — before/after a model or prompt switch
Paste the same test tasks before and after a switch. It compares matched
tasks, pass-rate change, regressions vs improvements, critical regressions,
and cost/latency change, with a GO / CAUTION / STOP verdict and reasons.
Small samples are a smoke check only, not an evaluation platform.

## What our own proof test showed (read this before trusting flags)

We stress-tested the repeat flag on a deliberately hard **synthetic** set:
30 scenarios, 145 entries, hand-labeled, enriched with legitimate repeats.

- Only **34.48%** of flagged repeat-extra entries were true waste
  (20 of 58). Group precision 45.83%, cost-weighted 62.56%, recall 76.92%.
- A blind stop rule would have broken **10 of 28** successful scenarios
  (35.71%). The simulator itself skipped necessary entries in 8 of 28.
- False positives were mostly polling (8), reasonable retries (6), and
  transient retries (4).

This set does **not** estimate precision on a typical real log. It proves a
narrower point: exact repetition alone cannot distinguish waste from
polling, monitoring, re-reads, backoff, sampling, voting, or side effects —
so an 80%-correct waste claim is **not established** and we do not make it.
Full method and limits: [proof-results.md](proof-results.md).

## Privacy

- Local only: parsing and analysis happen in your browser. The tool code
  makes no network calls with your input, includes no analytics, and does
  not store your log. The hosting provider (GitHub Pages) may collect
  standard server logs when you visit the pages.
- Still, do not paste secrets, credentials, or customer data into any tool —
  including these. Replace secret values with placeholders first.
- The bill tool can mask emails, keys, phones, and URL queries in results
  and exports. Redaction is a helper, not a guarantee; review before sharing.

## Honest-review condition

Free use is conditional on an **honest review — positive or negative**.
Tell us what worked, what did not, and what to improve:
**usgrowthoffers@proton.me**. We want your real opinion to improve the
tools, not a positive review. There is no paid version and no payment is
accepted through this bundle.

## Limits and terms

- Deterministic local analysis of data you provide. Costs are estimates from
  your log fields, not a provider invoice. No savings are guaranteed.
- Not financial, legal, security, or safety advice. Review outputs before
  acting on them; a stop rule without an allowlist can break successful runs.
- Code and copy were created with AI assistance.
- Use is under the custom free-demo terms in [LICENSE](LICENSE). This is not
  an open-source license; the honest-review condition above is part of it.

## Tests

```bash
node test-agent-bill-autopsy.mjs   # 55 checks
node test-mcp-config-risk.mjs      # 17 checks
node test-model-change-check.mjs   # 21 checks
```

## Copyright

© 2026 US Growth Offers. All rights reserved except the free-demo use
granted in [LICENSE](LICENSE). Do not copy, repackage, scrape, or train
models on this bundle without written permission.
