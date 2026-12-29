#!/usr/bin/env node
import {readFileSync} from "node:fs";import {dirname,join} from "node:path";import {fileURLToPath} from "node:url";import vm from "node:vm";
const here=dirname(fileURLToPath(import.meta.url));const html=readFileSync(join(here,"mcp-config-risk.html"),"utf8");
const m=html.match(/<script id="core">([\s\S]*?)<\/script>/);if(!m){console.error("FAIL core not found");process.exit(1)}
const sb={console};vm.createContext(sb);vm.runInContext(m[1],sb);const C=sb.McpRiskCore;
let p=0,f=0;const eq=(n,a,e)=>{const ok=a===e;ok?p++:f++;console.log((ok?"ok  ":"FAIL")+" "+n+": "+a+(ok?"":" expected "+e))};
const ok=(n,c,d="")=>{c?p++:f++;console.log((c?"ok  ":"FAIL")+" "+n+" "+d)};
const risky=C.analyze(C.parseConfig(C.sampleText("risky")));
eq("risky servers",risky.servers.length,3);eq("risky verdict",risky.verdict,"STOP");
ok("risky maxScore>=60",risky.maxScore>=60,"score="+risky.maxScore);
ok("risky shell finding",risky.findings.some(x=>x.code==="shell"));
ok("risky secret finding",risky.findings.some(x=>x.code==="secret-env"));
ok("risky auto-approve",risky.findings.some(x=>x.code==="auto-approve"));
ok("risky broad fs",risky.findings.some(x=>x.code==="broad-fs"));
ok("safer redacts secret",!JSON.stringify(risky.safer).includes("sk-live-1234567890"));
ok("safer redacts token url",!JSON.stringify(risky.safer).includes("demo-token-456"));
const safer=C.analyze(C.parseConfig(C.sampleText("safer")));
eq("safer verdict",safer.verdict,"REVIEW");eq("safer critHigh",safer.critHigh,0);eq("safer maxScore",safer.maxScore,0);
const mixed=C.analyze(C.parseConfig(C.sampleText("mixed")));
ok("mixed latest finding",mixed.findings.some(x=>x.code==="latest"));
eq("mixed verdict",mixed.verdict,"CAUTION");
const vs=C.parseConfig(JSON.stringify({servers:{a:{command:"node",args:["x.js"]}}}));
eq("vscode servers format",vs.length,1);
const arr=C.parseConfig(JSON.stringify([{name:"a",url:"https://example.invalid/mcp",headers:{Authorization:"${T}"}}]));
eq("array format",arr.length,1);eq("array verdict",C.analyze(arr).verdict,"REVIEW");
console.log(`\n${p} passed, ${f} failed`);process.exit(f?1:0);
