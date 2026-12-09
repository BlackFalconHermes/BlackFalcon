"use client";
import {Component,useState} from "react";
import CreatorClient from "./creator-client";
class WalletBoundary extends Component{constructor(props){super(props);this.state={failed:false}}static getDerivedStateFromError(){return {failed:true}}componentDidCatch(e){console.error("Creator wallet error",e?.name)}render(){return this.state.failed?<section className="panel" role="alert"><h2>Creator studio could not load</h2><p>No payment has been requested. Retry the wallet connection.</p><button onClick={this.props.retry}>Retry</button><p><a href="/">Return home</a></p></section>:this.props.children}}
export default function CreatorEntry(){const [attempt,A]=useState(0);return <WalletBoundary key={attempt} retry={()=>A(n=>n+1)}><CreatorClient/></WalletBoundary>}
