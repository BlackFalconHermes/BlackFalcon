import {PrivyClient} from "@privy-io/node";
let client;
export function configured(){return Boolean(process.env.NEXT_PUBLIC_PRIVY_APP_ID&&process.env.PRIVY_APP_SECRET)}
export async function authenticatedUser(req){
 if(!configured())return {status:503,error:"Creator login is not configured"};
 const auth=req.headers.get("authorization")||"";
 if(!auth.startsWith("Bearer ")||auth.length>8192)return {status:401,error:"Sign in required"};
 try{
  client ||= new PrivyClient({appId:process.env.NEXT_PUBLIC_PRIVY_APP_ID,appSecret:process.env.PRIVY_APP_SECRET});
  const claims=await client.utils().auth().verifyAccessToken(auth.slice(7));
  if(typeof claims.user_id!=="string"||!claims.user_id.startsWith("did:privy:")||claims.user_id.length>200)return {status:401,error:"Invalid session"};
  return {owner:claims.user_id};
 }catch{return {status:401,error:"Invalid or expired session"}}
}
