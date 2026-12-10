import {authenticatedUser} from "../../../lib/creator-auth";
import {connection,json,walletFunds} from "../../../lib/payments";
export const runtime="nodejs";export const dynamic="force-dynamic";export const maxDuration=20;
export async function GET(req){
 const u=await authenticatedUser(req);if(!u.owner)return json({error:u.error},u.status);
 try{return json(await walletFunds(await connection(),u.address))}catch(e){console.warn("Wallet funding check unavailable",{name:e?.name,code:typeof e?.code==="number"?e.code:null});return json({error:"Wallet balance check temporarily unavailable. Checkout still verifies exact funds before approval."},503)}
}
