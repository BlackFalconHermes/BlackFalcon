import { neon } from "@neondatabase/serverless";
export const runtime="nodejs";
export const dynamic="force-dynamic";
let cached,expires=0,inFlight;
async function check(){
  const configured=Boolean(process.env.DATABASE_URL);
  let database=configured?"unavailable":"not_configured";
  if(configured){try{const sql=neon(process.env.DATABASE_URL);const rows=await sql.query("SELECT 1 AS ok",[],{fetchOptions:{signal:AbortSignal.timeout(5000)}});if(Number(rows[0]?.ok)===1)database="reachable"}catch{}}
  return {service:"Black Falcon",release:"founder",database,creatorAccess:process.env.DATABASE_URL&&(process.env.FALCON_WALLET_AUTH_SECRET||process.env.FALCON_ACCESS_KEY)?.length>=32?"configured_not_live_tested":"not_configured",studioAccess:process.env.FALCON_ACCESS_KEY?.length>=32?"configured":"not_configured",videoGeneration:process.env.FAL_KEY?"configured_not_live_tested":"not_configured",agent:process.env.FALCON_AGENT_MODEL?"configured_not_live_tested":"not_configured",mediaPublication:process.env.PINATA_JWT&&process.env.NFT_PUBLICATION_ENABLED==="true"?"configured_not_live_tested":"disabled",payments:process.env.FALCON_PAYMENTS_ENABLED==="true"&&process.env.FALCON_TREASURY_ADDRESS?"configured_not_live_tested":"disabled",network:"solana-mainnet",checkedAt:new Date().toISOString()};
}
export async function GET(){
 if(!cached||Date.now()>=expires){if(!inFlight)inFlight=check().then(r=>{cached=r;expires=Date.now()+60000;return r}).finally(()=>{inFlight=undefined});await inFlight}
 return Response.json(cached,{headers:{"Cache-Control":"public, max-age=0, s-maxage=60, stale-while-revalidate=15","X-Content-Type-Options":"nosniff"}});
}
