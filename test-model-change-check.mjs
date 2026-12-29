#!/usr/bin/env node
import {readFileSync} from "node:fs";import {dirname,join} from "node:path";import {fileURLToPath} from "node:url";import vm from "node:vm";
const here=dirname(fileURLToPath(import.meta.url));const html=readFileSync(join(here,"model-change-check.html"),"utf8");
const m=html.match(/<script id="core">([\s\S]*?)<\/script>/);if(!m){console.error("FAIL core not found");process.exit(1)}
const sb={console};vm.createContext(sb);vm.runInContext(m[1],sb);const C=sb.ChangeCheckCore;
let p=0,f=0;const eq=(n,a,e)=>{const ok=typeof e==="number"?Math.abs(a-e)<1e-9:a===e;ok?p++:f++;console.log((ok?"ok  ":"FAIL")+" "+n+": "+a+(ok?"":" expected "+e))};
const ok=(n,c,d="")=>{c?p++:f++;console.log((c?"ok  ":"FAIL")+" "+n+" "+d)};
const s=C.sampleText("modelSwitch");const r=C.compare(C.parseResults(s.before),C.parseResults(s.after));
eq("model matched",r.matched,10);eq("model passBefore",r.passBefore,90);eq("model passAfter",r.passAfter,70);
eq("model regressions",r.regressions,3);eq("model improvements",r.improvements,1);
eq("model criticalRegressions",r.criticalRegressions,1);eq("model verdict",r.verdict,"STOP");
ok("model cost fell",r.costPct<-50,"costPct="+r.costPct.toFixed(1));
const s2=C.sampleText("promptChange");const r2=C.compare(C.parseResults(s2.before),C.parseResults(s2.after));
eq("prompt matched",r2.matched,6);eq("prompt passBefore",r2.passBefore,50);eq("prompt passAfter",r2.passAfter,100);
eq("prompt regressions",r2.regressions,0);eq("prompt improvements",r2.improvements,3);
eq("prompt verdict small sample",r2.verdict,"CAUTION");
const csv=C.parseResults('id,pass,cost_usd,latency_ms\n"a, one",true,0.02,1000\nb,false,0.03,1200');
eq("csv rows",csv.length,2);eq("csv quoted id",csv[0].id,"a, one");eq("csv pass",csv[0].pass,true);
const jsonl=C.parseResults('{"id":"x","score":0.9,"cost":0.01}\n{"id":"y","score":0.2,"cost":0.01}');
eq("jsonl rows",jsonl.length,2);eq("jsonl score pass",jsonl[0].pass,true);eq("jsonl score fail",jsonl[1].pass,false);
const un=C.compare(C.parseResults('[{"id":"a","pass":true}]'),C.parseResults('[{"id":"b","pass":true}]'));
eq("unmatched matched",un.matched,0);
console.log(`\n${p} passed, ${f} failed`);process.exit(f?1:0);
