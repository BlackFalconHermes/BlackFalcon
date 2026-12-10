// Read-only operator check; never executed as part of the production build.
const key=process.env.MONID_API_KEY?.trim();
if(!key){console.log("MONID_CHECK not configured");process.exit(1)}
const response=await fetch("https://api.monid.ai/v1/inspect",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({provider:"tikhub",endpoint:"/api/v1/tiktok/app/v3/fetch_video_search_result"}),signal:AbortSignal.timeout(12000)});const d=await response.json();console.log("MONID_CHECK "+JSON.stringify({http:response.status,price:d.price,queryParameters:Object.keys(d.input?.queryParams?.properties||{})}));
