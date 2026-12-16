import {readFile,readdir} from "node:fs/promises";
import vm from "node:vm";
import {isActive,publicPartners} from "./partners.mjs";

const fail = msg => { throw new Error(msg); };
const html=await readFile("public/index.html","utf8");
const start=html.indexOf("<script>");
const end=html.indexOf("</script>",start);
if(start<0 || end<0) fail("Application script is missing.");
new Function(html.slice(start+8,end));
const required=["providers","providerDetail","priceRadar","news","researchBtn","askBtn","tokenInput","checkNotes","yearRange","finderResult","calcRows","quizOptions","selfTest","notePartners","agentPartners","costPartners","quizPartners"];
for(const id of required) if(!html.includes(`id="${id}"`)) fail(`Missing required UI element: ${id}`);
const providerIds=[...html.matchAll(/id:"(chatgpt|claude|gemini|grok|perplexity|copilot|mistral|deepseek|meta)"/g)].map(m=>m[1]);
if(new Set(providerIds).size!==9) fail("Expected all nine provider records.");

// --- Rechtliches: jede Seite verlinkt Impressum und Datenschutz, keine Google-Fonts.
const pages=(await readdir("public")).filter(f=>f.endsWith(".html"));
for(const f of ["impressum.html","datenschutz.html","transparenz.html"]) if(!pages.includes(f)) fail(`Missing legal page: ${f}`);
for(const f of pages){
  const s=await readFile("public/"+f,"utf8");
  if(!s.includes('href="/impressum.html"')||!s.includes('href="/datenschutz.html"')) fail(`${f}: Link auf Impressum oder Datenschutz fehlt.`);
  if(/fonts\.(googleapis|gstatic)\.com/.test(s)) fail(`${f}: lädt Schriften von Google (DSGVO).`);
}

// --- Partner: Schema prüfen.
const data=JSON.parse(await readFile("data/partners.json","utf8"));
const logicSrc=await readFile("public/js/partner-logic.js","utf8");
const ctx={};vm.createContext(ctx);vm.runInContext(logicSrc,ctx);
const KP=ctx.KIPartner;
const warnings=[];
for(const [slug,p] of Object.entries(data.partner)){
  if(!/^[a-z0-9-]+$/.test(slug)) fail(`Partner-Slug ungültig: ${slug}`);
  for(const k of ["name","beschreibung"]) if(!p[k]) fail(`Partner ${slug}: Feld ${k} fehlt.`);
  for(const m of p.module||[]) if(!KP.MODULES.includes(m)) fail(`Partner ${slug}: unbekanntes Modul ${m}.`);
  if(p.ziel && !isActive(p)) fail(`Partner ${slug}: 'ziel' muss mit https:// beginnen.`);
  if(isActive(p)){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p.geprueft||"")) fail(`Partner ${slug}: aktiv, aber ohne Prüfdatum 'geprueft' (JJJJ-MM-TT).`);
    const age=(Date.now()-Date.parse(p.geprueft))/864e5;
    if(age>90) warnings.push(`${p.name}: Konditionen zuletzt vor ${Math.floor(age)} Tagen geprüft (älter als 90 Tage).`);
  }
}
const pub=publicPartners(data);
if(JSON.stringify(pub).includes("konditionen")) fail("Interne Konditionen dürfen nicht in partners.js landen.");

