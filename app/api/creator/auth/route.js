import {randomBytes} from "node:crypto";
import {configured,sessionDb,authSecret,sessionToken} from "../../../lib/creator-auth";
import {makeChallenge,readChallenge,verifyWalletSignature,tokenHash} from "../../../lib/wallet-proof.mjs";
export const runtime="nodejs";export const dynamic="force-dynamic";
const json=(x,status=200)=>Response.json(x,{status,headers:{"Cache-Control":"private, no-store","Vary":"Authorization","X-Content-Type-Options":"nosniff"}});
const ORIGINS=new Set(["https://www.blackfalconhermes.dev","https://blackfalconhermes.dev","https://black-falcon.vercel.app"]);
export async function GET(){return json({provider:"Phantom",network:"solana-mainnet",configured:configured(),authentication:"wallet-message-signature",fee:0})}
export async function POST(req){if(!configured())return json({error:"Wallet authentication is not configured"},503);const origin=req.headers.get("origin");if(!ORIGINS.has(origin))return json({error:"Open Black Falcon on its official domain"},403);if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Expected JSON"},415);if(Number(req.headers.get("content-length")||0)>6000)return json({error:"Request too large"},413);let b;try{const raw=await req.text();if(raw.length>6000)return json({error:"Request too large"},413);b=JSON.parse(raw)}catch{return json({error:"Invalid request"},400)}if(!b||typeof b!=="object")return json({error:"Invalid request"},400);
 try{
 if(b.op==="challenge"){try{return json(makeChallenge(authSecret(),b.address,origin))}catch{return json({error:"Invalid Solana wallet address"},400)}}
 if(b.op==="verify"){let p;try{p=readChallenge(authSecret(),b.challenge,origin);if(!verifyWalletSignature(p,b.signature))return json({error:"Wallet signature could not be verified"},401)}catch{return json({error:"Invalid or expired login challenge. Connect again."},401)}
 const sql=await sessionDb();const token=randomBytes(32).toString("base64url"),expires=new Date(Date.now()+8*3600000).toISOString();const [row]=await sql`INSERT INTO public.falcon_wallet_sessions (nonce,token_hash,wallet_address,expires_at) VALUES (${p.nonce},${tokenHash(token)},${p.address},${expires}) ON CONFLICT DO NOTHING RETURNING nonce`;if(!row)return json({error:"Login challenge already used. Connect again."},409);return json({token,address:p.address,expires})}
 if(b.op==="logout"){const token=sessionToken(req);if(token){const sql=await sessionDb();await sql`UPDATE public.falcon_wallet_sessions SET revoked_at=COALESCE(revoked_at,now()) WHERE token_hash=${tokenHash(token)}`}return json({ok:true})}
 return json({error:"Unknown operation"},400)
 }catch(e){console.error("Wallet authentication failed",e?.name);return json({error:"Wallet sign-in service unavailable. Try again."},503)}
}
