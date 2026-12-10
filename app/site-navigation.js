"use client";
import {useEffect,useRef} from "react";
import {usePathname,useRouter} from "next/navigation";
import Link from "next/link";

export default function SiteNavigation(){
 const pathname=usePathname(),router=useRouter(),lastPath=useRef(null),previousPath=useRef("/");
 useEffect(()=>{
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
  </div>
 </div>
}
