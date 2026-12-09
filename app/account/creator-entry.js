"use client";
import {Component,useState} from "react";
import dynamic from "next/dynamic";
const Client=dynamic(()=>import("./creator-client"),{ssr:false,loading:()=> <section className="panel" role="status"><p>Loading secure sign-in…</p></section>});
class SignInBoundary extends Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(error){console.error("Creator sign-in initialization failed",error?.name)}
 render(){if(this.state.failed)return <section className="panel" role="alert"><h2>Creator sign-in could not start</h2><p>Try email-only sign-in if a wallet connector is preventing startup. No payment has been requested. Your existing account and orders are unchanged.</p><button onClick={this.props.retry}>Retry sign-in</button>{!this.props.emailOnly&&<button className="outline" onClick={this.props.fallback}>Try email-only sign-in</button>}<p><a href="/studio#studio">Return to founder studio</a> · <a href="/">Home</a></p></section>;return this.props.children}
}
export default function CreatorEntry(props){const [attempt,A]=useState(0),[emailOnly,E]=useState(false);return <SignInBoundary key={attempt} emailOnly={emailOnly} retry={()=>A(n=>n+1)} fallback={()=>{E(true);A(n=>n+1)}}><Client {...props} emailOnly={emailOnly}/></SignInBoundary>}
