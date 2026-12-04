import "server-only";
type Row={Date:string; Clicks?:number; Impressions?:number; CrawledPages?:number; InIndex?:number; CrawlErrors?:number};
type Result={status:"available"|"unconfigured"|"unavailable";at:string;traffic:Row[];crawl:Row[]};
let cache: {at:number; data:Promise<Result>}|undefined;
export function bingMetrics():Promise<Result>{
  const at=new Date().toISOString(),empty={at,traffic:[],crawl:[]};
  const key=process.env.BING_WEBMASTER_API_KEY;
  if(!key)return Promise.resolve({...empty,status:"unconfigured"});
  if(cache && Date.now()-cache.at<15*60000)return cache.data;
  async function read(method:string){
    const url=new URL("https://ssl.bing.com/webmaster/api.svc/json/"+method);
    url.search=new URLSearchParams({siteUrl:"https://kitaalef.com/",apikey:key!}).toString();
    const response=await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
    if(!response.ok)throw Error("Bing report unavailable");
    const data=await response.json();
    if(!Array.isArray(data.d))throw Error("Unexpected Bing report");
    return data.d.map((item:Row)=>{
      const match=/\/Date\((\d+)(?:[+-]\d+)?\)\//.exec(String(item.Date));
      const date=new Date(match?Number(match[1]):item.Date);
      if(!Number.isFinite(+date))throw Error("Invalid provider date");
      const result:Row={Date:date.toISOString().slice(0,10)};
      for(const k of ["Clicks","Impressions","CrawledPages","InIndex","CrawlErrors"] as const)if(typeof item[k]==="number")result[k]=item[k];
      return result;
    });
  }
  const data=Promise.all([read("GetRankAndTrafficStats"),read("GetCrawlStats")]).then(([traffic,crawl]):Result=>({...empty,status:"available",traffic,crawl})).catch(():Result=>({...empty,status:"unavailable"}));
  cache={at:Date.now(),data};return data;
}
