# Proof results — Agent Bill Autopsy repeat flag

Date: 2026-12-29. Local experiment. Nothing was published as part of the
test; no accounts, no spending, no contact, no personal data, no scraping.

## Headline numbers (SYNTHETIC challenge set)

- Scenarios: **30 synthetic** log scenarios, 145 entries, $40.51 total
  synthetic cost.
- Real/public logs included: **0** — 20–30 labeled real public logs were
  not legitimately obtainable (see Method).
- **Entry precision** (flagged repeat-extra entries that are true waste):
  **34.48%** (20 true positives / 58 flagged).
- **Group precision** (flagged repeat groups containing at least one
  true-waste extra): **45.83%** (11/24).
- **Cost-weighted precision** (true-waste $ / flagged $): **62.56%**
  ($8.65 / $13.83).
- **Entry recall** (true-waste entries flagged): **76.92%** (20/26).
  Misses are paraphrase repeats and premium-model excess, which exact
  matching cannot see.
- True waste in the set: $14.02. Flagged repeat-extra value: $13.83. The
  two errors partly cancel in the total, which makes the headline number
  look more accurate than the underlying flags are.
- Stop-rule simulator (max 2 retries + suppress repeat after success):
  would skip 44 entries, $10.84 "avoidable", of which $8.65 is labeled
  true waste.
- **Successful runs broken:** a conceptual blind stop rule breaks
  **10/28 (35.71%)** of successful scenarios. The simulator itself skips
  necessary entries in 8/28 (28.57%) — fewer, because its key includes
  status, so a success after 3+ errors is kept even though a real agent
  obeying the rule would have stopped before reaching it. The simulator
  therefore *understates* breakage.

## Verdict vs an 80% bar

**Fails the 80% bar** on this synthetic challenge set. The exact-repeat
flag is a triage signal — "repeated, check why" — not proof of waste, and
a blind stop rule would break a material share of successful outcomes.
Do not sell or describe this as a proven savings audit.

Fairness note: this is a deliberately adversarial challenge set, enriched
with legitimate-repeat patterns. It does **not** estimate precision on a
typical real log, where the prevalence of polling/monitoring/sampling
repeats is unknown. What it proves is narrower and still decisive: exact
tool+prompt+status repetition alone cannot distinguish waste from polling,
monitoring, re-reads after edits, backoff, sampling, voting, or
side-effect repeats, so an 80%-correct waste claim is **not established**
and must not be made on this evidence.

## Method

1. Public documentation gives single-response usage examples and field
   shapes, not 20–30 multi-call agent logs with ground-truth waste labels.
   Real session logs are private local files. Community-posted logs would
   require a clear permissive license, consent, and labels; none were
   scraped or copied.
2. Built 30 transparent synthetic scenarios covering: true retry loops,
   duplicate-success waste, legitimate polling, pagination, file re-read
   after edit, legitimate retry that eventually succeeds (early and late),
   cache hits, batch calls, rate-limit backoff, parallel identical calls,
   near-duplicate different prompts, expensive model on a trivial task,
   error then changed-prompt success, partial redo loops, monitoring,
   price tracking, duplicate send, sampling, consensus voting, side-effect
   appends, paraphrase thrashing, pending-poll errors, and a clean log.
3. Labels fixed before running the tool: waste = avoidable repeat/excess
   with no state change, new information, or time-based reason; identical
   errors get first attempt + 2 retries as reasonable exploration;
   eventual success makes retries legitimate after the fact.
4. Ran the actual demo core (`parseEntries` → `analyze` → `simulate`), no
   reimplementation of flagging.
5. Flag = repeat-extra entry (2nd+ occurrence of exact
   tool+prompt+status). Precision/recall at entry level, group level, and
   cost-weighted. Breakage labeled manually per scenario.

## False positives by type (flagged entries labeled legitimate)

| Type | Count |
|---|---:|
| polling | 8 |
| reasonable-retry | 6 |
| transient-retry | 4 |
| state-change | 3 |
| cache | 3 |
| monitoring | 3 |
| sampling | 3 |
| backoff | 2 |
| time-varying | 2 |
| voting | 2 |
| side-effect | 2 |

## What changed in the tool because of this test

- Wording: "duplicate/waste" → **"repeated — check why"** everywhere;
  "waste score" → **repeat-risk score**, labeled a heuristic.
- **Allowlist toggle** (default on): polling / monitoring / status-check
  repeats are not flagged as waste, and the simulator protects them.
- Simulator shows estimated value skipped **and** the breakage warning
  (10/28) next to it. Recommendations require confirming a repeat is not
  legitimate before caching, deduping, or stopping.

## Limits

- Synthetic challenge set, hand-labeled by the same author as the
  scenarios; no inter-rater check, no real-log prevalence. Numbers are a
  stress test, not a market estimate.
- Costs are invented round numbers in public-format fields.
- "Reasonable retry" allowance (initial + 2) is a judgment call matching
  the stop rule; counting all error repeats as waste would raise entry
  precision somewhat but not to 80% (polling/monitoring/sampling false
  positives dominate).
- Breakage labels assume the agent obeys the rule blindly with no
  allowlist. A production rule needs exactly that allowlist, plus
  time-gap and intervening-edit awareness.

## What would be needed to claim 80%

1. Real logs obtained legitimately (own logs, or owners who consent to a
   free audit in exchange for an honest review), labeled with the log
   owner confirming which repeats were waste.
2. Context features before flagging as waste: time gaps, intervening
   state changes/edits, tool-type allowlist (poll/monitor/append),
   cache-cost threshold, sampling/voting intent.
3. Findings worded "repeated call — confirm whether legitimate" until
   precision on real logs is measured.
4. A stop rule shipped only with an allowlist and a breakage simulation
   that counts success-after-retries as broken when retries exceed the cap.
