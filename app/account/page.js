import CreatorEntry from "./creator-entry";
import {configured} from "../lib/creator-auth";
export const dynamic="force-dynamic";
export const metadata={title:"Creator vault | Black Falcon"};
export default function Account(){return <main><div className="hero-copy"><div className="eyebrow">BLACK FALCON / CREATOR ACCESS</div><h1>Creator Studio.</h1><p>Connect Phantom to create original films in Film Studio or discover TikTok narratives in Radar. Your private vault and checkout stay connected.</p><p><a href="/">Return to Black Falcon</a> · <a href="/security">Security &amp; privacy</a></p></div>{configured()?<CreatorEntry/>:<section className="panel"><h2>Wallet sign-in is unavailable</h2><p>Contact the studio operator. Private founder access remains separate.</p></section>}</main>}
