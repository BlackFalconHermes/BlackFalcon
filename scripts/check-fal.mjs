import {neon} from "@neondatabase/serverless";
const model="alibaba/happy-wan/text-to-video",id="52a0199c-8e9d-4022-9c51-58499b60e3dd";
async function main(){
 const key=process.env.FAL_KEY?.trim();if(!key||!process.env.DATABASE_URL){console.log("FAL_DIAGNOSTIC "+JSON.stringify({configured:false}));return}
 const sql=neon(process.env.DATABASE_URL);const [o]=await sql`SELECT prompt,resolution,duration,aspect,state,updated_at FROM public.falcon_orders WHERE id=${id}`;if(!o){console.log("FAL_DIAGNOSTIC order missing");return}
 const get=async path=>{try{const r=await fetch("https://api.fal.ai/v1/"+path,{headers:{Authorization:key.startsWith("Key ")?key:"Key "+key},signal:AbortSignal.timeout(12000),cache:"no-store"});let data;try{data=await r.json()}catch{}return {status:r.status,data}}catch(e){return {status:0,data:null}}};
 const [billing,hist]=await Promise.all([get("account/billing?expand=credits"),get("models/requests/by-endpoint?endpoint_id="+encodeURIComponent(model)+"&start="+encodeURIComponent("2026-12-09T12:24:00Z")+"&expand=payloads&limit=100")]);
 const balance=billing.data?.credits?.current_balance;const items=Array.isArray(hist.data?.items)?hist.data.items:[];const matches=items.filter(x=>{const p=x.json_input?.input||x.json_input;return p?.prompt===o.prompt&&p?.resolution===o.resolution&&Number(p?.duration)===Number(o.duration)&&p?.aspect_ratio===o.aspect});
 console.log("FAL_DIAGNOSTIC "+JSON.stringify({billingHTTP:billing.status,creditsAtLeastHalfDollar:typeof balance==="number"?balance>=0.5:null,historyHTTP:hist.status,historyCount:items.length,hasMore:hist.data?.has_more??null,matchingRequests:matches.map(x=>({id:x.request_id,status:x.status_code,sentAt:x.sent_at,endedAt:x.ended_at,hasVideo:!!x.json_output?.video?.url})),orderState:o.state}));
}
main().catch(e=>console.log("FAL_DIAGNOSTIC failed "+e.name));
