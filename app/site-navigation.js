"use client";
import {useEffect,useRef} from "react";
import {usePathname,useRouter} from "next/navigation";
import Link from "next/link";

export default function SiteNavigation(){
 const pathname=usePathname(),router=useRouter(),lastPath=useRef(null),internalNavigation=useRef(false);
 useEffect(()=>{if(lastPath.current!==null&&lastPath.current!==pathname)internalNavigation.current=true;lastPath.current=pathname},[pathname]);
 function back(){
  // A direct or external entry must never strand the visitor or send them off-site.
  let sameOriginReferrer=false;
  try{sameOriginReferrer=Boolean(document.referrer)&&new URL(document.referrer).origin===window.location.origin}catch{}
  if(window.history.length>1&&(internalNavigation.current||sameOriginReferrer)){router.back()}else{router.push("/")}
 }
 return <div className="global-navigation" role="navigation" aria-label="Site navigation">
  <div className="global-navigation-inner">
   <Link className="global-home" href="/" aria-current={pathname==="/"?"page":undefined}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></svg>Home</Link>
   <button className="global-back" type="button" onClick={back}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m7-7-7 7 7 7"/></svg>Back</button>
  </div>
 </div>
}
