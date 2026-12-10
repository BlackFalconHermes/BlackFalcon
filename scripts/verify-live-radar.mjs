// Explicit operator-only smoke test; never included in default builds.
import {narrativeDb,refreshTopic} from "../app/lib/narrative-server.js";
const sql=narrativeDb();
try{const x=await refreshTopic(sql,"ai");console.log("RADAR_LIVE "+JSON.stringify({ok:true,cached:x.cached,count:x.signals.length,withViews:x.signals.filter(v=>v.views!=null).length}));}catch(e){console.log("RADAR_LIVE "+JSON.stringify({ok:false,error:String(e.message).slice(0,180)}))}