// --- Kennzeichnung: jeder erzeugte Link trägt rel=sponsored und „Anzeige“.
const sample={slug:"test",name:"Test",beschreibung:"x",module:KP.MODULES,finder:["creative","privacy"],stichworte:["video"],href:"/go/test"};
for(const m of KP.MODULES){
  const h=KP.link(sample,m);
  if(!h.includes('rel="sponsored nofollow noopener"')||!h.includes(">Anzeige<")) fail(`Partnerlink im Modul ${m} ohne Kennzeichnung.`);
}
if(!KP.box("T",[sample],"finder").includes("Provision")) fail("Partnerkasten ohne Provisionshinweis.");
if(/<a\b[^>]*rel="sponsored/.test(html)) fail("index.html enthält einen fest eingebauten Partnerlink. Partnerlinks nur über data/partners.json.");

// --- Unabhängigkeit: Provision und Listenreihenfolge dürfen die Auswahl nie beeinflussen.
const fake=["Zeta","Alpha","Mu","Beta","Kappa"].map((n,i)=>({slug:n.toLowerCase(),name:n,beschreibung:"x",module:["finder","quiz","lehrer"],finder:i%2?["creative"]:["privacy","creative"],stichworte:["video"],href:"/go/"+n.toLowerCase()}));
const variants=[fake,[...fake].reverse(),fake.map((p,i)=>({...p,provision:i*17,konditionen:`${90-i*20} %`}))];
const uses=["allround","research","coding","creative"],prios=["simple","power","privacy","sources"];
for(const use of uses) for(const priority of prios){
  const results=variants.map(v=>JSON.stringify(KP.forModule(v,"finder",{finder:{use,priority},max:2}).map(p=>p.slug)));
  if(new Set(results).size!==1) fail(`Finder-Partnerauswahl hängt von Reihenfolge/Provision ab (${use}/${priority}).`);
}
const quizOrder=KP.forModule(fake,"quiz",{max:5}).map(p=>p.name);
if(quizOrder.join()!==[...quizOrder].sort((a,b)=>a.localeCompare(b,"de")).join()) fail("Partner werden nicht alphabetisch sortiert.");
const rankSrc=html.slice(html.indexOf("function rank()"),html.indexOf("$(\"#finderResult\").innerHTML"));
if(/PARTNERS|KP\.|provision/i.test(rankSrc)) fail("Die Finder-Rangliste darf keine Partnerdaten verwenden.");

// --- LEITSTAND-Regeln (docs/PLAN-FLIESSBAND.md Kap. 8): Startseite schlank, Zähler überall, Sicherheits-Header.
if(Buffer.byteLength(html)>250*1024) fail(`index.html wiegt ${Math.round(Buffer.byteLength(html)/1024)} KB, Grenze 250 KB (LEHRE BELLA).`);
for(const f of pages){
  const s=await readFile("public/"+f,"utf8");
  if(!s.includes('<script src="/zaehler.js" defer></script>')) fail(`${f}: Zähler v2 (/zaehler.js) fehlt.`);
}
const toml=await readFile("netlify.toml","utf8");
for(const h of ["Strict-Transport-Security","Content-Security-Policy","X-Content-Type-Options","Referrer-Policy"]) if(!toml.includes(h)) fail(`netlify.toml: Header ${h} fehlt.`);
const robots=await readFile("public/robots.txt","utf8");
if(/Disallow:\s*\/\s*$/m.test(robots)) fail("robots.txt sperrt die ganze Seite.");
if(/noindex/i.test(html.slice(0,html.indexOf("</head>")))) fail("Startseite steht auf noindex.");

// --- Fließband-Daten: jede Zahl mit Quelle und Stand (REGEL: keine erfundene Zahl).
const bandFiles=(await readdir("data/band").catch(()=>[])).filter(f=>f.endsWith(".json"));
const zahlFelder=["betrag","wert","preis","anzahl"];
function zahlenPruefen(o,ort){
  if(Array.isArray(o)){o.forEach((x,i)=>zahlenPruefen(x,`${ort}[${i}]`));return;}
  if(!o||typeof o!=="object") return;
  if(zahlFelder.some(k=>typeof o[k]==="number")){
    if(!/^https:\/\//.test(o.quelle||"")) fail(`${ort}: Zahl ohne Quelle (quelle: https://…).`);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(o.stand||"")) fail(`${ort}: Zahl ohne Stand (stand: JJJJ-MM-TT).`);
    const alter=(Date.now()-Date.parse(o.stand))/864e5;
    if(alter>60) warnings.push(`${ort}: Stand ${o.stand} ist ${Math.floor(alter)} Tage alt (älter als 60 Tage).`);
  }
  for(const [k,v] of Object.entries(o)) if(v&&typeof v==="object") zahlenPruefen(v,`${ort}.${k}`);
}
for(const f of bandFiles){
  const d=JSON.parse(await readFile("data/band/"+f,"utf8"));
  zahlenPruefen(d,`data/band/${f}`);
  for(const b of d.bausteine||[]) if(b.partner && !data.partner[b.partner]) fail(`data/band/${f}: Baustein ${b.id} nennt unbekannten Partner ${b.partner}.`);
}

for(const w of warnings) console.warn("WARNUNG: "+w);
console.log(`KI StandHeute checks passed: script syntax, UI anchors, nine providers, legal pages on ${pages.length} pages, ${Object.keys(data.partner).length} partner records (${pub.length} aktiv), labels and independence.`);
