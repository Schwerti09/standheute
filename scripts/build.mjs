import {mkdir,cp,readFile,writeFile} from "node:fs/promises";
import {publicPartners} from "./partners.mjs";
await mkdir("dist",{recursive:true});
// Publish every public asset and page, not just the homepage.
// This keeps standalone pages such as /intro.html and /erklaerfilm.html available on Netlify.
await cp("public","dist",{recursive:true,force:true});

// Only active partners (own tracking link entered) reach the browser, and only the fields needed
// to show them. Commission notes stay in data/partners.json and never leave the build.
const data=JSON.parse(await readFile("data/partners.json","utf8"));
const list=publicPartners(data);
await writeFile("dist/partners.js","window.KI_PARTNERS="+JSON.stringify(list)+";\n");
console.log("KI StandHeute build complete: public/ -> dist/, "+list.length+" aktive Partner.");
