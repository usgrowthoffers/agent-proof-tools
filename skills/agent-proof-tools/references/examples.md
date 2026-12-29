# Examples (DEMO data only)

All data below is invented DEMO data. Never paste real secrets or customer
data into the tools.

## 1. Repeated calls — check why

```text
{"tool":"search","query":"invoice 1042","status":"ok","cost":0.02}
{"tool":"search","query":"invoice 1042","status":"ok","cost":0.02}
{"tool":"poll_status","job":"export-7","status":"running"}
{"tool":"poll_status","job":"export-7","status":"done"}
```

Reading: the repeated search is flagged "repeated — check why". It may be
a needed re-read after an edit, or waste; the flag alone cannot tell. The
polling repeats are legitimate and stay protected by the allowlist toggle.
In our hard synthetic stress test only 34.48% of flagged repeat-extra
entries were true waste, and a blind stop rule broke 10 of 28 successful
scenarios — so review each group before changing any stopping behavior.

## 2. MCP config scan

```json
{ "mcpServers": { "demo": { "command": "npx",
  "args": ["-y", "some-server@latest"],
  "env": { "API_KEY": "REDACTED" } } } }
```

Reading: expect flags for the unpinned `@latest` package and a secret in
plaintext config. Pin an exact version, move the secret to a secret store,
narrow filesystem access, and keep manual approval for state-changing
tools. A REVIEW result is not a security guarantee.

## 3. Before/after change check

```text
Before: 8/10 tasks pass.
After:  7/10 tasks pass, 1 critical regression, cost down 20%.
```

Reading: CAUTION at best. A critical regression outweighs a cost saving,
and 10 tasks is a smoke check, not an evaluation. Re-test the critical
task with more matched cases before rolling out.

## Honest review

Free use is conditional on an honest review — positive or negative:
usgrowthoffers@proton.me. Send only with the owner's approval and without
private data.
