import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("production UI and backend do not configure localhost or alternative networks",()=>{for(const f of ["app/page.js","app/api/studio/route.js","app/api/health/route.js"]){assert.doesNotMatch(read(f),/https?:\/\/localhost|wss?:\/\/localhost|api\.devnet\.solana\.com|api\.testnet\.solana\.com/)}});
test("public service status is read only and performs a database query",()=>{const s=read("app/api/health/route.js");assert.match(s,/SELECT 1 AS ok/);assert.doesNotMatch(s,/export async function POST|INSERT INTO|DELETE FROM|UPDATE falcon_jobs/);assert.match(s,/configured_not_live_tested/)});
test("founder credentials and publication gate remain server-side",()=>{const s=read("app/api/studio/route.js");assert.match(s,/timingSafeEqual/);assert.match(s,/NFT_PUBLICATION_ENABLED/);assert.match(s,/Invalid access key/);assert.doesNotMatch(read("app/page.js"),/process\.env\.(FAL_KEY|DATABASE_URL|PINATA_JWT)/)});
test("source and disclosure links and real launch CTA exist",()=>{const s=read("app/page.js");assert.match(s,/Launch app/);assert.match(s,/github\.com\/BlackFalconHermes\/BlackFalcon/);assert.match(s,/\/security/);assert.match(s,/<ServiceStatus\/>/)});

test("network endpoint verifies mainnet and has no arbitrary RPC proxy",()=>{const s=read("app/api/network/route.js");assert.match(s,/genesis!==MAINNET/);assert.match(s,/getSlot/);assert.match(s,/getBlockHeight/);assert.doesNotMatch(s,/export async function POST/);assert.match(s,/mainnet\.helius-rpc\.com/)});
test("vault reads require authentication before database access and are private",()=>{const s=read("app/api/vault/route.js");assert.ok(s.indexOf("timingSafeEqual(digest(auth)")<s.indexOf("const sql=neon"));assert.match(s,/private, no-store/);assert.match(s,/401/);assert.doesNotMatch(s,/INSERT INTO|UPDATE public|DELETE FROM/)});

test("creator authentication verifies token and does not trust request identity",()=>{const s=read("app/lib/creator-auth.js");assert.match(s,/token_hash/);assert.match(s,/expires_at>now/);assert.match(s,/revoked_at IS NULL/);assert.match(s,/owner:"solana:"\+row.wallet_address/);assert.doesNotMatch(s,/req.json/);const auth=read("app/api/creator/auth/route.js");assert.match(auth,/verifyWalletSignature/);assert.match(auth,/ON CONFLICT DO NOTHING/);assert.match(auth,/tokenHash\(token\)/)});
test("creator vault is separate and scopes all reads and deletes to verified owner",()=>{const s=read("app/api/creator/vault/route.js");assert.match(s,/authenticatedUser\(req\)/);assert.match(s,/WHERE owner_id=/);assert.match(s,/AND owner_id=/);assert.match(s,/generationEnabled:false/);assert.match(s,/private, no-store/);assert.doesNotMatch(s,/FAL_KEY|fal.queue|falcon_jobs/)});

test("mainnet checkout binds payment to exact signed quote and unique ledger signature",()=>{const s=read("app/lib/payments.js");assert.match(s,/getGenesisHash/);assert.match(s,/message\.serialize\(\)/);assert.match(s,/verify\(null,message,key,sig\)/);assert.match(s,/VersionedTransaction\.deserialize/);assert.match(s,/simulateTransaction/);assert.match(s,/signature text UNIQUE/);assert.match(s,/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/)});
test("paid creator jobs require verified owner and atomic paid claim",()=>{const s=read("app/api/creator/orders/route.js");assert.match(s,/authenticatedUser/);assert.match(s,/owner_id=/);assert.match(s,/state='paid' AND refund_requested_at IS NULL/);assert.match(s,/finalized\(c,o\)/);assert.match(s,/NFT_PUBLICATION_ENABLED/);assert.match(s,/enable_safety_checker:true/)});


test("hero artwork is bundled as a valid WebP asset",()=>{
 const hero=read("app/page.js").match(/<img className="hero-art" src="([^"]+)"/);
 assert.ok(hero,"Homepage must render the hero artwork");
 const image=readFileSync(new URL("../public"+hero[1],import.meta.url));
 assert.equal(image.toString("ascii",0,4),"RIFF");
 assert.equal(image.toString("ascii",8,12),"WEBP");
 assert.equal(image.readUInt32LE(4)+8,image.length);
});


test("header brand artwork is bundled separately from the hero",()=>{
 const header=read("app/page.js").match(/<header\b[^>]*>(.*?)<\/header>/s)?.[1];
 assert.ok(header,"Homepage must render a header");
 const brand=header.match(/<img className="brand-art" src="([^"]+)"/);
 assert.ok(brand,"Header must render the supplied brand artwork");
 assert.notEqual(brand[1],"/black-falcon-hero.webp");
 const image=readFileSync(new URL("../public"+brand[1],import.meta.url));
 assert.equal(image.toString("ascii",0,4),"RIFF");
 assert.equal(image.toString("ascii",8,12),"WEBP");
 assert.equal(image.readUInt32LE(4)+8,image.length);
});

 test("checkout preserves a signed payment, validates exact quote, and polls finality before render",()=>{const p=read("app/account/paid-films.js"),api=read("app/api/creator/orders/route.js");assert.match(p,/VersionedTransaction.deserialize/);assert.match(p,/w.signAndSendTransaction\(tx\)/);assert.match(p,/op:"wallet_signature"/);assert.match(p,/op:"wallet_begin"/);assert.match(p,/op:"wallet_recover"/);assert.match(p,/op:"refresh"/);assert.match(p,/payment_pending/);assert.match(api,/preflightCommitment:"confirmed"/);assert.match(api,/state='payment_pending',signature=/);assert.ok(api.indexOf("state='payment_pending',signature=")<api.indexOf("sendRawTransaction"));assert.match(api,/finalized\(c,o\)/)});

