import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("production UI and backend do not configure localhost or alternative networks",()=>{for(const f of ["app/page.js","app/api/studio/route.js","app/api/health/route.js"]){assert.doesNotMatch(read(f),/https?:\/\/localhost|wss?:\/\/localhost|api\.devnet\.solana\.com|api\.testnet\.solana\.com/)}});
test("public service status is read only and performs a database query",()=>{const s=read("app/api/health/route.js");assert.match(s,/SELECT 1 AS ok/);assert.doesNotMatch(s,/export async function POST|INSERT INTO|DELETE FROM|UPDATE falcon_jobs/);assert.match(s,/configured_not_live_tested/)});
test("founder credentials and publication gate remain server-side",()=>{const s=read("app/api/studio/route.js");assert.match(s,/timingSafeEqual/);assert.match(s,/NFT_PUBLICATION_ENABLED/);assert.match(s,/Invalid access key/);assert.doesNotMatch(read("app/page.js"),/process\.env\.(FAL_KEY|DATABASE_URL|PINATA_JWT)/)});
test("source and disclosure links and real launch CTA exist",()=>{const s=read("app/page.js");assert.match(s,/Launch studio/);assert.match(s,/github\.com\/NeMoTron35\/BlackFalcon/);assert.match(s,/\/security/);assert.match(s,/<ServiceStatus\/>/)});
