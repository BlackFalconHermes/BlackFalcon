"use client";
import {useEffect,useState,useCallback} from "react";
export default function NetworkStatus(){
 const [data,S]=useState(null),[error,E]=useState(false),[loading,L]=useState(true);
 const load=useCallback(async(signal)=>{L(true);E(false);try{const r=await fetch("/api/network",{signal});const d=await r.json();if(!r.ok||!d.verified)throw Error();S(d)}catch(e){if(e.name!=="AbortError"){E(true);S(null)}}finally{if(!signal?.aborted)L(false)}},[]);
 useEffect(()=>{const c=new AbortController();load(c.signal);return()=>c.abort()},[load]);
 return <section className="service-status" aria-labelledby="network-heading"><div className="eyebrow">NETWORK / MAINNET</div><h2 id="network-heading">Solana network</h2>{error?<p>Network verification unavailable.</p>:data?<><div className="readiness-grid"><div><small>Verified network</small><strong>Solana mainnet</strong></div><div><small>Finalized slot</small><strong>{data.slot.toLocaleString()}</strong></div><div><small>Finalized block height</small><strong>{data.blockHeight.toLocaleString()}</strong></div><div><small>Read provider</small><strong>{data.provider}</strong></div></div><small>Observed {new Date(data.observedAt).toLocaleString()}. Network data, not Black Falcon transaction volume. Cached for up to a minute.</small></>:<p>Checking mainnet…</p>}<p><button className="outline" disabled={loading} onClick={()=>load()}>Refresh network data</button></p></section>
}