test("native wallet payments require order reservation, matching chain transaction and safe recovery",()=>{const api=read("app/api/creator/orders/route.js"),p=read("app/account/paid-films.js");assert.match(api,/matchesOrderPayment/);assert.match(api,/getSignaturesForAddress/);assert.match(api,/wallet_pending/);assert.match(api,/wallet_cancel/);assert.match(p,/rememberSignature/);assert.ok(p.indexOf('op:"wallet_begin"')<p.indexOf("w.signAndSendTransaction(tx)"));});

test("shared layout keeps home and safe back navigation available on all app pages",()=>{const layout=read("app/layout.js"),nav=read("app/site-navigation.js"),css=read("app/style.css");assert.match(layout,/<body><SiteNavigation\/>\{children\}/);assert.match(nav,/href="\/"/);assert.match(nav,/aria-label="Site navigation"/);assert.match(nav,/ref.origin===window.location.origin/);assert.match(nav,/previousPath=useRef\("\/"\)/);assert.match(css,/\.global-navigation\{position:sticky;top:0/)});

test("public CA preserves the supplied address and copies the full value",()=>{const nav=read("app/site-navigation.js"),css=read("app/style.css");assert.match(nav,/const CONTRACT_ADDRESS="GghNDP4ke66aHq9vs9HRhDN8NddHeVXAmonDAAgMFaLC"/);assert.match(nav,/navigator\.clipboard\.writeText\(CONTRACT_ADDRESS\)/);assert.match(nav,/window\.prompt\("Copy contract address:",CONTRACT_ADDRESS\)/);assert.match(nav,/aria-live="polite"/);assert.ok(nav.indexOf('className="global-ca"')<nav.indexOf('className="global-social"'));assert.match(css,/\.global-ca\{margin-left:auto/)});

test("direct workspace links, independent panels and narrative handoff preserve the shared wallet session",()=>{const s=read("app/account/paid-films.js"),c=read("app/account/creator-client.js"),n=read("app/site-navigation.js");for(const id of ["film","radar","vault"]){assert.ok(n.includes("/account?tab="+id));assert.ok(s.includes('hidden={tab!=="'+id+'"}'))}assert.ok(n.includes('["Protocol","/protocol"'));assert.match(c,/useSearchParams/);assert.match(c,/requested.*"film"/);assert.ok(c.includes('tab={tab} onTab={go}'));assert.ok(s.includes('N(x);onTab("film")'));assert.match(s,/narrativeBriefId:narrative.id/);assert.ok(s.includes('await load();loadFunds();onTab("vault")'))});
test("public landing excludes private founder controls while preserving operator access",()=>{const h=read("app/page.js"),f=read("app/founder-studio.js");assert.doesNotMatch(h,/Founder access key|founder-access-key|Unlock \/ sync vault/);assert.match(h,/href="\/studio"/);assert.match(f,/founder-access-key/);assert.match(read("app/studio/page.js"),/founder-studio/);assert.match(read("app/protocol/page.js"),/<NetworkStatus\/>/)});

test("payment preflight checks funded native USDC source and SOL before unsigned simulation",()=>{const s=read("app/lib/payments.js");assert.match(s,/getParsedTokenAccountsByOwner\(from,\{mint:USDC\}/);assert.match(s,/x.account.owner.equals\(TOKEN\)/);assert.match(s,/i\?\.owner===from.toBase58\(\)/);assert.match(s,/i\?\.state==="initialized"/);assert.match(s,/const src=funded.pubkey/);assert.match(s,/getFeeForMessage/);assert.match(s,/getMinimumBalanceForRentExemption/);assert.ok(s.indexOf("const simulation=await c.simulateTransaction")<s.indexOf("INSERT INTO public.falcon_orders"));assert.match(s,/No payment was sent/)});

test("unsupported transaction versions never become payment proof",()=>{const p=read("app/lib/payments.js"),r=read("app/api/creator/orders/route.js"),ui=read("app/account/paid-films.js");assert.match(p,/e\?\.code!==-32015/);assert.match(p,/encoding:"jsonParsed"/);assert.match(p,/touchesTreasury\|\|memo\?"unsupported":"unrelated"/);assert.match(r,/checked.kind==="unavailable"\|\|checked.kind==="unsupported"/);assert.match(r,/inspected.kind!=="match"/);assert.match(ui,/pollFailures.current>=3/)});

test("wallet funds route reads only the authenticated owner's address",()=>{const s=read("app/api/creator/funds/route.js");assert.match(s,/authenticatedUser\(req\)/);assert.match(s,/walletFunds\(await connection\(\),u.address\)/);assert.doesNotMatch(s,/export async function POST|INSERT|UPDATE|sendTransaction|sendRawTransaction/);assert.match(read("app/account/paid-films.js"),/fetch\("\/api\/creator\/funds"/)});
