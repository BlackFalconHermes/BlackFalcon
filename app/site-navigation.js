"use client";
import {useEffect,useRef,useState,Suspense,useCallback} from "react";
import {usePathname,useRouter,useSearchParams} from "next/navigation";
import Link from "next/link";

const workspaces=[["Video Generation","/account?tab=film","film"],["TikTok Studio","/account?tab=radar","radar"],["Creator Vault","/account?tab=vault","vault"],["Protocol","/protocol","protocol"]];
function WorkspaceLinks({active}){return <div className="workspace-navigation" role="navigation" aria-label="Creative workspaces">{workspaces.map(([label,href,id])=><Link key={id} href={href} aria-current={active===id?"page":undefined}>{label}</Link>)}</div>}
function ActiveWorkspaceLinks({track}){const pathname=usePathname(),q=useSearchParams();const search=q.toString();useEffect(()=>{track()},[pathname,search,track]);const active=pathname==="/protocol"||pathname==="/security"?"protocol":pathname==="/narrative"?"radar":pathname==="/account"?q.get("tab")||(q.has("topic")||q.has("videoId")?"radar":"film"):"";return <WorkspaceLinks active={active}/>}
const CONTRACT_ADDRESS="GghNDP4ke66aHq9vs9HRhDN8NddHeVXAmonDAAgMFaLC";
export default function SiteNavigation(){
 const [copyStatus,setCopyStatus]=useState("");
 const copyTimer=useRef(null);
 useEffect(()=>()=>clearTimeout(copyTimer.current),[]);
 async function copyAddress(){
  clearTimeout(copyTimer.current);
  try{await navigator.clipboard.writeText(CONTRACT_ADDRESS);setCopyStatus("Copied!")}
  catch{window.prompt("Copy contract address:",CONTRACT_ADDRESS);setCopyStatus("")}
  copyTimer.current=setTimeout(()=>setCopyStatus(""),2200);
 }
 const pathname=usePathname(),router=useRouter(),lastPath=useRef(null),previousPath=useRef("/");
 const track=useCallback(()=>{
  const current=window.location.pathname+window.location.search+window.location.hash;
  if(lastPath.current!==null&&lastPath.current!==current)previousPath.current=lastPath.current;
  else if(lastPath.current===null){try{const ref=new URL(document.referrer);if(ref.origin===window.location.origin&&ref.pathname.startsWith("/")&&!ref.pathname.startsWith("//")&&ref.pathname!==pathname)previousPath.current=ref.pathname+ref.search+ref.hash}catch{}}
  lastPath.current=current;
 },[pathname]);
 function back(){const target=previousPath.current;router.push(target.startsWith("/")&&!target.startsWith("//")?target:"/")}
 return <div className="global-navigation" role="navigation" aria-label="Site navigation">
  <div className="global-navigation-inner">
   <Link className="global-home" href="/" aria-current={pathname==="/"?"page":undefined}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></svg>Home</Link>
   <button className="global-back" type="button" onClick={back}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m7-7-7 7 7 7"/></svg>Back</button>
   <button className="global-ca" type="button" onClick={copyAddress} title={CONTRACT_ADDRESS} aria-label={"Copy contract address "+CONTRACT_ADDRESS}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><span aria-live="polite">{copyStatus||"CA"}</span><span className="global-ca-address">{CONTRACT_ADDRESS.slice(0,6)}…{CONTRACT_ADDRESS.slice(-4)}</span></button>
   <a className="global-social" href="https://x.com/blackfalconagnt?s=11" target="_blank" rel="noopener noreferrer" aria-label="Black Falcon on X (opens in a new tab)"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zM17.61 20.644h2.039L6.488 3.24H4.3z"/></svg><span>@blackfalconagnt</span></a>
  </div>
  <Suspense fallback={<WorkspaceLinks/>}><ActiveWorkspaceLinks track={track}/></Suspense>
 </div>
}
