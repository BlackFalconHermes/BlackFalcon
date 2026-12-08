import {createHash,timingSafeEqual} from "node:crypto";
import {neon} from "@neondatabase/serverless";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","Vary":"Authorization","X-Content-Type-Options":"nosniff"}});
const digest=s=>createHash("sha256").update(s).digest();
export async function GET(req){
 const secret=process.env.FALCON_ACCESS_KEY;
 if(!secret||secret.length<32)return json({error:"Founder access unavailable"},503);
 const auth=req.headers.get("authorization")||"";
 if(auth.length>4096||!timingSafeEqual(digest(auth),digest("Bearer "+secret)))return json({error:"Authentication required"},401);
 if(!process.env.DATABASE_URL)return json({error:"Vault unavailable"},503);
 const id=new URL(req.url).searchParams.get("id");
 if(id!==null&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return json({error:"Invalid job identifier"},400);
 try{
  const sql=neon(process.env.DATABASE_URL);
  const [table]=await sql`SELECT to_regclass('public.falcon_jobs') IS NOT NULL AS exists`;
  if(!table.exists)return id?json({error:"Job not found"},404):json({jobs:[]});
  if(id){const [job]=await sql`SELECT id,prompt,resolution,duration,aspect,state,video_url,metadata_uri,asset_name,created_at FROM public.falcon_jobs WHERE id=${id}`;return job?json({job}):json({error:"Job not found"},404)}
  const jobs=await sql`SELECT id,prompt,resolution,duration,aspect,state,video_url,metadata_uri,asset_name,created_at FROM public.falcon_jobs ORDER BY created_at DESC LIMIT 100`;return json({jobs});
 }catch{console.error("Vault read failed");return json({error:"Vault unavailable"},502)}
}
