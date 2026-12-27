import { verifyDiscovery } from "./discovery.mjs";
import { checkEnergyShift } from "./energy-shift.mjs";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

export async function checkRelease(browser) {
 const site="https://kitaalef.com", target="72b59961c8619ad1f265786e210adf73c4d586d5", slug="science-fair-alumni-grid-questions";
 const old=JSON.parse(readFileSync("content/completion/study-window-dec27-live.json","utf8"));
 const editions=old.published.rows.filter(r=>old.feed.slugs.includes(r.path.split("/").pop()));
 const langs=["he","ar","en","ru"],hub=l=>(l==="he"?"":"/"+l)+"/news";
 const urls=langs.flatMap(l=>[hub(l),hub(l)+"/"+slug]);
 const log=(key,value)=>console.log("QA150 "+key+" "+JSON.stringify(value));
 const run=async(key,fn)=>{
   try {log(key,await fn()??"pass")}
   catch(e){log(key,{issue:e.name,status:e.status??null,line:e.stack?.split("\n").find(x=>x.includes("release-map.mjs:"))?.match(/mjs:(\d+)/)?.[1]})}
 };
 const get=async path=>{
   assert.equal(new URL(path,site).origin,site);
   const r=await fetch(site+path,{redirect:"manual",signal:AbortSignal.timeout(22000)});
   if(r.status!==200)throw Object.assign(Error(),{status:r.status});
   return r;
 };
 const release=async()=>{const d=await(await get("/api/editorial/progress")).json();assert.equal(d.release,target);return {release:d.release,asOf:d.asOf,counts:d.acceptanceCounts}};
 await run("progress",release);
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.route("**/*",r=>r.abort());
 const markup=async path=>{
   const r=await get(path);
   const attrs=await page.evaluate(s=>{
     const d=new DOMParser().parseFromString(s,"text/html");
     const n=Array.from(d.querySelectorAll('script[type="application/ld+json"]')).flatMap(e=>JSON.parse(e.textContent)).find(e=>e["@type"]==="NewsArticle");
     const a=Array.from(d.querySelectorAll("main a[href]"),x=>x.getAttribute("href"));
     return {byline:Array.from(d.querySelectorAll("article a")).some(e=>e.textContent.trim()==="KitaAlef Team"),
      links:a,cards:d.querySelectorAll("a.story-card").length,meta:d.querySelector("meta[name=description]")?.content,canonical:d.querySelector("link[rel=canonical]")?.getAttribute("href"),
      robots:d.querySelector("meta[name=robots]")?.content||"",alternates:Object.fromEntries(Array.from(d.querySelectorAll("link[hreflang]"),e=>[e.hreflang,e.getAttribute("href")])),
      title:d.querySelector("h1")?.textContent,hasMap:!!d.querySelector("#energy-shift"), n};
   },await r.text());
   attrs.robots+=" "+(r.headers.get("x-robots-tag")||"");
   return attrs;
 };
 const images=new Set();
 const xml=async path=>page.evaluate(s=>Object.fromEntries(Array.from(new DOMParser().parseFromString(s,"application/xml").querySelectorAll("url"),e=>[e.querySelector("loc").textContent,e.querySelector("lastmod")?.textContent])),await(await get(path)).text());
 try{
   await run("feed",()=>JSON.parse(execFileSync("python3",["scripts/editorial/check-news-editions.py"],{timeout:60000,encoding:"utf8"})));
   await run("discovery",()=>verifyDiscovery(browser,site,urls));
   await run("home",async()=>{
     const text=await(await get("/")).text();
     return page.evaluate(s=>Array.from(new DOMParser().parseFromString(s,"text/html").querySelectorAll(".home-stats a"),a=>[a.getAttribute("href"),a.querySelector("strong")?.textContent]),text)
   });
   await run("auth",async()=>{
    const rows=await Promise.all(old.anonymous.anonymous.map(async({path})=>{
     const r=await fetch(site+path,{redirect:"manual",signal:AbortSignal.timeout(20000)});
     return [r.status,new URL(r.headers.get("location")||"/",site).pathname==="/login",/noindex/i.test(r.headers.get("x-robots-tag")||""),!/csv/i.test(r.headers.get("content-type")||"")];
    }));return {tested:rows.length,passed:rows.filter(([n,a,b,c])=>n>=300&&n<400&&a&&b&&c).length}
   });
   const maps={};
   for(const name of ["news","recent-news","site","languages"])await run(name,async()=>{
    const m=await xml("/sitemaps/"+name+".xml");maps[name]=m;
    return [Object.keys(m).length,urls.map(x=>m[site+x]).filter(Boolean)];
   });
   for(const [i,l] of langs.entries()){
     const base=hub(l),p=base+"/"+slug;
     await run("catalog-"+l,async()=>{
       const main=await markup(base);
       assert(main.links.includes(p+"#energy-shift")&&main.links.includes(p));
       const term=["צריכת חשמל לפי שעה","استهلاك الكهرباء بالساعة","hourly electricity use","расход электроэнергии по часам"][i];
       const search=await markup(base+"?q="+encodeURIComponent(term));
       assert(/noindex/i.test(search.robots)&&search.links.includes(p+"#energy-shift")&&search.links.includes(p));
       return [main.cards,editions.filter(row=>row.lang===l&&main.links.includes(row.path)).length];
     });
     const results=[];
     for(const row of editions.filter(row=>row.lang===l)){
      try{
       const path=row.path,url=site+path,d=await markup(path),n=d.n;
       const problems=[];
       if(!(n&&n.inLanguage===l&&n.author.name==="KitaAlef Team"&&d.byline))problems.push("author");
       if(!(d.canonical===url&&d.meta&&d.title&&n.headline===d.title.trim().replace(/[\u2066-\u2069]/g,"")&&!/noindex/i.test(d.robots)))problems.push("metadata");
       if(!(n.datePublished===row.published&&n.dateModified===(path===p?"2026-12-27T19:47:35.000Z":path.endsWith("/georgia-grow-back-campus-design")?"2026-12-27T17:47:33.000Z":row.modified)))problems.push("dates");
       if(!(maps.news?.[url]===n.dateModified&&maps["recent-news"]?.[url]===n.dateModified))problems.push("lastmod");
       if(!langs.every(k=>d.alternates[k]===site+hub(k)+"/"+path.split("/").pop()))problems.push("alternates");
       if(!n.citation.length||n.image.length!==3)problems.push("sources");
       if(path===p&&!d.hasMap)problems.push("map");
       for(const link of n.image)images.add(link);
       results.push(problems.length?problems:true);
      }catch(e){results.push(e.stack?.split("\n").find(x=>x.includes("release-map.mjs:"))?.match(/mjs:(\d+)/)?.[1]||"error")}
     }
     log("articles-"+l,results);
   }
   await run("holds",async()=>{
     const paths=[...old.sourceHolds.paths,...Object.keys(old.unpublished.statuses)];
     let held=0;
     for (const path of paths) {
      assert.ok(/^\/(?:ar\/|ru\/|en\/)?news\/[a-z0-9-]+$/.test(path));
      const response=await fetch(site+path,{redirect:"manual",signal:AbortSignal.timeout(14000)});
      if(response.status===404&&maps.news&&!(site+path in maps.news))held++;
      await response.body?.cancel();
     }
     return [held,paths.length]
   });
   await run("images",async()=>{
     let pass=0;
     for(const url of images){
      if(!url.startsWith(site+"/media/editorial/"))continue;
      const r=await get(url.slice(site.length));
      if(r.headers.get("content-type")?.startsWith("image/webp")&&(await r.arrayBuffer()).byteLength>1000)pass++;
     }
     return {expected:30,found:images.size,pass}
   });
   await run("live-exercise",()=>checkEnergyShift(browser,site));
   await run("end",release);
   await run("focused-tests",()=>{
     const out=execFileSync(process.execPath,["node_modules/vitest/vitest.mjs","run","--config","tests/browser/qa.config.mjs","--no-color"],{timeout:42000,encoding:"utf8"});
     return out.match(/Tests\s+\d+ passed[^\n]*/)?.[0]||"pass";
   });
   await run("catalog-layout",async()=>{
    const synthetic=await browser.newPage({reducedMotion:"reduce"});
    try{
     const css=readFileSync("src/app/(national)/admin/growth/growth.css","utf8");
     const html=readFileSync("synthetic-catalog.html","utf8");
     await synthetic.route("**/*",r=>r.abort());
     await synthetic.setContent('<html lang="he" dir="rtl"><style>*{box-sizing:border-box}'+css+'</style><div class="growth"><section class="growth-panel">'+html+'</section></div></html>');
     await synthetic.locator("summary").first().focus();
     await synthetic.keyboard.press("Enter");
     assert.equal(await synthetic.locator("details[open]").count(),1);
     for (const width of [320,390,430,768,1440]){
      await synthetic.setViewportSize({width,height:800});
      assert(await synthetic.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     }
     return "synthetic 5 widths pass";
    }finally{await synthetic.close()}
   });
   await run("sources-process",()=>{
    const out=execFileSync(process.execPath,["--conditions=react-server","--import","tsx","tests/browser/recheck-map.ts"],{encoding:"utf8",timeout:95000});
    console.log(out.split("\n").find(s=>s.startsWith("QA150 sources "))||'QA150 sources "no response"');
   });
 }finally{await page.close()}
}
