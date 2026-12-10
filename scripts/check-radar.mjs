// One bounded operator smoke test; the persistent hourly claim prevents repeat billing.
import {narrativeDb,refreshTopic,monidConfigured} from "../app/lib/narrative-server.js";
try {if(!monidConfigured())throw Error("MONID_API_KEY not configured");const result=await refreshTopic(narrativeDb(),"ai");console.log("RADAR_CHECK "+JSON.stringify({ok:true,cached:result.cached,count:result.signals.length,withViews:result.signals.filter(x=>x.views!=null).length}));}catch(e){console.log("RADAR_CHECK "+JSON.stringify({ok:false,error:String(e.message||"").slice(0,160)}))}
