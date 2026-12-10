import test from "node:test";
import assert from "node:assert/strict";
import {progress,fundingHint} from "../app/lib/creator-progress.mjs";
test("recorded order transitions never imply final payment from a signature",()=>{
 for(const state of ["quoted","wallet_pending","payment_pending","payment_failed","payment_review"]){const p=progress({state,signature:"test"});assert.equal(p.verified,false);assert.ok(p.done<3)}
 assert.equal(progress({state:"payment_pending",signature:"test"}).active,2);
 assert.equal(progress({state:"paid"}).done,3);
 assert.equal(progress({state:"queued"}).active,3);
 assert.equal(progress({state:"ready"}).done,5);
 assert.equal(progress({state:"payment_failed"}).active,-1);
 assert.equal(progress({state:"submission_review"}).stopped,true);
 assert.equal(progress({state:"queued",refund_requested_at:"now"}).active,-1);
});
test("balance guidance distinguishes native USDC shortage, split accounts and SOL fees",()=>{
 const f={solLamports:"10000000",usdcTotal:"1000000",usdcSingleAccount:"400000"};
 assert.match(fundingHint(f,"USDC",50),/split/);
 assert.match(fundingHint(f,"USDC",200),/Not enough/);
 assert.match(fundingHint({...f,solLamports:"0"},"SOL",50),/Add SOL/);
 assert.match(fundingHint(f,"SOL",50),/Snapshot|snapshot/);
 assert.match(fundingHint(null,"USDC",50),/Check wallet/);
});
