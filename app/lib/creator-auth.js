import {neon} from "@neondatabase/serverless";
import {tokenHash} from "./wallet-proof.mjs";
export const authSecret=()=>process.env.FALCON_WALLET_AUTH_SECRET||process.env.FALCON_ACCESS_KEY;
export function configured(){return Boolean(process.env.DATABASE_URL&&authSecret()?.length>=32)}
export function sessionToken(req){const auth=req.headers.get("authorization")||"";const m=auth.match(/^Bearer ([A-Za-z0-9_-]{43})$/);return m?.[1]||null}
let ready;
export async function sessionDb(){if(!configured())throw Error("Wallet login unavailable");const sql=neon(process.env.DATABASE_URL);if(!ready){ready=sql`CREATE TABLE IF NOT EXISTS public.falcon_wallet_sessions (nonce text PRIMARY KEY, token_hash char(64) UNIQUE NOT NULL, wallet_address text NOT NULL, expires_at timestamptz NOT NULL, revoked_at timestamptz, created_at timestamptz NOT NULL DEFAULT now())`.catch(e=>{ready=undefined;throw e})}await ready;return sql}
export async function authenticatedUser(req){if(!configured())return {status:503,error:"Creator login is not configured"};const token=sessionToken(req);if(!token)return {status:401,error:"Connect Phantom and sign in"};try{const sql=await sessionDb();const [row]=await sql`SELECT wallet_address FROM public.falcon_wallet_sessions WHERE token_hash=${tokenHash(token)} AND expires_at>now() AND revoked_at IS NULL`;if(!row)return {status:401,error:"Session expired. Connect Phantom again."};return {owner:"solana:"+row.wallet_address,address:row.wallet_address}}catch{return {status:503,error:"Creator session unavailable"}}}
