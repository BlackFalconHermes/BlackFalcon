import CreatorEntry from "./creator-entry";
import {configured} from "../lib/creator-auth";
export const dynamic="force-dynamic";
export const metadata={title:"Creator vault | Black Falcon"};
export default function Account(){return <main><div className="hero-copy"><div className="eyebrow">BLACK FALCON / CREATOR ACCESS</div><h1>Personal film vault.</h1><p>Connect your Phantom wallet to access private films and mainnet checkout.</p><p><a href="/">Return to Black Falcon</a> · <a href="/security">Security &amp; privacy</a></p></div>{configured()?<CreatorEntry/>:<section className="panel"><h2>Wallet sign-in is unavailable</h2><p>Contact the studio operator. Private founder access remains separate.</p></section>}</main>}
