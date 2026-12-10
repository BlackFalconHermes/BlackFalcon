export const STAGES=["Payment quote","Wallet approval","Payment verified","AI rendering","Film ready"];
// Derive only from recorded order state; never infer payment from a signature alone.
export function progress(order){
 const state=order?.state;const verified=["paid","submitting","queued","ready","submission_review"].includes(state);
 const done=state==="ready"?5:["queued","submitting","submission_review"].includes(state)?3:verified?3:state==="payment_pending"&&order.signature?2:state==="wallet_pending"?1:state==="quoted"?1:0;
 const needsReview=Boolean(order?.refund_requested_at)||["payment_review","submission_review"].includes(state);
 const stopped=needsReview||state==="payment_failed";
 const label=order?.refund_requested_at?"Refund review requested":({quoted:"Quote prepared · not paid",wallet_pending:"Awaiting wallet confirmation",payment_pending:"Verifying payment on Solana",paid:"Payment verified · preparing film",submitting:"Submitting render",queued:"AI film rendering",ready:"Film ready",payment_failed:"Payment failed or expired",payment_review:"Payment needs review",submission_review:"Render needs review"}[state]||"Order status unavailable");
 return {done,active:stopped||done===5?-1:done,stopped,label,verified};
}
export function fundingHint(funds,currency,priceCents){
 if(!funds)return "Check wallet funds before payment.";
 try{const sol=BigInt(funds.solLamports),total=BigInt(funds.usdcTotal),single=BigInt(funds.usdcSingleAccount);
 if(sol===0n)return "Add SOL for network fees before checkout.";
 if(currency==="USDC"){const required=BigInt(priceCents)*10000n;if(total<required)return "Not enough native Solana USDC for this film.";if(single<required)return "USDC is split across accounts; use SOL or consolidate USDC."}
 return "Balance snapshot only. Exact payment, fees and any rent are checked at checkout.";
 }catch{return "Wallet balance unavailable. Exact funds are checked at checkout."}
}
