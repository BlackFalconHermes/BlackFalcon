import "./style.css";
import SiteNavigation from "./site-navigation";
export const metadata={title:"Black Falcon | On-chain imagination",description:"Independent AI film studio and Solana asset creator."};
export default function Layout({children}){return <html lang="en"><body><SiteNavigation/>{children}</body></html>}