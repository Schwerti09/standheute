import {getStore} from "@netlify/blobs";
export default async () => {
  try {
    const store=getStore({name:"standheute-research",region:"eu-central-1"});
    const data=await store.get("latest",{type:"json"});
    return new Response(JSON.stringify({ok:true,data:data||null}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"public, max-age=60"}});
  } catch(e){return new Response(JSON.stringify({ok:false,error:e.message}),{status:500,headers:{"content-type":"application/json"}});}
};
