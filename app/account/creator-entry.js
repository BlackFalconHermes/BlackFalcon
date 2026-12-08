"use client";
import dynamic from "next/dynamic";
const Client=dynamic(()=>import("./creator-client"),{ssr:false,loading:()=> <p>Loading secure sign-in…</p>});
export default function CreatorEntry(props){return <Client {...props}/>}
