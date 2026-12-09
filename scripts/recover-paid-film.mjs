import {neon} from "@neondatabase/serverless";
const id="52a0199c-8e9d-4022-9c51-58499b60e3dd",model="alibaba/happy-wan/text-to-video";
const log=x=>console.log("FAL_RECOVERY "+JSON.stringify(x));
async function main(){
 const key=process.env.FAL_KEY?.trim(),db=process.env.DATABASE_URL;if(!key||!db){log({status:"not_configured"});return}
 const sql=neon(db),auth=key.startsWith("Key ")?key:"Key "+key;
 const [order]=await sql`SELECT * FROM public.falcon_orders WHERE id=${id}`;
 if(!order||order.state!=="submission_review"||order.error_code!=="submission_unconfirmed"||!order.signature||order.request_id||order.refund_signature||order.refund_at||order.amount.toString()!=="500000"||order.currency!=="USDC"){log({status:"not_eligible",state:order?.state});return}
 // Recheck history, never send a new provider request if a matching request is known.
 const h=await fetch("https://api.fal.ai/v1/models/requests/by-endpoint?endpoint_id="+encodeURIComponent(model)+"&start="+encodeURIComponent("2026-12-09T12:24:00Z")+"&expand=payloads&limit=100",{headers:{Authorization:auth},signal:AbortSignal.timeout(10000)});
 if(!h.ok){log({status:"history_unavailable",http:h.status});return}
 const history=await h.json();if(!Array.isArray(history.items)||history.has_more||history.items.length){log({status:"history_requires_review",count:history.items?.length});return}
 // One atomic claim for this previously paid order; no wallet or new quote.
 const [claimed]=await sql`UPDATE public.falcon_orders SET state='submitting',error_code='recovery_attempted',refund_requested_at=NULL,updated_at=now() WHERE id=${id} AND state='submission_review' AND error_code='submission_unconfirmed' AND signature IS NOT NULL AND request_id IS NULL AND refund_signature IS NULL AND refund_at IS NULL RETURNING *`;
 if(!claimed){log({status:"already_claimed"});return}
 let status=0,requestId=null;
 try{const r=await fetch("https://queue.fal.run/"+model,{method:"POST",headers:{Authorization:auth,"Content-Type":"application/json"},body:JSON.stringify({prompt:claimed.prompt,resolution:claimed.resolution,duration:claimed.duration,aspect_ratio:claimed.aspect,audio:true,enable_safety_checker:true}),signal:AbortSignal.timeout(15000)});status=r.status;const body=await r.json().catch(()=>null);if(r.ok&&typeof body?.request_id==="string"&&/^[a-zA-Z0-9_-]{8,128}$/.test(body.request_id))requestId=body.request_id;
 if(requestId){await sql`UPDATE public.falcon_orders SET state='queued',request_id=${requestId},error_code=NULL,updated_at=now() WHERE id=${id} AND state='submitting' AND error_code='recovery_attempted'`;log({status:"queued",http:status,requestId});return}
 const codes=Array.isArray(body?.detail)?body.detail.slice(0,6).map(x=>({location:Array.isArray(x.loc)?x.loc.map(v=>String(v).slice(0,50)):[],type:String(x.type||"").slice(0,60)})):[];log({status:"provider_rejected_or_unconfirmed",http:status,validation:codes});
 }catch(e){log({status:"provider_unconfirmed",http:status,error:e.name})}
 await sql`UPDATE public.falcon_orders SET state='submission_review',error_code=${status?"provider_http_"+status:"recovery_unconfirmed"},refund_requested_at=COALESCE(refund_requested_at,now()),updated_at=now() WHERE id=${id} AND state='submitting' AND error_code='recovery_attempted'`;
}
main().catch(e=>log({status:"recovery_error",error:e.name}));
