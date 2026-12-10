import {mkdir,cp} from "node:fs/promises";
await mkdir("dist",{recursive:true});
// Publish every public asset and page, not just the homepage.
// This keeps standalone pages such as /intro.html and /erklaerfilm.html available on Netlify.
await cp("public","dist",{recursive:true,force:true});
console.log("StandHeute build complete: public/ -> dist/");
