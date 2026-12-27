import {checkNotice, permittedPage} from "../../scripts/editorial/education-news";
import {trendReader, trendScore} from "../../scripts/editorial/news-trends";
import notices from "../../content/news/education-notices.json";
import previous from "../../content/completion/study-window-dec27-live.json";

async function sources() {
 const terms=await trendReader()(new Date());
 const rows=previous.feed.slugs.map(slug=>notices.find(n=>n.slug===slug)!);
 const check=async (url:string, published:boolean)=>{
   try {return (published ? await checkNotice(url) : await permittedPage(url)) ? "match" : "unconfirmed"}
   catch(e){return (e instanceof Error && /HTTP [0-9]{3}/.exec(e.message)?.[0])||"held"}
 };
 const results=[];
 for (let i=0;i<rows.length;i+=3) results.push(...await Promise.all(rows.slice(i,i+3).map(row=>check(row.url,true))));
 const leads=await Promise.all(previous.leadsForDec28.map(row=>check(row.source,false)));
 console.log("QA149 sources "+JSON.stringify({checked:new Date(),terms:terms.length,relevant:rows.filter(r=>trendScore(r.title,terms)>0).length,originals:results,leadPageAvailable:leads}));
}
sources().catch(()=>{console.log('QA149 sources "unavailable"')});
