import CreatorEntry from "./creator-entry";
import {configured} from "../lib/creator-auth";
export const dynamic="force-dynamic";
export const metadata={title:"Creator Studio | Black Falcon"};
export default function Account(){return <main className="workspace-main">{configured()?<CreatorEntry/>:<section className="panel"><h2>Wallet sign-in is unavailable</h2><p>Contact the studio operator. Private founder access remains separate.</p></section>}</main>}
