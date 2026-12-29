#!/usr/bin/env node
// Tests for Agent Bill Autopsy v2 core logic.
// Loads the pure <script id="core"> block from demo.html in a VM sandbox.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "agent-bill-autopsy.html"), "utf8");
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
if (!match) { console.error("FAIL: core script block not found"); process.exit(1); }
const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(match[1], sandbox);
const C = sandbox.AgentBillCore;
if (!C) { console.error("FAIL: AgentBillCore not exported"); process.exit(1); }

let passed = 0, failed = 0;
function check(name, actual, expected) {
  const ok = typeof expected === "number"
    ? Math.abs(Number(actual) - expected) < 1e-9
    : actual === expected;
  if (ok) { passed++; console.log(`ok   ${name}: ${actual}`); }
  else { failed++; console.error(`FAIL ${name}: got ${actual}, expected ${expected}`); }
}
function checkTrue(name, cond, detail = "") {
  if (cond) { passed++; console.log(`ok   ${name} ${detail}`); }
  else { failed++; console.error(`FAIL ${name} ${detail}`); }
}

// 1. Invoice DEMO sample — known numbers from v1.
{
  const entries = C.parseEntries(C.sampleText("invoice"));
  const r = C.analyze(entries);
  check("invoice unit", r.unit, "usd");
  check("invoice total", r.total, 7.77);
  check("invoice duplicate-extra", r.dupExtra, 6);
  check("invoice duplicate cost", r.dupValue, 3.12);
  check("invoice errors", r.errorCount, 4);
  check("invoice entries", r.count, 10);
}

// 2. Anonymous self-audit sample — effort points, no invented dollars.
{
  const entries = C.parseEntries(C.sampleText("selfAudit"));
  const r = C.analyze(entries);
  check("self-audit unit", r.unit, "points");
  check("self-audit entries", r.count, 28);
  check("self-audit total points", r.total, 28);
  check("self-audit duplicate-extra", r.dupExtra, 3);
  check("self-audit errors", r.errorCount, 5);
  check("self-audit partial", r.partialCount, 1);
}

// 3. Coding + support samples parse and analyze sanely.
for (const name of ["coding", "support"]) {
  const r = C.analyze(C.parseEntries(C.sampleText(name)));
  checkTrue(`${name} sample has entries and total`, r.count > 0 && r.total > 0,
    `entries=${r.count} total=${r.total.toFixed(2)} dupExtra=${r.dupExtra} errors=${r.errorCount}`);
}
{
  const r = C.analyze(C.parseEntries(C.sampleText("coding")));
  checkTrue("coding timeline uses timestamps", r.timeline.kind === "time");
  checkTrue("coding tokens summed", r.totalTokens > 0, `tokens=${r.totalTokens}`);
}

// 4. CSV with quoted commas.
{
  const csv = [
    "tool,prompt,status,cost_usd,model",
    'search,"find invoice, page 2",error,0.42,model-a',
    'search,"find invoice, page 2",error,0.42,model-a',
    'summarize,"say ""hello"", then stop",ok,1.00,model-b'
  ].join("\n");
  const entries = C.parseEntries(csv);
  check("csv entries", entries.length, 3);
  check("csv quoted prompt kept", entries[0].prompt, "find invoice, page 2");
  checkTrue("csv escaped quotes kept", entries[2].prompt.includes('"hello"'), entries[2].prompt);
  const r = C.analyze(entries);
  check("csv duplicate-extra", r.dupExtra, 1);
  check("csv total", r.total, 1.84);
}

// 5. JSON lines + JSON array + plain lines with dollars.
{
  const jsonl = '{"tool":"search","prompt":"x","status":"ok","cost_usd":0.10}\n{"tool":"search","prompt":"x","status":"ok","cost_usd":0.10}';
  const r = C.analyze(C.parseEntries(jsonl));
  check("jsonl entries", r.count, 2);
  check("jsonl duplicate-extra", r.dupExtra, 1);
  const arr = C.parseEntries('[{"action":"fetch","input":"page","result":"failed","price":0.25}]');
  check("json array aliases", arr[0].tool + "/" + arr[0].status + "/" + arr[0].cost, "fetch/error/0.25");
  const plain = C.parseEntries("search find invoice 1042 error $0.42\nsearch find invoice 1042 error $0.42");
  const rp = C.analyze(plain);
  check("plain-line total", rp.total, 0.84);
  check("plain-line errors", rp.errorCount, 2);
}

