export const runtime="nodejs";
export const dynamic="force-dynamic";
const MAINNET="5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
const PUBLIC_RPC="https://api.mainnet-beta.solana.com";
let snapshot=null,expires=0,pending;
function heliusEndpoint(){
 const raw=(process.env.HELIUS||"").trim();
 if(/^[A-Za-z0-9_-]{16,128}$/.test(raw))return "https://mainnet.helius-rpc.com/?api-key="+encodeURIComponent(raw);
 try{const u=new URL(raw);if(u.protocol==="https:"&&u.hostname==="mainnet.helius-rpc.com"&&!u.port&&!u.username&&!u.password&&u.pathname==="/"&&u.searchParams.get("api-key"))return u.href}catch{}
 return null;
}
async function rpc(url,method,params=[]){
 const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}),signal:AbortSignal.timeout(5000),redirect:"error",cache:"no-store"});
 if(!r.ok)throw Error("RPC unavailable");const x=await r.json();if(x.error||x.result===undefined)throw Error("RPC error");return x.result;
}
async function readNetwork(){
 const helius=heliusEndpoint(), sources=helius?[["Helius",helius],["Solana public RPC",PUBLIC_RPC]]:[["Solana public RPC",PUBLIC_RPC]];
 for(const [provider,url] of sources){try{
  const genesis=await rpc(url,"getGenesisHash");if(genesis!==MAINNET)continue;
  const [slot,blockHeight]=await Promise.all([rpc(url,"getSlot",[{commitment:"finalized"}]),rpc(url,"getBlockHeight",[{commitment:"finalized"}])]);
  if(!Number.isSafeInteger(slot)||!Number.isSafeInteger(blockHeight)||slot<=0||blockHeight<=0)continue;
  return {network:"solana-mainnet",verified:true,provider,slot,blockHeight,commitment:"finalized",observedAt:new Date().toISOString()};
 }catch{}}
 return {network:"solana-mainnet",verified:false,status:"unavailable"};
}
export async function GET(){
 if(!snapshot||Date.now()>=expires){if(!pending)pending=readNetwork().then(x=>{snapshot=x;expires=Date.now()+(x.verified?60000:15000)}).finally(()=>{pending=undefined});await pending}
 return Response.json(snapshot,{status:snapshot.verified?200:503,headers:{"Cache-Control":snapshot.verified?"public, max-age=0, s-maxage=60, stale-while-revalidate=15":"no-store","X-Content-Type-Options":"nosniff"}});
}
