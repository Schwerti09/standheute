export default async () => {
  const base=(process.env.URL||"").replace(/\/$/,"");
  if(!base) throw new Error("Netlify URL environment variable is missing.");
  const response=await fetch(base+"/.netlify/functions/daily-research-background",{method:"POST"});
  if(!response.ok && response.status!==202) throw new Error("Could not start daily background research: "+response.status);
  console.log("StandHeute daily background research queued.");
  return new Response("StandHeute daily research queued",{status:202});
};
export const config={schedule:"0 6 * * *"};
