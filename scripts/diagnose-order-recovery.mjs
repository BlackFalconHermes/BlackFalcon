// Explicit operator-only read-only diagnostic. Not part of normal builds.
import {neon} from "@neondatabase/serverless";
import {connection,wallet,inspectRecoveryCandidate,receivedPayment,isId} from "../app/lib/payments.js";
const id=process.argv[2];if(!isId(id))throw Error("Order ID required");
const sql=neon(process.env.DATABASE_URL);
const [o]=await sql`SELECT * FROM public.falcon_orders WHERE id=${id}`;
if(o){try{const c=await connection(),height=await c.getBlockHeight("finalized"),recent=await c.getSignaturesForAddress(wallet(o.payer),{limit:100},"finalized");const since=Date.parse(o.created_at)/1000-30;const possible=recent.filter(x=>x.memo?.includes("BlackFalcon:"+o.id)||(!x.memo&&(!x.blockTime||x.blockTime>=since)));const checked=[];for(const x of possible.slice(0,12)){const v=await inspectRecoveryCandidate(c,o,x.signature,"finalized");checked.push({kind:v.kind,memo:Boolean(x.memo?.includes("BlackFalcon:"+o.id)),...(v.kind==="match"?{signature:x.signature,received:receivedPayment(o,v.tx)}:{})})}console.log("RECOVERY_CHECK "+JSON.stringify({expired:height>Number(o.last_valid_height)+150,historyComplete:recent.length<100||(recent[99].blockTime&&recent[99].blockTime<since),candidates:possible.length,checked}));}catch(e){console.log("RECOVERY_CHECK "+JSON.stringify({error:e?.name,code:typeof e?.code==="number"?e.code:null}))}}