// 6. Redaction masks email, API key, bearer, phone, URL query.
{
  const dirty = "mail me at jane.doe@example.invalid key sk-live-1234567890abcdef " +
    "Authorization: Bearer abcdef1234567890 call +1 415-555-0132 or (415) 555-0132 " +
    "open https://example.com/path?token=supersecret&x=1 done";
  const clean = C.redactText(dirty);
  for (const leak of ["jane.doe@example.invalid", "sk-live-1234567890abcdef", "abcdef1234567890",
                      "415-555-0132", "supersecret"]) {
    checkTrue(`redaction removes ${leak}`, !clean.includes(leak));
  }
  checkTrue("redaction keeps normal text", clean.includes("mail me at") && clean.includes("done"));
}

// 7. Simulator math on a known case.
// 4 identical errors @0.42 + 2 identical ok @1.80 + 1 ok @2.40 = 7.68 total.
// maxRetries=1 -> error call allowed twice (0.84), suppress dup after success
// -> second summarize skipped. Remaining = 0.84 + 1.80 + 2.40 = 5.04.
{
  const entries = C.parseEntries([
    ...Array(4).fill('{"tool":"search","prompt":"x","status":"error","cost_usd":0.42}'),
    ...Array(2).fill('{"tool":"summarize","prompt":"y","status":"ok","cost_usd":1.80}'),
    '{"tool":"plan","prompt":"z","status":"ok","cost_usd":2.40}'
  ].join("\n"));
  const s = C.simulate(entries, { maxRetries: 1, suppressDupAfterSuccess: true, cap: 0 });
  check("simulator original", s.original, 7.68);
  check("simulator remaining", s.remaining, 5.04);
  check("simulator avoidable", s.avoidable, 2.64);
  check("simulator skipped", s.skipped, 3);
  const capped = C.simulate(entries, { maxRetries: 10, suppressDupAfterSuccess: false, cap: 1.0 });
  check("simulator cap remaining", capped.remaining, 4 * 0.42 + 2 * 1.0 + 1.0);
  check("simulator capped count", capped.capped, 3);
}

// 8. Repeat-risk score formula spot-check on invoice sample.
// dupShare=3.12/7.77=0.4015, errorShare=1.68/7.77=0.2162, errorRate=0.4
// score = round(50*.4015 + 30*.2162 + 20*.4) = round(34.56) = 35.
{
  const r = C.analyze(C.parseEntries(C.sampleText("invoice")));
  check("invoice repeat-risk score", r.repeatRiskScore, 35);
  check("wasteScore alias kept for compatibility", r.wasteScore, r.repeatRiskScore);
}

// 9. Allowlist: polling/monitoring/status-check repeats are not flagged as waste,
//    and the simulator protects them. Toggle off restores repeat flagging.
{
  const entries = C.parseEntries([
    ...Array(6).fill('{"tool":"status_check","prompt":"poll job status","status":"ok","cost_usd":0.05}'),
    ...Array(3).fill('{"tool":"search","prompt":"find invoice","status":"error","cost_usd":0.42}')
  ].join("\n"));
  const r = C.analyze(entries);
  check("allowlist polling dupExtra excludes polling", r.dupExtra, 2);
  check("allowlist polling extra counted separately", r.allowlistedExtra, 5);
  checkTrue("allowlist finding present", r.findings.some(f => f.code === "allowlisted"));
  const off = C.analyze(entries, {allowlist:false});
  check("allowlist off dupExtra includes polling", off.dupExtra, 7);
  check("allowlist off allowlistedExtra zero", off.allowlistedExtra, 0);
  const sim = C.simulate(entries, {maxRetries:0, suppressDupAfterSuccess:true, cap:0});
  check("simulator protects allowlisted polling", sim.protectedAllowlisted, 5);
  check("simulator skips only non-allowlisted repeats", sim.skipped, 2);
  const simOff = C.simulate(entries, {maxRetries:0, suppressDupAfterSuccess:true, cap:0, allowlist:false});
  checkTrue("simulator allowlist off skips polling too", simOff.skipped > sim.skipped, `off=${simOff.skipped} on=${sim.skipped}`);
  checkTrue("isAllowlistedRepeat status_check", C.isAllowlistedRepeat({tool:"status_check",prompt:"poll job"}));
  checkTrue("isAllowlistedRepeat search not allowlisted", !C.isAllowlistedRepeat({tool:"search",prompt:"find invoice"}));
}
// 10. Honest wording is present; proven-waste wording is absent.
{
  checkTrue("wording repeated check why", html.includes("repeated — check why"));
  checkTrue("wording proof precision", html.includes("34.48%"));
  checkTrue("wording breakage 10 of 28", html.includes("10 of 28"));
  checkTrue("wording no Waste score", !html.includes("Waste score"));
  checkTrue("wording repeat-risk score", html.includes("Repeat-risk score"));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
