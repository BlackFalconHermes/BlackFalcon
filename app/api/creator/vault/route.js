import {neon} from "@neondatabase/serverless";
import {authenticatedUser} from "../../../lib/creator-auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","Vary":"Authorization","X-Content-Type-Options":"nosniff"}});
async function access(req){
 const user=await authenticatedUser(req);
 if(!user.owner)return {response:json({error:user.error},user.status)};
 if(!process.env.DATABASE_URL)return {response:json({error:"Creator vault unavailable"},503)};
 const sql=neon(process.env.DATABASE_URL);
 await sql`CREATE TABLE IF NOT EXISTS public.falcon_creator_films (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id text NOT NULL, title text NOT NULL, prompt text NOT NULL, state text NOT NULL DEFAULT 'draft', created_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT creator_title_length CHECK (length(title) BETWEEN 1 AND 64), CONSTRAINT creator_prompt_length CHECK (length(prompt) BETWEEN 1 AND 2000))`;
 await sql`CREATE INDEX IF NOT EXISTS falcon_creator_films_owner_idx ON public.falcon_creator_films(owner_id, created_at DESC)`;
 return {owner:user.owner,sql};
}
export async function GET(req){
 try{const a=await access(req);if(a.response)return a.response;
  const films=await a.sql`SELECT id,title,prompt,state,created_at FROM public.falcon_creator_films WHERE owner_id=${a.owner} ORDER BY created_at DESC LIMIT 100`;
  return json({films,generationEnabled:false});
 }catch{console.error("Creator vault read failed");return json({error:"Vault unavailable"},502)}
}
export async function POST(req){
 try{const a=await access(req);if(a.response)return a.response;
  if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Expected JSON"},415);
  if(Number(req.headers.get("content-length")||0)>12000)return json({error:"Request too large"},413);
  const raw=await req.text();if(raw.length>12000)return json({error:"Request too large"},413);
  let b;try{b=JSON.parse(raw)}catch{return json({error:"Invalid JSON"},400)}
  if(!b||typeof b.title!=="string"||typeof b.prompt!=="string"||!b.title.trim()||b.title.length>64||!b.prompt.trim()||b.prompt.length>2000)return json({error:"Provide a title and creative brief"},400);
  const [film]=await a.sql`INSERT INTO public.falcon_creator_films(owner_id,title,prompt) SELECT ${a.owner},${b.title.trim()},${b.prompt.trim()} WHERE (SELECT count(*) FROM public.falcon_creator_films WHERE owner_id=${a.owner})<100 RETURNING id,title,prompt,state,created_at`;
  return film?json({film},201):json({error:"Vault limit reached"},409);
 }catch{console.error("Creator draft write failed");return json({error:"Vault unavailable"},502)}
}
export async function DELETE(req){
 try{const a=await access(req);if(a.response)return a.response;
  const id=new URL(req.url).searchParams.get("id");
  if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return json({error:"Invalid draft identifier"},400);
  const [film]=await a.sql`DELETE FROM public.falcon_creator_films WHERE id=${id} AND owner_id=${a.owner} AND state='draft' RETURNING id`;
  return film?json({deleted:true}):json({error:"Draft not found"},404);
 }catch{console.error("Creator draft delete failed");return json({error:"Vault unavailable"},502)}
}
